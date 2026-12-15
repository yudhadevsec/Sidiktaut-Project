# Sidiktaut Web

React frontend in `frontend/` and Flask backend in `backend/`. The
frontend calls the backend, and only the backend holds the VirusTotal key.

## Run locally

Backend:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set VT_API_KEY in .env
python app.py
```

Health check: http://127.0.0.1:5000/ returns
`{"status": "ok", "service": "sidiktaut-backend"}`.

Frontend, in a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000. Development builds call
http://127.0.0.1:5000, production builds call the PythonAnywhere backend.

## Checks

```bash
cd frontend
npm run typecheck
npm run build
```

## Deployment

Vercel root directory is `sidiktaut_web`. Install, build, and output
settings live in `vercel.json` in this folder. The backend deploys
manually on PythonAnywhere: pull, install requirements, reload the web
app, keep Force HTTPS on. See the root README for the full picture.
