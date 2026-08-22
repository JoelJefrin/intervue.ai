# InterVue AI (free / local-LLM edition)

An adaptive AI interviewer: it asks a question, listens to your answer,
scores it across five dimensions (technical correctness, communication,
relevance, structure, confidence), adapts the next question's difficulty
based on that score, and ends with a scored report and a 7-day prep plan.

```
frontend/   React + Vite + Tailwind — the UI in your browser
backend/    FastAPI — talks to a local Ollama model, stores interviews in SQLite
```

This edition runs entirely on your machine: **no API key, no signup, no
per-token cost.** The AI is a real open-weight model (e.g. Llama 3.1)
served by [Ollama](https://ollama.com) and called from the backend —
the frontend never talks to any external AI service.

**Trade-off to know going in:** a local model on consumer hardware is
noticeably less reliable than a hosted frontier model at following the
"return only JSON" instruction and at nuanced scoring. The code is
written to tolerate that (see `_extract_json` in `ai_service.py`), but
expect occasional retries or a rougher edge on evaluation quality than
you'd get from a paid API. Bigger local models help; see step 2 below.

---

## 1. Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **Ollama** — free, runs locally: https://ollama.com/download
- A machine with enough RAM for whichever model you pull (8B models
  generally want 8GB+ free RAM; more is better)

## 2. Install Ollama and pull a model

```bash
# after installing Ollama from the link above:
ollama pull llama3.1
```

`llama3.1` (8B) is a reasonable default. If your machine can handle it,
a larger model (e.g. `ollama pull qwen2.5:14b`) will follow the JSON
formatting instructions more reliably and score answers more
thoughtfully. If you want something lighter/faster instead, try
`ollama pull phi3`.

Ollama typically starts running automatically after install. Confirm
it's up:
```bash
curl http://localhost:11434
# should respond with "Ollama is running"
```
If not, start it manually with `ollama serve`.

## 3. Run the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# defaults already point at localhost:11434 and llama3.1 - only edit
# OLLAMA_MODEL if you pulled a different model name

uvicorn app.main:app --reload --port 8000
```

Leave this running. Check it worked by opening http://localhost:8000 —
you should see `{"status": "ok", ...}`. Interactive API docs are at
http://localhost:8000/docs.

A `intervue.db` SQLite file is created automatically on first run —
no separate database setup needed for local dev.

## 4. Run the frontend

In a **second terminal**:

```bash
cd frontend
npm install

cp .env.example .env
# defaults to http://localhost:8000, only change this if your backend
# runs somewhere else

npm run dev
```

Open the URL it prints (usually http://localhost:5173).

## 5. Try it

1. Enter any name/email on the landing page ("dev login" — see below).
2. Pick a role, interview type, difficulty, and duration.
3. The AI asks a question out loud (your browser's built-in
   text-to-speech). Answer by typing, or click **Speak answer** to use
   your microphone (Chrome/Edge only — Web Speech API).
4. Submit. Your local model scores the answer and the next question
   adapts to how well you did.
5. After the last question, you land on a scored report with a
   7-day prep plan.

If a request ever hangs or errors, check the `uvicorn` terminal —
`ai_service.py` raises the real Ollama error (e.g. "model not found" if
you haven't pulled the model named in `.env`, or a connection error if
Ollama isn't running).

---

## About the login

There are two ways to sign in:

- **`POST /auth/dev-login`** — a placeholder that creates or finds a user
  from whatever name/email you type, with no real identity check. Handy
  for quick local testing without a Google Cloud project.
- **`POST /auth/google`** — real "Sign in with Google", verified
  server-side. This is now wired up end-to-end; you just need to supply
  a Client ID (below). If no Client ID is configured, the landing page
  falls back to dev login only.

### Turning on real "Sign in with Google"

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
   create an **OAuth client ID** of type **Web application**.
2. Under **Authorized JavaScript origins**, add `http://localhost:5173`
   (and your production frontend URL later).
3. Copy the generated Client ID (ends in `.apps.googleusercontent.com`)
   into **both**:
   - `backend/.env` → `GOOGLE_CLIENT_ID=...`
   - `frontend/.env` → `VITE_GOOGLE_CLIENT_ID=...`
4. Restart both the backend and the frontend dev servers.

The frontend loads Google Identity Services (`index.html`), renders its
button on the landing page, and sends the signed credential to
`POST /auth/google`, which verifies it against `GOOGLE_CLIENT_ID` with
`google-auth`'s `id_token.verify_oauth2_token(...)` before creating or
finding the user — same storage pattern as `dev-login`.

## The sidebar (Dashboard / Interview / Insight / Talent / FAQ / Setting / Log Out)

The left-hand sidebar shown once you're signed in is now fully wired:

- **Dashboard** → the role/type/difficulty/duration picker (`Setup.jsx`) —
  start a new interview.
- **Interview** → jumps back into an interview in progress, or to
  Dashboard if none is running.
- **Insight** → `pages/Insights.jsx`, pulling `GET /interviews/history/{user_id}`
  to show completed-interview count, average score, a trend indicator, and
  a full history list. In-progress interviews show a **Resume** button.
- **Talent** → a "coming soon" placeholder (not part of this build).
- **FAQ** → a static FAQ panel (`pages/Faq.jsx`).
- **Setting** → `pages/Settings.jsx`, lets you update your display name
  (`PATCH /auth/users/{user_id}`) and shows your sign-in method.
- **Log Out** → clears the signed-in user and any in-progress interview
  and returns to the landing page.

All of these live in `frontend/src/components/Sidebar.jsx` and
`frontend/src/components/PageLayout.jsx`, and are orchestrated from
`App.jsx`'s `handleNavigate` / `handleLogout`.

## About voice

This build uses the browser's native `SpeechSynthesis` (AI speaking) and
`SpeechRecognition` (you speaking) APIs — free, no extra services, but
Chrome/Edge-only and only as good as the browser's built-in voices.

## Wanting better AI quality later, still free-ish

If local model quality feels too rough and you want something closer to
a hosted frontier model without real cost, free tiers exist on:
- **Groq** (https://console.groq.com) — free tier, very fast, hosted
  open models
- **Google AI Studio / Gemini API** (https://aistudio.google.com) —
  free tier

Either would replace `_call_ollama` in `ai_service.py` with a call to
that provider's chat endpoint — the rest of the app (routes, database,
frontend) stays the same either way, since all AI logic is isolated in
that one file.

## Moving to production

- Swap `DATABASE_URL` in `backend/.env` to a Postgres connection string —
  the SQLAlchemy models don't need to change.
- Add the real Google login (above).
- Add authenticated session handling (the scaffold currently trusts
  `user_id` from the frontend — fine for a local demo, not for a
  public deployment).
- `npm run build` the frontend and serve the `dist/` folder from
  anything static (Vercel, Netlify, Nginx); deploy the backend anywhere
  that runs Python (Render, Fly.io, a VM) — note that a deployed backend
  can't reach an Ollama instance on your laptop, so production would
  need either a hosted API (Anthropic/OpenAI/Groq/etc, back to the
  original .env-key pattern) or Ollama running on the same server.

## Project structure

```
backend/
  app/
    main.py           FastAPI app, CORS, router wiring
    config.py          env var loading (Ollama URL/model)
    database.py         SQLAlchemy engine/session
    models.py            User, Interview, QAPair tables
    schemas.py             Pydantic request/response models
    ai_service.py            All LLM calls live here (Ollama)
    routers/
      auth.py                 /auth/dev-login, /auth/google, /auth/users/{id}
      interview.py              /interviews/* — the adaptive loop
  requirements.txt
  .env.example

frontend/
  src/
    api.js             fetch wrapper for the backend
    App.jsx              screen routing + sidebar navigation/logout
    components/
      Sidebar.jsx           shared sidebar (Dashboard/Interview/Insight/Talent/FAQ/Setting/Log Out)
      PageLayout.jsx           sidebar + content-panel wrapper used by the pages below
    pages/
      Landing.jsx           dev login + real "Sign in with Google"
      Setup.jsx               role/type/difficulty/duration picker (Dashboard)
      Interview.jsx             live question/answer loop + charts
      Report.jsx                 final scores + prep plan
      Insights.jsx               history + stats (Insight)
      Settings.jsx                profile settings (Setting)
      Faq.jsx                      static FAQ
      ComingSoon.jsx                 placeholder (Talent)
  package.json
  .env.example
```
