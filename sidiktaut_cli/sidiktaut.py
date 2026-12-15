#!/usr/bin/env python3
import os
import sys
import base64
import requests
import time
import argparse
import re
import hashlib  # [BARU] Import library untuk hashing
from dotenv import load_dotenv
from colorama import Fore, Style, init

init(autoreset=True)

# Load .env from the script folder, wherever it is run from.
script_dir = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(script_dir, '.env')
load_dotenv(env_path)

API_KEY = os.getenv('VT_API_KEY')
BASE_URL = "https://www.virustotal.com/api/v3/urls/"
SCAN_URL = "https://www.virustotal.com/api/v3/urls"

HEADERS_UA = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
}

def print_banner():
    banner = r"""
      _____ _    _ _ _   _______           _
     / ____(_)  | (_) | |__   __|         | |
    | (___  _ __| |_| | __ | | __ _ _   _| |_ _
     \___ \| |/ _` | | |/ / | |/ _` | | | | __|
     ____) | | (_| | |   <  | | (_| | |_| | |_
    |_____/|_|\__,_|_|_|\_\ |_|\__,_|\__,_|\__|
    """
    print(Fore.CYAN + banner)
    print(Fore.BLUE + "    Sidiktaut CLI")
    print(Fore.WHITE + "    Link analyzer for the terminal" + Style.RESET_ALL + "\n")

def is_valid_url(url):
    if len(url) > 2000: return False
    regex = r"^(http:\/\/|https:\/\/)?([a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,5})(:[0-9]{1,5})?(\/.*)?$"
    return re.match(regex, url, re.IGNORECASE) is not None

def get_url_id(url):
    try:
        # Base64 Encoding (Cryptography Part 1)
        return base64.urlsafe_b64encode(url.encode()).decode().strip("=")
    except Exception as e:
        print(f"{Fore.RED}[!] Could not encode URL: {e}")
        sys.exit(1)


def generate_hashes(url):
    try:
        data = url.encode('utf-8')
        return {
            "MD5": hashlib.md5(data).hexdigest(),
            "SHA-1": hashlib.sha1(data).hexdigest(),
            "SHA-256": hashlib.sha256(data).hexdigest()
        }
    except Exception as e:
        return {"Error": str(e)}

def save_to_file(filename, content):
    try:
        safe_filename = os.path.basename(filename)
        target_path = os.path.join(os.getcwd(), safe_filename)

        if not safe_filename: return
        with open(target_path, "a", encoding="utf-8") as f:
            f.write(content + "\n" + "="*60 + "\n")
        print(f"{Fore.GREEN}[+] Report saved to: {Fore.WHITE}{target_path}")
    except Exception as e:
        print(f"{Fore.RED}[!] Could not save file: {e}")

def trace_redirects(url):
    print(f"{Fore.BLUE}[*] Tracing redirects...")
    hops = []
    current_url = url

    try:
        if not current_url.startswith(('http://', 'https://')):
            test_url = 'http://' + current_url
        else:
            test_url = current_url

        response = requests.get(test_url, allow_redirects=True, headers=HEADERS_UA, timeout=10, stream=True)
        if response: response.close() # Tutup koneksi setelah dapat header

        if response.history:
            for resp in response.history:
                hops.append(resp.url)
            final_url = response.url
            return final_url, hops
        else:
            return current_url, []

    except requests.exceptions.Timeout:
        print(f"{Fore.RED}[!] Redirect tracing timed out.")
        return url, []
    except Exception as e:
        print(f"{Fore.YELLOW}[!] Redirect tracing failed, scanning the original URL: {e}")
        return url, []

def print_detailed_report(results):
    print(f"\n{Fore.MAGENTA}[*] VENDOR DETAIL:")
    print(f"{Fore.WHITE}    {'VENDOR':<25} | {'STATUS':<15} | {'CATEGORY'}")
    print(f"{Fore.WHITE}    " + "-"*65)
    count = 0
    for vendor, data in results.items():
        cat = data.get('category'); res = data.get('result')
        if cat in ['malicious', 'suspicious'] or res in ['malicious', 'suspicious']:
            color = Fore.RED if cat == 'malicious' else Fore.YELLOW
            print(f"    {color}{vendor:<25} | {cat:<15} | {res}")
            count += 1
    if count == 0: print(f"    {Fore.GREEN} No specific detections.")

