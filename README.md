<p align="center">
  <img src="frontend/frontend-app/src/assets/logo.png" width="120" alt="Agent Analyst logo" />
</p>

<h1 align="center">Agent Analyst</h1>
<p align="center">AI-driven investment research console delivering actionable verdicts, win-rate projections, and curated evidence in seconds.</p>

<p align="center">
  <a href="https://github.com/nazarii_nalyvaiko">
    <img src="https://img.shields.io/badge/GitHub-nazarii__nalyvaiko-181717?style=for-the-badge&logo=github" alt="GitHub profile badge" />
  </a>
  <img src="https://img.shields.io/badge/FastAPI-0.104-009485?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI badge" />
  <img src="https://img.shields.io/badge/React-19-61dafb?sty [Screenshots](#screenshots)le=for-the-badge&logo=react&logoColor=222" alt="React badge" />
  <img src="https://img.shields.io/badge/Tailwind-3.4-38b2ac?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS badge" />
  <img src="https://img.shields.io/badge/Gemini-API-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Gemini badge" />
</p>

---

## Table of contents
- [Overview](#overview)
- [Feature highlights](#feature-highlights)
- [Demo](#demo)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
  - [Local development](#local-development)
- [Configuration](#configuration)
- [Testing](#testing)
- [Deployment tips](#deployment-tips)
- [Roadmap](#roadmap)
- [Author](#author)
- [License](#license)

## Overview
Agent Analyst is a full-stack AI investment assistant that transforms plain-language briefs into structured intelligence. The platform unifies secure authentication, a minimalist React dashboard, and Gemini-powered analysis to deliver verdicts, forecasts, evidence, and mitigation strategies investors can act on immediately.

## Feature highlights

- **Secure authentication** — JWTs in HTTP-only cookies with session refresh and protected routes.
- **Financial prompt console** — responsive textarea + checklist that guides users to craft complete mandates.
- **Structured AI responses** — parsed JSON with verdict, win rate, forecasts, justification, evidence sources, alternative strategies, and risks.
- **Fallback handling** — gracefully shows raw model output if the agent cannot comply with the schema.
- **Mobile-first UI** — Tailwind CSS layout optimised for phones, tablets, and large displays.
- **Pluggable AI layer** — centralised Gemini service with system prompt and JSON extraction utility.

## Demo

<p align="center">
  <img src="docs/demo/1.png" width="45%" alt="Agent Analyst dashboard overview" />
  <img src="docs/demo/2.png" width="45%" alt="Prompt console with mandate checklist" />
</p>

<p align="center">
  <img src="docs/demo/3.png" width="45%" alt="AI-generated verdict and structured insights" />
  <img src="docs/demo/4.png" width="45%" alt="Evidence and alternative strategies view" />
</p>

## Architecture

```mermaid
flowchart LR
  Client[React + Tailwind UI] -- Axios /api/v1 --> API[FastAPI service]
  API --> DB[(SQLite via SQLAlchemy)]
  API --> Auth[JWT issuance]
  API --> Gemini[Google Gemini 2.5 Flash]
```

## Tech stack

| Layer      | Technologies                                                                 |
| ---------- | ---------------------------------------------------------------------------- |
| Frontend   | React 19, Vite, TypeScript, Tailwind CSS, React Router, Axios               |
| Backend    | FastAPI, SQLAlchemy, Pydantic, python-jose, Passlib, Uvicorn                 |
| AI         | Google Generative AI SDK (Gemini 2.5 Flash)                                  |
| Tooling    | npm, TypeScript project refs, ESLint, dotenv                                 |

## Project structure

```
agent_analyst/
├─ backend/                # FastAPI app, routers, schemas, services
├─ frontend/
│  └─ frontend-app/        # React + Vite SPA
├─ docs/                   # Demo video, screenshots, design assets
└─ README.md
```

## Getting started

### Local development

1. **Clone the repository**
   ```bash
   git clone https://github.com/nazariinalyvaiko/agent_analyst.git
   cd agent_analyst
   ```

2. **Backend setup**
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Frontend setup**
   ```bash
   cd ../frontend/frontend-app
   npm install
   ```

4. **Run services**
   - Backend:
     ```bash
     cd ../../backend
     uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
     ```
   - Frontend (in a new terminal):
     ```bash
     cd frontend/frontend-app
     npm run dev -- --host
     ```

5. **Open the app** at `http://<your-lan-ip>:5173`. The client communicates with the API on `http://<your-lan-ip>:8000/api/v1`.

## Configuration

Create `backend/.env` with:

```
DATABASE_URL=sqlite:///./sql_app.db
JWT_SECRET_KEY=change-me
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
GEMINI_API=<optional-api-key>
```

Additional notes:

- When accessing from multiple devices, run both frontend and backend on the same LAN host so cookies remain first-party.
- If hosting externally, set `FRONTEND_ORIGIN` to allow the deployed domain in CORS.

## Testing

- Backend tests can live under `backend/tests/` using `pytest` and FastAPI's `TestClient`.
- Frontend tests can be written with Vitest + React Testing Library inside `frontend/frontend-app/src/__tests__/`.
- Add scripts (`npm run test`, `pytest`) and wire them into CI when suites are in place.

## Deployment tips

- Build the frontend with `npm run build` and serve the contents of `frontend/frontend-app/dist/`.
- Deploy the FastAPI app behind a production server such as Uvicorn + Gunicorn or on a managed platform (Railway, Render, Fly.io).
- Store secrets (JWT keys, Gemini API key) in environment variables or a secret manager.
- Enable HTTPS to protect authentication cookies.
- Consider adding a lightweight cache (Redis) if Gemini calls need rate management.

## Roadmap

- Add reusable Docker/Compose setup for one-command spins.
- Expand automated testing and GitHub Actions pipeline.
- Add role-based access controls and activity logging.
- Cache AI responses for identical prompts to reduce latency and costs.
- Build portfolio tracking widgets and notification hooks.

## Author

- **Nazarii Nalyvaiko** — [@nazariinalyvaiko](https://github.com/nazariinalyvaiko)

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

