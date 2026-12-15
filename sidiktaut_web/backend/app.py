from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
import requests
import whois
from datetime import datetime
import os
from dotenv import load_dotenv
import base64
import hashlib
import re
from urllib.parse import urljoin, urlparse
import urllib3
import socket
import ipaddress
import ssl
import difflib

# Redirect tracing reads pages that may have broken TLS. Warnings stay off
# so scan logs stay readable. Certificate checks run separately in get_ssl_info.
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

load_dotenv()

app = Flask(__name__)

IS_PRODUCTION = os.getenv("FLASK_ENV") == "production"


def allowed_origins():
    # ALLOWED_ORIGINS is a comma separated list, for example
    # "https://sidiktaut.vercel.app,chrome-extension://<extension-id>".
    # The extension id only exists after publishing, so add it then.
    # Extension fetches with host permissions are not blocked by CORS, but
    # listing the origin keeps browser based clients working too.
    raw = os.getenv("ALLOWED_ORIGINS", "").strip()
    if raw:
        return [origin.strip() for origin in raw.split(",") if origin.strip()]
    if IS_PRODUCTION:
        return ["https://sidiktaut.vercel.app"]
    return ["*"]


CORS(app, resources={r"/*": {"origins": allowed_origins()}})

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

VT_API_KEY = os.getenv("VT_API_KEY")
VT_URL = "https://www.virustotal.com/api/v3/urls"

HEADERS_UA = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) SidikTaut/1.0',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1'
}

def is_safe_target(url):
    """Return True only when the host resolves to a public IP address.

    This is the SSRF guard. It runs for the submitted URL and again for
    every redirect hop.
    """
    try:
        url = url.strip()

        parsed = urlparse(url)
        hostname = parsed.hostname

        # Bare domains have no scheme, so urlparse puts them in the path.
        if not hostname:
            if "://" not in url:
                temp_url = "http://" + url
                hostname = urlparse(temp_url).hostname

        if not hostname:
            return False

        if hostname.lower() == 'localhost':
            print("[SECURITY BLOCK] localhost target rejected.")
            return False

        try:
            ip_str = socket.gethostbyname(hostname)
        except:
            print(f"[SECURITY BLOCK] DNS lookup failed: {hostname}")
            return False

        ip = ipaddress.ip_address(ip_str)
        if ip.is_private or ip.is_loopback or ip.is_link_local:
            print(f"[SECURITY BLOCK] Non-public IP rejected: {hostname} -> {ip}")
            return False

        return True
    except Exception as e:
        print(f"[SECURITY ERROR] Target validation failed: {e}")
        return False

def is_safe_url(url):
    if len(url) > 2000: return False
    pattern = r"^[a-zA-Z0-9-._~:/?#[\]@!$&'*+,;=%]+$"
    if not re.match(pattern, url): return False
    return True

def resolve_protocol(raw_url):
    raw_url = raw_url.strip()
    if raw_url.startswith("http://") or raw_url.startswith("https://"):
        return raw_url
    return f"http://{raw_url}"

POPULAR_DOMAINS = [
    'facebook.com', 'google.com', 'instagram.com', 'twitter.com', 'x.com',
    'whatsapp.com', 'netflix.com', 'paypal.com', 'apple.com', 'microsoft.com',
    'amazon.com', 'klikbca.com', 'bca.co.id', 'bri.co.id', 'bni.co.id', 'mandiri.co.id',
    'tokopedia.com', 'shopee.co.id', 'gojek.com', 'grab.com'
]

def check_typosquatting(domain):
    domain = domain.lower().replace("www.", "")
    for pop in POPULAR_DOMAINS:
        if domain == pop:
            return None  # The real domain, not a lookalike.
        similarity = difflib.SequenceMatcher(None, domain, pop).ratio()
        if similarity > 0.85:
            return pop
    return None

def get_ssl_info(hostname):
    # Three states, kept apart on purpose:
    #   valid True  - handshake succeeded, certificate verified.
    #   valid False - the certificate itself failed verification.
    #   valid None  - the check could not run (timeout, DNS, refused
    #                 connection, restricted outbound socket). That says
    #                 nothing about the certificate, so it must never be
    #                 reported as invalid.
    try:
        hostname = hostname.replace("www.", "")
        context = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=3) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                issuer = dict(x[0] for x in cert.get('issuer', []))
                issuer_cn = issuer.get('commonName', 'Unknown')
                not_after = datetime.strptime(cert['notAfter'], '%b %d %H:%M:%S %Y %Z')
                days_left = (not_after - datetime.utcnow()).days
                return {
                    "valid": True,
                    "issuer": issuer_cn,
                    "days_left": days_left,
                    "note": None
                }
    except ssl.SSLCertVerificationError:
        return {
            "valid": False,
            "issuer": None,
            "days_left": None,
            "note": "Certificate verification failed"
        }
    except Exception:
        # Never leak the raw exception text to the client.
        return {
            "valid": None,
            "issuer": None,
            "days_left": None,
            "note": "Certificate check unavailable from this server"
        }

def get_whois_info(domain):
    # Always return a structure. available False with a note tells the UI
    # why there is no data instead of a bare null with no explanation.
    unavailable = {
        "available": False,
        "age_days": None,
        "created_date": None,
        "registrar": None,
        "note": "Whois lookup unavailable from this server"
    }
    try:
        w = whois.whois(domain)
        date = w.creation_date[0] if isinstance(w.creation_date, list) else w.creation_date
        registrar = str(w.registrar) if w.registrar else None
        if not date and not registrar:
            return unavailable
        return {
            "available": True,
            "age_days": (datetime.now() - date.replace(tzinfo=None)).days if date else None,
            "created_date": date.strftime('%Y-%m-%d') if date else None,
            "registrar": registrar,
            "note": None
        }
    except Exception:
        return unavailable

