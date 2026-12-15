# Sidiktaut Backend

Flask API that checks links. It traces redirects with an SSRF guard on
every hop, asks VirusTotal for detections, and adds whois, HTTPS
certificate, and typosquatting data.

## Endpoints

- `GET /` and `GET /health`: health check. Returns
  `{"status": "ok", "service": "sidiktaut-backend"}`.
- `POST /scan` with JSON `{"url": "example.com"}`: scan result, or
  `{"status": "pending", ...}` when VirusTotal has not analyzed the URL
  yet. Clients should retry after a few seconds.

The response includes one `reputation` score: 100 is clean, lower is
worse. Clients show risk as 100 minus reputation.

## Run locally

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set VT_API_KEY in .env
python app.py
```

## Environment variables

`VT_API_KEY` is required. `FLASK_ENV=production` on the server.
`ALLOWED_ORIGINS` is a comma separated CORS list and defaults to the
Vercel site in production. Add `chrome-extension://<extension-id>` after
publishing the extension. `FLASK_DEBUG` and `PORT` are for local runs.

## Limits

Rate limiting uses in memory storage. Limits reset on restart and are not
shared between workers, which is acceptable on the free tier and wrong at
scale. The SSRF guard checks DNS before each request, but the HTTP client
resolves again, so DNS rebinding is not fully closed.
