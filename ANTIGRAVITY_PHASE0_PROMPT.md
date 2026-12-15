# PHASE 0: FreshBite project setup

You are a senior Flask developer. Set up **Phase 0 only** of FreshBite, a food ordering and delivery system with four roles: customer, restaurant_owner, delivery_partner, admin. First operating city: Haldwani (Nainital, Uttarakhand, India), with more cities later.

## Before writing anything
1. Inspect the whole workspace and list what already exists.
2. Read `docs/FreshBite_Phase0_Architecture.md`, `database/schema.sql` and `database/seed.sql`. They are the source of truth.
3. If any of these are missing, stop and tell me.
4. Show me your plan and wait for approval.
5. Do not overwrite or delete existing files without showing me why and asking.

## Tasks
1. Create the folder structure from section 3 of the architecture file, with `__init__.py` files in Python packages.
2. `config/settings.py`: load settings from environment variables (python-dotenv), with Development, Testing and Production classes. Build the MySQL URL safely with `sqlalchemy.engine.URL.create`. No hard-coded credentials; refuse to start in production without SECRET_KEY.
3. `backend/__init__.py`: a `create_app()` factory using `frontend/templates` and `frontend/static`. Initialise SQLAlchemy, Flask-Login and CSRF protection in `backend/extensions.py`.
4. Add only two working endpoints: `GET /api/v1/health` and `GET /api/v1/health/db` (runs `SELECT 1`; returns 503 with a safe message on failure).
5. Add central JSON error handlers and response helpers.
6. Add short placeholder modules, with docstrings stating their future job and phase, for routes, models, services and auth.
7. In `ai_modules/`, add placeholders for: mood recommendation (the customer selects the mood; never infer it), personalized recommendation, chatbot, budget planner, nutrition, deals, voice ordering, food waste, leftover recipes, allergen alerts, group ordering and bill splitting, waiting-time prediction.
8. In `delivery_optimization/`, add placeholders for road network (OSMnx/NetworkX), A*, assignment (Hungarian) and VRP (OR-Tools). No algorithm code.
9. Create `requirements.txt` with only: Flask, Flask-SQLAlchemy, Flask-Login, Flask-WTF, PyMySQL, cryptography, python-dotenv, pytest. Put later libraries in `requirements-future.txt` and do not install them. Use versions that install together, then pin the ones you tested.
10. Create `.env.example` with SECRET_KEY, FLASK_DEBUG, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD and DEFAULT_CITY_SLUG=haldwani, using dummy values. Create `.gitignore` covering `.env`, `venv`, `__pycache__` and uploads.
11. Create `README.md` (Windows and Linux/macOS setup) and in `docs/`: `API_PLAN.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`, based on the architecture file.
12. Add pytest tests for the app factory and `/api/v1/health` that run without MySQL.

## Rules
- Use `database/schema.sql` as it is. If you find a problem, explain it and ask before changing it.
- City and delivery-area data comes from the database. Never hard-code Haldwani in application logic.
- Leave room for OpenStreetMap and Leaflet, but add no map code.
- Keep code modular and beginner-friendly, with helpful comments.
- Never print or commit real passwords or keys. I will create `.env` myself.

## Do NOT build
Website pages, ordering workflow, authentication screens or full APIs, AI algorithms, chatbot, A*, VRP, or map integration. Do not claim live traffic or GPS tracking.

## Verify and report
Create a virtual environment, install requirements, start the app, call `/api/v1/health` and run `pytest`. If I have set up `.env` and an empty MySQL database, ask before loading `schema.sql` and `seed.sql`, then test `/api/v1/health/db`; otherwise say these were not tested.
Finish with: files created, commands run, results, errors, and anything left for me to do. Do not report a check as passed unless you ran it. Stop after Phase 0.
