# TaskFlow — Project & Task Manager

A full-stack task management application built with FastAPI, React, and SQLite.

## Stack

- **Frontend**: React SPA on `localhost:3000`
- **Backend**: FastAPI REST API on `localhost:5000`
- **Database**: SQLite (dev) / PostgreSQL (prod-ready via `DATABASE_URL`)
- **Validation**: Pydantic v2 schemas throughout

---

## Quick Start

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app:app --reload --port 5000
```

Visit `http://localhost:5000/docs` for the auto-generated interactive API docs (Swagger UI).

### Frontend

```bash
cd frontend
npm install
npm start
```

---

## Features

- **Projects** — Create, edit, delete projects with custom colors
- **Kanban Board** — Three-column view: To Do / In Progress / Done
- **Tasks** — Full CRUD with title, description, priority, due date, status
- **Progress tracking** — Visual progress bars per project on the dashboard

---

## Technical Decisions

### Backend: Python + FastAPI

**Why FastAPI over Flask?**
FastAPI offers async-native request handling, automatic OpenAPI/Swagger docs at `/docs`, and built-in Pydantic validation — all with no extra configuration. Every endpoint gets request validation and clear error messages for free, which Flask requires manual setup for. The type annotations also serve as living documentation.

**Pydantic schemas**
Separate `schemas.py` defines request/response models (`TaskCreate`, `TaskUpdate`, `TaskOut`, etc.). This enforces strict input validation at the boundary and decouples the API contract from the ORM layer — changing the database model doesn't silently break the API shape.

**Database Design**
Two tables: `projects` (1) → `tasks` (many). SQLite for zero-config local development; set `DATABASE_URL` to a Postgres connection string for production — SQLAlchemy handles the difference. Cascade deletes ensure no orphaned tasks.

**Dependency injection**
FastAPI's `Depends(get_db)` pattern provides a clean, testable DB session per request with automatic cleanup, replacing Flask's `g` object and teardown handlers.

### Frontend: React

**Why no Redux/Zustand?**
With two top-level entities (projects and tasks), React Context + `useState` is sufficient. Adding a state management library would be premature optimization.

**Component architecture**
- `AppContext` — global state (projects list, selected project, toast notifications)
- `Sidebar` — project navigation
- `Dashboard` — overview with stats and project cards
- `ProjectBoard` — kanban board per project
- Modals as leaf components that receive callbacks — no internal fetch logic

**Styling**
Vanilla CSS with custom properties. No Tailwind or CSS-in-JS — keeps the bundle lean and makes the design system fully transparent. `Geist` + `Instrument Serif` + `DM Mono` create an editorial, refined aesthetic.

---

## Extension Approach

- **Auth**: Add `python-jose` + `passlib` for JWT auth; scope projects/tasks per user via a `user_id` FK
- **Real-time**: WebSocket endpoint via FastAPI's native `WebSocket` support for live board updates
- **Drag & drop**: `@dnd-kit` (already in `package.json`) for reordering tasks between columns
- **PostgreSQL**: Set `DATABASE_URL=postgresql://...` — SQLAlchemy handles the migration
- **Alembic**: Add for schema versioning before production

---

## Project Structure

```
taskflow/
├── backend/
│   ├── app.py              # FastAPI app + middleware
│   ├── database.py         # SQLAlchemy engine + session + Base
│   ├── models.py           # ORM models (Project, Task)
│   ├── schemas.py          # Pydantic request/response schemas
│   ├── requirements.txt
│   └── routers/
│       ├── projects.py     # CRUD for projects
│       └── tasks.py        # CRUD for tasks
├── frontend/
│   ├── public/index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── styles.css
│       ├── context/AppContext.jsx
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── ProjectModal.jsx
│       │   ├── TaskModal.jsx
│       │   └── Toast.jsx
│       └── pages/
│           ├── Dashboard.jsx
│           └── ProjectBoard.jsx
└── docs/
    └── agents.md
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/` | List all projects |
| POST | `/api/projects/` | Create project |
| GET | `/api/projects/{id}` | Get project with tasks |
| PUT | `/api/projects/{id}` | Update project |
| DELETE | `/api/projects/{id}` | Delete project + tasks |
| GET | `/api/tasks/` | List tasks (filterable by project_id, status, priority) |
| POST | `/api/tasks/` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| DELETE | `/api/tasks/{id}` | Delete task |
| GET | `/api/health` | Health check |
| GET | `/docs` | Swagger UI (auto-generated) |

