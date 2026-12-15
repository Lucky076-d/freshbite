# FreshBite (Phase 0 Setup)

FreshBite is a modular-monolith Flask food ordering and delivery platform supporting four user roles (`customer`, `restaurant_owner`, `delivery_partner`, `admin`). City and delivery-area data is stored in MySQL (`database/schema.sql` and `database/seed.sql`, starting with Haldwani, Nainital, Uttarakhand, India) rather than hard-coded in application logic.

> **Current Status:** Phase 1 Complete (Responsive Customer Website + Restaurant, Delivery, and Admin Dashboards using Jinja templates, custom 8-colour CSS, Chart.js, Bootstrap Icons, and localStorage sample data). No backend ordering, real authentication, payment gateway, live GPS, or AI algorithms are connected yet.

---

## Project Structure

- `run.py` — Flask entry point
- `config/settings.py` — Environment-driven configuration (`DevelopmentConfig`, `TestingConfig`, `ProductionConfig`)
- `backend/` — Application factory (`create_app`), extensions, routes, models, services, auth, and utilities
- `frontend/` — Templates and static assets directory structure (populated in Phase 1)
- `ai_modules/` — Independent Phase 5 AI feature placeholders
- `delivery_optimization/` — Independent Phase 6 routing/assignment placeholders (OSMnx/NetworkX, A*, Hungarian, OR-Tools)
- `database/` — Source-of-truth MySQL schema (`schema.sql`) and seed (`seed.sql`)
- `docs/` — Architecture, API plan, design system, and roadmap
- `tests/` — Pytest suite

---

## Setup Instructions

### Prerequisites
- Python 3.11+
- MySQL 8.0.16+ (required for `CHECK` constraints)
- Git

### 1. Create and Activate a Virtual Environment

**Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**
```cmd
python -m venv venv
venv\Scripts\activate.bat
```

**Linux / macOS:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Phase 0 Dependencies

```bash
pip install -r requirements.txt
```

> Do **not** install `requirements-future.txt` during Phase 0; those packages are reserved for Phases 5–6.

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your local values (never commit `.env`):

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**
```bash
cp .env.example .env
```

Environment variables:
- `SECRET_KEY` — Secret key for sessions and CSRF protection (required in production)
- `FLASK_DEBUG` — `1` for local development, `0` for production
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` — MySQL connection details
- `DEFAULT_CITY_SLUG` — Starting city slug (e.g., `haldwani`)

### 4. Initialize MySQL Database (Optional for Phase 0 Health Check, Required for `/api/v1/health/db`)

1. Create an empty database in MySQL:
   ```sql
   CREATE DATABASE freshbite CHARACTER SET utf8mb4;
   ```
2. Load the schema and initial seed:
   ```bash
   mysql -u YOUR_USER -p freshbite < database/schema.sql
   mysql -u YOUR_USER -p freshbite < database/seed.sql
   ```
   *(On Windows PowerShell, you can run `Get-Content database/schema.sql | mysql -u YOUR_USER -p freshbite`.)*

### 5. Run the Application

```bash
python run.py
```

Available Phase 0 health endpoints:
- `GET http://127.0.0.1:5000/api/v1/health` — Returns application status (`200 OK`)
- `GET http://127.0.0.1:5000/api/v1/health/db` — Verifies MySQL connectivity with `SELECT 1` (`200 OK` or `503 Service Unavailable`)

Available Phase 1 UI routes (full list in `docs/PHASE1_PAGES.md`):
- Customer site: `/`, `/restaurants`, `/restaurants/1`, `/food/101`, `/cart`, `/checkout`, `/orders/5001/track`, `/profile`, `/ai`, `/login`, `/register`, `/forgot-password`
- Restaurant Owner Dashboard: `/restaurant`
- Delivery Partner Dashboard: `/delivery`
- Admin Dashboard: `/admin`

### 6. Run Tests

The pytest suite verifies the app factory, configuration rules, health endpoints, and all 33 Phase 1 page routes without requiring a running MySQL server:

```bash
pytest
```