def trace_redirects(url):
    session = requests.Session()
    session.headers.update(HEADERS_UA)
    session.cookies.clear()
    chain = []
    current_url = url

    for _ in range(8):
        try:
            # Re-check every hop, a public URL can redirect inward.
            if not is_safe_target(current_url):
                chain.append({"status": 403, "url": "BLOCKED_LOCAL_IP_ACCESS"})
                break

            response = session.get(current_url, timeout=5, allow_redirects=False, verify=False)
            chain.append({"status": response.status_code, "url": current_url})

            next_url = None
            if 300 <= response.status_code < 400:
                next_url = response.headers.get('Location')
            else:
                # Some shorteners redirect with a meta refresh tag.
                content_type = response.headers.get('Content-Type', '').lower()
                if 'text/html' in content_type:
                    content = response.text.lower()
                    if "just a moment" in content or "cloudflare" in content:
                        chain.append({"status": 403, "url": "BLOCKED_BY_CLOUDFLARE"})
                        break
                    meta = re.findall(r'content=["\']\d+;\s*url=([^"\']+)["\']', content)
                    if meta: next_url = meta[0]

            if next_url:
                if not next_url.startswith('http'): next_url = urljoin(current_url, next_url)
                if next_url == current_url: break
                current_url = next_url
                continue
            break
        except Exception as e:
            break

    if not chain: chain.append({"status": 200, "url": url})
    final_dest = chain[-1]['url']
    if final_dest == "BLOCKED_LOCAL_IP_ACCESS" and len(chain) > 1: final_dest = chain[-2]['url']
    return final_dest, chain

@app.route('/', methods=['GET'])
@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "service": "sidiktaut-backend"})


@app.route('/scan', methods=['POST'])
@limiter.limit("20 per minute")
def scan_url():
    data = request.get_json(silent=True) or {}
    raw_input = data.get('url')
    if not isinstance(raw_input, str):
        return jsonify({"error": "URL is required"}), 400

    if not raw_input: return jsonify({"error": "URL is required"}), 400
    if not is_safe_url(raw_input): return jsonify({"error": "Invalid URL format"}), 400

    target_url = resolve_protocol(raw_input)

    if not is_safe_target(target_url):
        print(f"[BLOCKED] Scan target rejected: {target_url}")
        return jsonify({"error": "Scanning local or private IP addresses is not allowed"}), 403

    api_key = VT_API_KEY
    if not api_key: return jsonify({"error": "Server is not configured"}), 500

    try:
        final_dest, redirect_chain = trace_redirects(target_url)

        # VirusTotal identifies a URL by its base64url encoding.
        url_id_api = base64.urlsafe_b64encode(target_url.encode()).decode().strip("=")
        headers = {"x-apikey": api_key}

        try:
            vt_response = requests.get(f"{VT_URL}/{url_id_api}", headers=headers, timeout=10)
        except:
            return jsonify({"error": "Could not reach VirusTotal"}), 503

        if vt_response.status_code == 404:
            requests.post(VT_URL, data={"url": target_url}, headers=headers, timeout=10)
            return jsonify({"status": "pending", "message": "Analysis pending", "url": target_url, "final_dest": final_dest, "redirects": redirect_chain})

        if vt_response.status_code >= 400:
            return jsonify({"error": f"VirusTotal returned an error ({vt_response.status_code})"}), 502

        data = vt_response.json().get('data', {}).get('attributes', {})
        stats = data.get('last_analysis_stats', {})
        results = data.get('last_analysis_results', {})

        total = sum(stats.values())
        malicious = stats.get('malicious', 0)
        suspicious = stats.get('suspicious', 0)
        harmless = stats.get('harmless', 0)
        undetected = stats.get('undetected', 0)

        # One score for every client: 100 is clean, lower is worse.
        # The web UI shows risk as 100 minus this reputation score.
        trust_score = max(0, 100 - (malicious * 20) - (suspicious * 10)) if total > 0 else 0

        domain = target_url.replace("https://", "").replace("http://", "").split('/')[0]
        whois_data = get_whois_info(domain)

        ssl_data = get_ssl_info(domain)
        typo_match = check_typosquatting(domain)

        return jsonify({
            "url": target_url,
            "final_dest": final_dest,
            "redirects": redirect_chain,
            "malicious": malicious,
            "harmless": harmless,
            "suspicious": suspicious,
            "undetected": undetected,
            "total_scans": total,
            "reputation": trust_score,
            "sha256": data.get("last_http_response_content_sha256"),
            "whois": whois_data,
            "ssl_info": ssl_data,
            "typosquatting": typo_match,
            "details": [{"engine_name": k, "category": v.get('category'), "result": v.get('result')} for k, v in results.items()]
        })

    except Exception as e:
        print(f"[ERROR] Scan failed: {e}")
        return jsonify({"error": "Internal Server Error"}), 500

if __name__ == '__main__':
    debug_mode = os.getenv("FLASK_DEBUG", "False").lower() == "true"
    port = int(os.getenv("PORT", 5000))
    print(f"Running in {'DEBUG' if debug_mode else 'PRODUCTION'} mode on port {port}")
    app.run(debug=debug_mode, port=port)