# agents.md — AI Agent Usage in TaskFlow

This document defines how AI agents (Claude) were used during development of TaskFlow, and provides guidelines for future AI-assisted development.

---

## How AI Was Used in This Project

### 1. Code Generation
Claude was used to scaffold:
- FastAPI app structure, Pydantic schemas, and SQLAlchemy models
- React component skeletons (Sidebar, Dashboard, ProjectBoard, modals)
- CSS design system with custom properties

All generated code was reviewed, tested, and manually adjusted before use.

### 2. Design Decisions
Claude was consulted on:
- API design (FastAPI vs Flask tradeoffs, Pydantic schema layering)
- Component architecture (Context vs Redux for this scope)
- Database relationship design

### 3. Documentation
This README and `agents.md` were drafted with AI assistance and reviewed for accuracy.

---

## Coding Standards for AI-Assisted Development

When using Claude to generate or modify code in this project:

### DO:
- Always provide context: current file content + what you want changed
- Ask for one logical change at a time
- Request that generated code follows existing naming conventions
- Ask Claude to explain non-obvious choices
- Review all generated code before committing

### DON'T:
- Ask Claude to generate code that touches the database without reviewing the migration impact
- Accept AI-generated credentials or environment-specific configuration
- Use AI-generated code you don't understand
- Let AI-generated tests substitute for actually understanding what the code does

---

## Prompt Templates for Future Development

### Add a new API endpoint
```
Context: FastAPI app. Existing routers in /routers/projects.py follow this pattern: [paste example].
Pydantic schemas are in schemas.py. DB session via Depends(get_db).

Task: Add a GET /api/projects/{id}/stats endpoint returning task counts grouped by status.

Constraints:
- Follow existing HTTPException pattern for 404s
- Return a Pydantic response model, not a raw dict
- No business logic in the router — keep it thin
```

### Add a new React component
```
Context: React 18, functional components + hooks. Global state via AppContext.
Styles use CSS custom properties in styles.css.

Task: Create a <TaskList> component showing tasks in flat list view.

Constraints:
- Accept tasks[] and onEdit, onDelete as props
- No internal fetch calls — data from props only
- Use existing CSS classes where possible
```

---

## Security Notes for AI-Generated Code

- Never commit `.env` files (`.env` is gitignored)
- All config must come from environment variables
- If AI suggests `eval()`, `exec()`, or raw SQL string concatenation — reject it
- SQLAlchemy ORM only; no raw queries unless parameterized