def submit_new_scan(target_url, headers, is_detailed, output_file=None, is_interactive=True):
    print(f"\n{Fore.YELLOW}[*] New URL, not in VirusTotal yet. Submitting it for analysis...")
    payload = {"url": target_url}
    try:
        response = requests.post(SCAN_URL, headers=headers, data=payload, timeout=20)
        if response.status_code == 200:
            print(f"{Fore.GREEN}[+] Analysis submitted. Wait 15 to 30 seconds, then check again.")
            while True:
                print(f"\n{Fore.CYAN}[WAITING]")
                print(f"1. {Fore.YELLOW}-r {Fore.CYAN} : Check again")

                if is_interactive:
                    print(f"2. {Fore.MAGENTA}new{Fore.CYAN} : Check another link")
                    print(f"3. {Fore.RED}exit{Fore.CYAN}: Exit")
                else:
                    print(f"2. {Fore.RED}exit{Fore.CYAN}: Exit")

                p = input(f"{Fore.GREEN}[?] Command: {Fore.WHITE}").strip().lower()

                if p == '-r':
                    scan_url(target_url, is_detailed, False, output_file, is_interactive=is_interactive)
                    break
                elif p == 'new' and is_interactive:
                    print(f"{Fore.BLUE}[*] Back to the main menu...")
                    return
                elif p == 'exit':
                    sys.exit()
        else:
            print(f"{Fore.RED}[!] Submit failed: {response.status_code}")
    except Exception as e:
        print(f"{Fore.RED}[!] Submit error: {e}")

def scan_url(target_url, is_detailed=False, allow_submit=True, output_file=None, is_interactive=True):
    if not API_KEY:
        print(f"{Fore.RED}VT_API_KEY is missing. Set it in your environment or in a .env file.")
        sys.exit(1)

    real_target = target_url
    redirect_info = ""
    redirect_hops = []

    if allow_submit:
        final_url, hops = trace_redirects(target_url)
        redirect_hops = hops
        if hops:
            print(f"{Fore.YELLOW}[!] Redirect chain found:")
            print(f"    {Fore.WHITE}Original: {target_url}")
            for i, hop in enumerate(hops):
                print(f"    {Fore.WHITE}Step {i+1}   : {hop}")
            print(f"    {Fore.GREEN}Final: {final_url}")
            real_target = final_url
            redirect_info = f"Redirected from: {target_url} -> {final_url}\n"
            print(f"{Fore.BLUE}[*] Scanning the final destination instead...")
        else:
            print(f"{Fore.GREEN}[OK] No redirects. This is a direct URL.")

    print(f"{Fore.BLUE}[*] Analyzing: {Fore.WHITE}{real_target}")

    # [BARU] Generate Hash
    hashes = generate_hashes(real_target)

    url_id = get_url_id(real_target)
    headers = {"x-apikey": API_KEY, "accept": "application/json"}

    try:
        response = requests.get(f"{BASE_URL}{url_id}", headers=headers, timeout=20)

        if response.status_code == 200:
            data = response.json(); attr = data['data']['attributes']
            stats = attr['last_analysis_stats']

            print(f"\n{Fore.GREEN}[+] Analysis result")
            print(f"    {Fore.WHITE}Reputation   : {attr.get('reputation', 0)}")
            print(f"    {Fore.RED}Malicious    : {stats['malicious']}")
            print(f"    {Fore.GREEN}Harmless     : {stats['harmless']}")
            # [BARU] Tampilkan Hash di Layar
            print(f"    {Fore.CYAN}SHA-256      : {hashes['SHA-256'][:30]}...")
            print(f"    {Fore.WHITE}--------------------------------")

            # Fitur Laporan
            report = []
            report.append("="*60)
            report.append(f"SIDIKTAUT FORENSIC REPORT")
            report.append("="*60)
            report.append(f"Scan Date     : {time.ctime()}")
            report.append(f"Scan ID (B64) : {url_id}") # Tampilkan ID Base64
            report.append(f"Input URL     : {target_url}")
            report.append(f"Final URL     : {real_target}")

            # [BARU] Section Cryptography di Report
            report.append("-" * 30)
            report.append("[CRYPTOGRAPHY / FINGERPRINT]")
            report.append(f"MD5           : {hashes['MD5']}")
            report.append(f"SHA-1         : {hashes['SHA-1']}")
            report.append(f"SHA-256       : {hashes['SHA-256']}")

            if redirect_hops:
                report.append("-" * 30)
                report.append("[REDIRECT TRACE]")
                for i, hop in enumerate(redirect_hops):
                    report.append(f"Step {i+1} -> {hop}")
                report.append(f"Final  -> {real_target}")

            # Detail web/data tentang web
            report.append("-" * 30)
            report.append("[WEBSITE METADATA]")
            report.append(f"Page Title    : {attr.get('title', 'N/A')}")

            categories = attr.get('categories', {})
            cat_str = ", ".join([f"{k}: {v}" for k,v in categories.items()])
            report.append(f"Categories    : {cat_str if cat_str else 'Uncategorized'}")

            report.append(f"Tags          : {', '.join(attr.get('tags', []))}")
            report.append(f"HTTP Response : {attr.get('last_http_response_code', 'Unknown')}")

            report.append("-" * 30)
            report.append("[THREAT ANALYSIS]")
            report.append(f"Reputation Score : {attr.get('reputation', 0)}")
            report.append(f"Malicious        : {stats['malicious']}")
            report.append(f"Suspicious       : {stats['suspicious']}")
            report.append(f"Harmless (Safe)  : {stats['harmless']}")

            if is_detailed:
                res = attr.get('last_analysis_results', {})
                print_detailed_report(res)

                report.append("-" * 30)
                report.append("[DETAILED VENDOR DETECTION]")
                found_threat = False
                for v, r in res.items():
                    if r.get('category') in ['malicious', 'suspicious'] or r.get('result') in ['malicious', 'suspicious']:
                        report.append(f"(!) {v:<20} : {r['result']} ({r.get('category')})")
                        found_threat = True
                if not found_threat:
                    report.append("No specific threat details found by vendors.")

            report.append("="*60)
            if stats['malicious'] > 0:
                print(f"\n{Fore.RED}[!!!] Conclusion: dangerous. Engines flagged this link.")
                report.append("CONCLUSION: DANGEROUS / MALICIOUS")
            elif stats['suspicious'] > 0:
                print(f"\n{Fore.YELLOW}[!!] Conclusion: suspicious.")
                report.append("CONCLUSION: SUSPICIOUS")
            else:
                print(f"\n{Fore.GREEN}[OK] Conclusion: no threats detected. That is not a guarantee the link is safe.")
                report.append("CONCLUSION: CLEAN / SAFE")
            report.append("="*60 + "\n")

            final_report_content = "\n".join(report)

            if output_file: save_to_file(output_file, final_report_content)

            while True:
                print(f"\n{Fore.CYAN}[DONE]")
                print(f"1. {Fore.YELLOW}-r {Fore.CYAN} : Scan this link again")

                if is_interactive:
                    print(f"2. {Fore.MAGENTA}new{Fore.CYAN} : Check another link")
                    print(f"3. {Fore.RED}exit{Fore.CYAN}: Exit")
                else:
                    print(f"2. {Fore.RED}exit{Fore.CYAN}: Exit")

                p = input(f"{Fore.GREEN}[?] Command: {Fore.WHITE}").strip().lower()

                if p == '-r':
                    scan_url(target_url, is_detailed, allow_submit, output_file, is_interactive)
                    return
                elif p == 'new' and is_interactive:
                    print(f"{Fore.BLUE}[*] Back to the main menu...")
                    return
                elif p == 'exit':
                    sys.exit()
                else:
                    print(f"{Fore.RED}[!] Unknown command.")

        elif response.status_code == 404:
            if allow_submit:
                submit_new_scan(real_target, headers, is_detailed, output_file, is_interactive)
            else:
                print(f"{Fore.YELLOW}[!!] Not ready yet. Try again with -r.")

        elif response.status_code == 401: print(f"{Fore.RED}[!!] VirusTotal rejected the API key.")
        else: print(f"{Fore.RED}[!] Server Error: {response.status_code}")

    except requests.exceptions.Timeout:
        print(f"{Fore.RED}[!!] Connection timed out.")
    except Exception as e:
        print(f"{Fore.RED}[!] Error: {e}")

