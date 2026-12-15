# PHASE 1: FreshBite frontend UI

Act as a senior UI/UX designer and frontend developer. Build **Phase 1 only** of FreshBite, a smart food ordering and delivery system.

## 0. Before writing code
1. Inspect the workspace. Read `docs/`, `database/schema.sql`, `config/`, `backend/` and `frontend/`.
2. Confirm Phase 0 works: the app starts, `/api/v1/health` succeeds and `pytest` passes. A missing MySQL connection does not block Phase 1. If the scaffold is missing or broken, report it and stop.
3. Show me your plan and file list, then wait for approval.
4. Keep the architecture. Do not overwrite working files or change the schema without asking.

## 1. Technology
- Flask Jinja templates in `frontend/templates`, assets in `frontend/static`. No separate frontend project.
- HTML5, custom CSS with CSS variables (no Bootstrap, so its default colours don't leak in), plain JavaScript.
- Bootstrap Icons and Chart.js from a CDN with pinned versions. No other new libraries.
- Page routes go in `backend/routes/pages.py` as a blueprint that only renders templates. These are not APIs.

## 2. Design system (use exactly)
| Token | Value | Use |
|---|---|---|
| primary | #F97316 | primary buttons, highlights |
| charcoal | #1F2937 | headings, sidebar, footer |
| cream | #FFF7ED | page and selected backgrounds |
| success | #16A34A | success states |
| white | #FFFFFF | cards |
| border | #E5E7EB | borders |
| text | #374151 | body text |
| muted | #6B7280 | secondary text |

- No other theme colours. Shadows may use charcoal with transparency. Show errors with an icon, text and border, not a new red.
- Use charcoal text on orange buttons for readability.
- Poppins headings, Inter body. Spacing 4/8/12/16/24/32/48 px. Radius 8 px controls, 12 px cards.
- Modern, clean, premium. Subtle shadows, smooth hover transitions, visible keyboard focus, no emoji clutter.
- Mobile below 768 px, tablet 768–1023 px, desktop 1024 px and up.
- Images: only free-licence photos saved locally and listed in `docs/IMAGE_CREDITS.md`. If you cannot get one, make a neat local placeholder in the palette. No hotlinks or broken images.

## 3. Sample data and location
- Keep all sample data in `frontend/static/js/data/`, never scattered in templates.
- One config file holds the cities and default city (Haldwani, Nainital, Uttarakhand, India). UI text reads from it, so more cities can be added.
- Sample localities: Nainital Road, Kaladhungi Road, Rampur Road, Bareilly Road, Mukhani, Tikonia, Kusumkhera, Heera Nagar.
- Restaurant, person and business names must be fictional. Label addresses and analytics "Sample data".
- Match schema field names. Order statuses: placed, accepted, rejected, preparing, ready, picked_up, delivered, cancelled. Diet types: veg, non_veg, vegan, egg. Spice level is a "taste" tag.

## 4. Reusable components
Jinja includes/macros plus shared CSS and JS for: navbar, footer, sidebar, restaurant card, food card, buttons, form inputs, search bar, filters, modal, notification panel, dashboard card, table, chart, address card, status timeline, toast, empty state, loading state. Do not duplicate markup or put many pages in one file.

## 5. Customer pages
| Route | Must include |
|---|---|
| `/` | navbar with logo, location selector (Haldwani default), search, login/register; hero with food image; popular cuisines; featured restaurants; popular food; offers; mood preview; personalized preview; how it works; reviews; footer with contact and links |
| `/login`, `/register`, `/forgot-password` | validation, password visibility toggle |
| `/restaurants` | cards with image, name, rating, cuisine, locality, delivery time, price level; search; filters for cuisine, rating, price, veg/non-veg, availability; sort by popularity, rating, delivery time; empty state |
| `/restaurants/<id>` | cover, information, rating and reviews, cuisine, delivery time, categories, menu search, food cards, add to cart |
| `/food/<id>` | large image, description, price, ingredients, dietary and allergen info, spice level, quantity, customization and toppings, availability, add to cart |
| `/cart` | items, quantity +/-, remove, subtotal, delivery charge, tax, discount, total, coupon, instructions, continue shopping, checkout |
| `/checkout` | saved addresses, add-address form (house/building, street, locality, landmark, PIN, city default Haldwani), summary, delivery instructions, Cash on Delivery or demo online payment, place order |
| `/orders/<id>/track` | summary, status timeline, preparation status, partner info, estimated time, contact UI, map placeholder, "Demo tracking, not live GPS" |
| `/profile` | personal info, edit, multiple addresses, order history, favourites, coupons, reviews and feedback |
| `/ai` | previews: manual mood selection, recommendations, chatbot, budget meal planner, nutrition analyzer, deal finder, voice search |

AI previews use prepared sample results, labelled "Demo, not real AI". The voice preview does not record audio.

## 6. Dashboards
**Restaurant (`/restaurant/...`):** sidebar; cards for total orders, revenue, pending orders, popular dishes; sales and revenue charts; incoming and recent orders; accept/reject; preparation status; add/edit/delete food with forms; categories; price and availability; inventory and low-stock alerts; reviews; profile and settings.

**Delivery (`/delivery/...`):** mobile-friendly navigation; online/offline toggle; today's deliveries; requests with accept/reject; pickup details; customer details (full address only after accepting); status buttons; history; earnings; ratings and feedback; map/route placeholder labelled "Navigation not connected".

**Admin (`/admin/...`):** cards for users, restaurants, partners, orders, revenue; revenue chart; management of orders, customers, restaurants and partners; payments; coupons and offers; complaints; commission; popular dishes; peak hours; high-demand Haldwani areas chart (sample data); reports and settings.

Each sidebar item must open a real page or section.

## 7. Working interactions
- Navigation, mobile menu, sidebar, modals, notification panel.
- Search, filters and sorting on sample data.
- Cart: add, change quantity, remove. One restaurant per cart; confirm in a modal before replacing it.
- Totals: tax = 5% (demo rate) of (subtotal − discount); total = subtotal − discount + tax + delivery charge (Rs 30 sample). Round to 2 decimals.
- Demo coupons: `FRESH10` (10% off, max Rs 80, minimum Rs 299) and `WELCOME50` (Rs 50 off, minimum Rs 199). Recheck when the cart changes.
- Address selection and saving; form validation; password toggle.
- Online/offline; accept/reject; valid status changes only.
- Temporary state in `localStorage` with a `freshbite_` prefix, handling missing or bad data, plus a "Reset demo" button.
- Never claim a real login, payment, order or email happened. Say it is a demo. Do not store passwords.
- Every link and button must do something meaningful.

## 8. Do NOT build
Backend APIs, database connection for pages, real authentication, payment gateway, real orders, live tracking, GPS, maps, geocoding, A*, VRP, Hungarian algorithm, AI/ML or a real chatbot.

## 9. Build in stages
After each stage, run the app, tell me what to check, and wait for my OK.
1. Design tokens, base layouts, shared components, sample data, homepage
2. Remaining customer pages
3. Restaurant dashboard
4. Delivery dashboard
5. Admin dashboard
6. Full testing and fixes

## 10. Expected file changes
- `backend/routes/pages.py` (new), blueprint registered in `backend/__init__.py`
- `frontend/templates/{shared,customer,restaurant,delivery,admin}/`
- `frontend/static/css/`, `js/`, `js/data/`, `images/`
- `tests/test_pages.py`, `docs/PHASE1_PAGES.md`, `docs/IMAGE_CREDITS.md`, README update

## 11. Testing checklist
- Every page route returns 200 (pytest); existing tests still pass.
- No broken links or images, browser console errors or Flask terminal errors.
- Forms reject empty and invalid input, including a PIN that isn't 6 digits.
- Search, filters, sorting and empty state work.
- Cart check: subtotal 400 with FRESH10 = discount 40, tax 18, delivery 30, total 408.
- Cart check: subtotal 200 with WELCOME50 = discount 50, tax 7.50, delivery 30, total 187.50.
- Dashboard actions and charts work.
- No sideways page scrolling at 375, 768 and 1366 px widths.
- Only the eight palette colours are used in the theme.

## 12. Completion report
Give a list of pages built (with screenshots if you can), files changed, commands run, test results and known problems. Do not mark anything as tested unless you tested it. Finish README run steps. Stop after Phase 1.
