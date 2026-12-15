# TASK: Put the existing FreshBite website (Phase 0 + Phase 1) on a public HTTPS URL

Act as a Flask deployment engineer. Work inside this existing FreshBite project. **Do deployment only. Do not start Phase 2 to 7.** The site must work when my computer is off, so a local tunnel is not enough.

## 0. Rules
- Do not rebuild, redesign or delete working code. Make only the changes deployment needs.
- Keep the pages, navigation, images, components, interactions, responsive layout, Haldwani default and these colours: #F97316, #1F2937, #FFF7ED, #16A34A, #FFFFFF, #E5E7EB, #374151, #6B7280.
- Do not buy anything, add a payment card or choose a paid plan without my approval.
- Never ask me to paste passwords or tokens into chat, and never commit `.env` or secrets.

## 1. Inspect first, then wait
Inspect the whole project: Flask structure, `run.py`, config, dependencies, templates, static assets, routes and tests. Run it locally and run `pytest`. Tell me:
- whether any page needs MySQL or a local service (Phase 1 should use sample data only),
- anything broken or missing from Phase 1,
- your deployment plan and the files you will change.

Wait for my approval. If Phase 1 is incomplete, say so instead of building the missing parts.

## 2. Backup
Initialise Git if needed, check `.gitignore` covers `.env`, virtual environments and caches, and commit the current state before any change. Scan files and Git history for secrets before pushing.

## 3. Hosting
- Preferred: **Render free web service** deployed from a GitHub repository, because this is a Flask app with Jinja templates (static-only hosting would mean restructuring it).
- First check Render's current free limits and terms and tell me them, including sleep after inactivity. If it no longer suits, compare one or two alternatives (for example PythonAnywhere) and let me choose.
- No database is needed now. Do not create one.

## 4. Production setup
- Add `gunicorn` to requirements and pin the Python version the project was tested with.
- Start command using the app factory, for example `gunicorn "backend:create_app()"`; adjust to the real code.
- Add `render.yaml` if useful. Health check path: `/api/v1/health`.
- Environment variables set in the host dashboard: a strong random `SECRET_KEY`, debug off, production config, `DEFAULT_CITY_SLUG=haldwani`.
- The app must start with no database settings. `/api/v1/health/db` may report unavailable, without exposing details.
- No debug mode or debugger in production; secure cookies; handle the host's HTTPS proxy correctly. CORS is not needed for same-origin pages.
- Remove `localhost` URLs and absolute computer paths from the site. Fix file-name letter case, because the server is Linux.
- Every page route must open directly and after refresh; unknown routes show a friendly 404.
- Keep demo login, payment and tracking clearly labelled, so visitors do not think real data is processed. Do not send form passwords anywhere or store them.

## 5. Publish
Guide me step by step for anything only I can do: creating the GitHub and Render accounts, authorising the repository and entering secrets. Then push and deploy. Read the build and runtime logs and fix errors.

## 6. Test the public URL
- Open every page directly and by navigation, then refresh it.
- Check images, CSS, JavaScript, fonts, charts and icons over HTTPS.
- Test search, filters, cart totals, coupons, forms, dashboard actions and reset demo.
- Check desktop, tablet and 375 px mobile layouts and the browser console.
- Re-run local tests.

Do not report a check as passed unless you did it. If you cannot open a browser, give me the checks to do myself.

## 7. Final report, then STOP
1. Public URL (only one you have confirmed opens)
2. Hosting platform and plan, with limits and any possible costs
3. Deployment steps and files changed
4. Environment variable names and purpose (no values)
5. Test results, including anything not tested
6. Features that are demo or sample data only
7. Exact steps to update the live site later, and how to roll back

Commit the final state, then wait for my confirmation.
