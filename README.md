# Sidiktaut Link Analyzer

[![CI](https://github.com/yudhadevsec/Sidiktaut-Project/actions/workflows/ci.yml/badge.svg)](https://github.com/yudhadevsec/Sidiktaut-Project/actions/workflows/ci.yml)

Sidiktaut checks a link before you open it. It traces redirects, looks at
domain age and the HTTPS certificate, flags lookalike domains, and asks
VirusTotal how many engines flagged the link.

Live web app: https://sidiktaut.vercel.app

A clean result is not a guarantee. No engine flagging a link does not prove
the link is safe.

## What it does

- Redirect tracing, up to 8 hops, with an SSRF check on every hop so the
  backend cannot be pointed at local or private addresses.
- VirusTotal API v3 lookup. A URL VirusTotal has not seen yet is submitted
  and the web UI polls until the analysis is ready.
- Whois domain age and registrar.
- HTTPS certificate issuer and days remaining.
- Typosquatting check against a short list of popular domains, including
  Indonesian banks and marketplaces.
- One reputation score from the server, 100 is clean and lower is worse.
  The web UI shows risk as 100 minus reputation.
- Optional screenshot preview through Microlink. The target URL is sent to
  Microlink only when you press Load preview.

## Parts

| Part | Folder | Stack |
| --- | --- | --- |
| Web frontend | `sidiktaut_web/frontend` | React, Vite, TypeScript, Tailwind CSS |
| Backend API | `sidiktaut_web/backend` | Python, Flask |
| Browser extension | `sidiktaut_ext/sidiktaut_ext` | Manifest V3, plain JavaScript |
| CLI | `sidiktaut_cli` | Python |

The frontend, extension, and popup call the backend. The CLI talks to
VirusTotal directly and needs its own key. The VirusTotal key only lives on
the backend and in your local CLI environment, never in the frontend.

## Run locally

Backend, terminal 1:

```bash
cd sidiktaut_web/backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # then set VT_API_KEY in .env
python app.py
```

Check it is up: open http://127.0.0.1:5000/ and expect
`{"status": "ok", "service": "sidiktaut-backend"}`.

Frontend, terminal 2:

```bash
cd sidiktaut_web/frontend
npm ci
npm run dev
```

Open http://localhost:3000. In development the frontend calls the backend
at http://127.0.0.1:5000 automatically.

Extension: open `chrome://extensions`, turn on Developer mode, choose
Load unpacked, and select `sidiktaut_ext/sidiktaut_ext`. Release zips are
on GitHub Releases.

CLI:

```bash
cd sidiktaut_cli
pip install -r requirements.txt
python sidiktaut.py -u example.com -d -o report.txt
```

## Environment variables

Names only, values stay out of git. See
`sidiktaut_web/backend/.env.example`.

| Name | Used by | Notes |
| --- | --- | --- |
| `VT_API_KEY` | Backend, CLI | VirusTotal API key. Required. |
| `FLASK_ENV` | Backend | Set to `production` on the server. |
| `FLASK_DEBUG` | Backend | `true` only for local debugging. |
| `PORT` | Backend | Local port, default 5000. |
| `ALLOWED_ORIGINS` | Backend | Comma separated CORS origins. Default in production is the Vercel site. Add `chrome-extension://<extension-id>` after publishing the extension. |

## Deployment

Frontend on Vercel: connect this repository in Vercel, set the root
directory to `sidiktaut_web`, and keep the settings in
`sidiktaut_web/vercel.json`. After that, pushes to `main` deploy the
frontend automatically. That part is real CD, handled by Vercel.

Backend on PythonAnywhere, free tier: there is no useful deploy API on the
free tier, so backend deployment is manual. Pull the new code on
PythonAnywhere, install requirements in the virtualenv, then reload the
web app from the Web tab. Turn on Force HTTPS there. Free web apps expire
unless reactivated, so a weekly GitHub Actions health check curls the
backend and fails when it is down.

Extension and CLI zips are built by the release workflow on version tags
and attached to the GitHub Release with SHA256 sums. The web UI links to
GitHub Releases instead of shipping zip files in the frontend.

## CI and CD

- `ci.yml` runs on push and pull request to `main`: frontend typecheck and
  build, backend compile and health endpoint smoke test with a dummy key,
  CLI compile, extension JavaScript syntax check.
- `release.yml` runs on `v*.*.*` tags: builds extension and CLI zips,
  writes SHA256 sums, uploads artifacts, and attaches them to the release.
- `health-check.yml` runs weekly and curls the backend health endpoint.
- Dependabot checks npm, pip, and GitHub Actions weekly.

There is no automatic backend deploy. Claiming one would be false on the
PythonAnywhere free tier.

## Limitations

- VirusTotal free quota limits scan volume. The backend rate limits
  requests, and the limiter storage is in memory, so limits reset on
  restart and are not shared between workers.
- The SSRF guard resolves DNS, then the HTTP client resolves again. DNS
  rebinding is not fully closed. Pinning the resolved IP is the known fix.
- Whois and certificate lookups fail on some domains. Those fields then
  show as unavailable instead of failing the scan.
- The screenshot preview depends on Microlink and sends the target URL to
  that third party when loaded.
- The extension is not in the Chrome Web Store yet. Install it unpacked
  or from a release zip.

## License

MIT. See [LICENSE](LICENSE).
