# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**BeBetter** — a community accountability platform where users join groups around shared goals and submit proof of progress. The MVP covers auth, communities (groups), and submission (proof upload with comments).

## Commands

### Backend (Python 3.13 + uv)

```bash
cd backend
uv sync                         # Install dependencies
uvicorn main:app --reload       # Start dev server at http://localhost:8000
uv run pytest                   # Run all tests
uv run pytest tests/test_auth.py  # Run a single test file
```

### Frontend (Node 20 + npm)

```bash
cd web
npm install                     # Install dependencies
npm run dev                     # Start Vite dev server at http://localhost:5173
npm run build                   # TypeScript check + production build
npm run lint                    # ESLint
```

## Architecture

### Backend (`backend/`)

FastAPI app with SQLModel + SQLite. Entry point is `main.py`; routers live in `app/routers/` and are prefixed under `/api`:

| Router | Prefix | Responsibility |
|--------|--------|----------------|
| `auth.py` | `/api/auth` | Register, login → JWT |
| `users.py` | `/api/users` | Profile read |
| `communities.py` | `/api/communities` | Create, join/leave groups |
| `submissions.py` | `/api/submissions` | File proof upload (max 20 MB, UUID filenames) |
| `comments.py` | `/api/comments` | Comment on submissions |

- **Auth:** JWT via `python-jose`; `app/security.py` for token creation/verification and bcrypt hashing. Protected routes use `get_current_user` from `app/dependencies.py`.
- **DB models:** `app/models.py` (User, Community, Goal, Submission, Comment, membership links)
- **Request/response shapes:** `app/schemas/` — separate from ORM models
- **File storage:** Local disk via `app/storage.py`; files written to `./uploads/`
- **Database:** SQLite at `./bebetter.db` in dev; auto-initialized on startup via `app/db.py`

### Frontend (`web/`)

React 19 + TypeScript SPA bundled by Vite. Routing via React Router v7 with a nested layout:

- `src/App.tsx` — Router configuration
- `src/pages/` — Route-level components (Login, Signup, Home, Profile, Groups)
- `src/components/` — Reusable UI pieces
- Styled with TailwindCSS (config: `tailwind.config.js`, imports in `src/index.css`)

### Frontend ↔ Backend

- Frontend calls the FastAPI REST API (base URL typically `http://localhost:8000`)
- Auth flow: POST credentials → receive JWT → attach as `Authorization: Bearer <token>` header on subsequent requests
- File uploads use `multipart/form-data` to `/api/submissions`

## Testing

Backend tests live in `backend/tests/` using pytest. `conftest.py` provides in-memory SQLite fixtures so tests are isolated and don't touch `bebetter.db`.

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every push:
- **Backend:** Python 3.13, `uv sync`, `pytest`
- **Frontend:** Node 20, `npm install`, `npm run lint`, `npm run build`