def main():
    parser = argparse.ArgumentParser(
        description=f"{Fore.CYAN}Sidiktaut: Link Analyzer{Style.RESET_ALL}",
        formatter_class=argparse.RawTextHelpFormatter
    )
    parser.add_argument("-u", "--url", help="Target URL")
    parser.add_argument("-d", "--detail", action="store_true", help="Show the full vendor report")
    parser.add_argument("-o", "--output", help="Save the report to this text file")
    args = parser.parse_args()

    print_banner()

    if args.url:
        if is_valid_url(args.url):
            scan_url(args.url, args.detail, True, args.output, is_interactive=False)
        else:
            print(f"{Fore.RED}[X] Invalid URL.")
        return

    while True:
        try:
            target = input(f"{Fore.GREEN}[?] Enter a URL (or 'exit'): {Fore.WHITE}").strip()

            if target.lower() in ['exit', 'quit']:
                print(f"{Fore.RED}Bye.")
                break

            if not target: continue

            if is_valid_url(target):
                scan_url(target, args.detail, True, args.output, is_interactive=True)
            else:
                print(f"{Fore.RED}[X] Invalid URL.")

            print("\n" + Fore.BLUE + "-"*30 + "\n")

        except KeyboardInterrupt:
            print("\nInterrupted.")
            sys.exit()

if __name__ == "__main__":
    main()