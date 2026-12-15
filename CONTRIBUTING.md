# Contributing

Thanks for helping. Keep changes small, factual, and easy to review.

## Setup

Follow "Run locally" in the README. You need your own VirusTotal API key
for the backend and CLI. Never commit a key or a `.env` file.

## Before you open a pull request

- Frontend: `npm run typecheck` and `npm run build` in
  `sidiktaut_web/frontend`.
- Backend: `python -m py_compile app.py` in `sidiktaut_web/backend`,
  and check `GET /` still returns the health JSON.
- CLI: `python -m py_compile sidiktaut_cli/sidiktaut.py`.
- Extension: `node --check` on the JavaScript files you touched.
- UI text is professional English, plain words, no emoji, no hype.
  A clean scan result is "No threats detected", never a safety guarantee.
- Do not weaken the SSRF checks or rate limits without explaining why in
  the pull request.

CI runs the same checks on push and pull request to `main`.
