# FreshBite: Phase 0 Architecture

Initial city: Haldwani, Nainital, Uttarakhand, India. City data lives in the database, not in code.

## 1. Project architecture
A **modular monolith**: one Flask app with clear internal layers. It is simpler to build and debug than microservices.

- **Presentation:** Jinja templates, CSS, JavaScript.
- **Routes (blueprints):** read the request, check permission, call a service. No business logic.
- **Services:** business rules (pricing, order status, assignment).
- **Models (SQLAlchemy):** mirror `database/schema.sql`, which is the source of truth.
- **AI and optimization packages:** independent; they take plain data and return plain data, without importing routes.

## 2. System architecture diagram
```mermaid
flowchart TD
    U[Customer / Restaurant / Delivery / Admin] --> F[Frontend: templates + JS]
    F --> R[Flask routes]
    R --> A[Auth and role checks]
    A --> S[Services]
    S --> M[Models]
    M --> DB[(MySQL)]
    S -. Phase 5 .-> AI[ai_modules]
    S -. Phase 6 .-> OPT[delivery_optimization]
    OPT -.-> OSM[OSMnx / OpenStreetMap data]
    F -. Phase 6 .-> MAP[Leaflet map]
```

## 3. Folder structure
```text
freshbite/
├── run.py
├── requirements.txt
├── requirements-future.txt
├── .env.example
├── .gitignore
├── README.md
├── config/              settings.py
├── backend/
│   ├── __init__.py      create_app()
│   ├── extensions.py
│   ├── routes/          one blueprint per resource
│   ├── models/
│   ├── services/
│   ├── auth/            login and role decorators
│   └── utils/           validation, errors, responses
├── frontend/
│   ├── templates/       customer/ restaurant/ delivery/ admin/ shared/
│   └── static/          css/ js/ images/
├── ai_modules/          one sub-package per feature, added in Phase 5
├── delivery_optimization/
├── database/            schema.sql, seed.sql
├── docs/
└── tests/
```

## 4. Database design
Full SQL is in `database/schema.sql` (34 tables; names are lowercase).

**Choices worth knowing**
- One `users` table holds login and role. Customers and delivery partners have profile tables; a restaurant owner can own several restaurants; admins need only the role.
- Orders copy the address, coordinates, item names and prices, so later edits don't change history.
- One cart per customer, from one restaurant.
- Addresses and food items are soft-deleted.
- Rules the service layer must enforce: valid status changes, one default address, ownership checks, review only after delivery, and cart items, options, coupons and ingredients belonging to the right restaurant.

**Order lifecycle:** placed → accepted → preparing → ready → picked_up → delivered. `placed` can also become rejected; `placed` or `accepted` can become cancelled.

### ER diagram
```mermaid
erDiagram
    cities ||--o{ delivery_areas : has
    cities ||--o{ addresses : contains
    cities ||--o{ restaurants : contains
    cities ||--o{ delivery_partners : contains
    cities ||--o{ orders : receives
    delivery_areas |o--o{ addresses : covers
    delivery_areas |o--o{ restaurants : covers
    users ||--o| customers : is
    users ||--o| delivery_partners : is
    users ||--o{ restaurants : owns
    users ||--o{ complaints : raises
    users ||--o{ payments : pays
    users |o--o{ order_status_history : changes
    customers ||--o{ addresses : saves
    customers ||--o| carts : has
    customers ||--o{ orders : places
    customers ||--o{ favourites : marks
    customers ||--o{ customer_allergens : declares
    allergens ||--o{ customer_allergens : listed_in
    allergens ||--o{ food_item_allergens : listed_in
    restaurants ||--o{ restaurant_hours : opens
    restaurants ||--o{ categories : has
    restaurants ||--o{ food_items : sells
    restaurants ||--o{ inventory : stocks
    restaurants ||--o{ carts : used_by
    restaurants ||--o{ orders : receives
    restaurants |o--o{ coupons : offers
    restaurants |o--o{ favourites : favoured
    categories ||--o{ food_items : groups
    food_items ||--o{ food_options : customizes
    food_items ||--o{ food_item_tags : tagged
    tags ||--o{ food_item_tags : used_in
    food_items ||--o{ food_item_allergens : contains
    food_items ||--o{ food_item_ingredients : made_of
    inventory ||--o{ food_item_ingredients : used_in
    food_items |o--o{ favourites : favoured
    food_items ||--o{ cart_items : added
    food_items ||--o{ order_items : ordered
    carts ||--o{ cart_items : holds
    cart_items ||--o{ cart_item_options : chooses
    food_options ||--o{ cart_item_options : chosen
    addresses ||--o{ orders : used_for
    coupons |o--o{ orders : applied
    orders ||--|{ order_items : contains
    order_items ||--o{ order_item_options : with
    orders ||--o{ order_status_history : tracks
    orders ||--o{ payments : paid_by
    orders ||--o| deliveries : fulfilled_by
    orders ||--o| reviews : reviewed
    orders |o--o{ complaints : about
    delivery_partners |o--o{ deliveries : carries
    deliveries ||--o{ delivery_requests : offered_as
    delivery_partners ||--o{ delivery_requests : receives
    delivery_partners ||--o{ delivery_routes : drives
    delivery_routes ||--|{ route_stops : includes
    deliveries ||--o{ route_stops : visited_at
```

## 5. Location design
- `cities` holds name, district, state, country and map centre. `delivery_areas` holds PIN code, centre, radius, fee and active flag.
- A new city is new rows, with no code change. `DEFAULT_CITY_SLUG=haldwani` only picks the starting city.
- Restaurants, addresses, partners and orders all carry `city_id`.
- Coordinates are `DECIMAL(9,6)`. Customer coordinates are optional until Phase 6 adds a map picker.
- Until Phase 6, check serviceability by PIN code. With coordinates, a straight-line (Haversine) distance can be used, which is not road distance.
- Phase 6 uses `delivery_routes` and `route_stops`. A road graph should be cached as a file, not stored in MySQL.
- Seed coordinates, PIN code, radius and fee are sample values to verify.

**Algorithm roles**
- **A\*:** shortest path between two points on the road graph.
- **Hungarian:** one order to one partner (cost = distance or time).
- **VRP (OR-Tools):** ordering many pickups and drop-offs, with pickup before drop-off and capacity limits.

## 6. Backend API plan
All under `/api/v1`, JSON. Success: `{"success": true, "data": ...}`. Failure: `{"success": false, "error": {"code", "message"}}`.

| Area | Endpoints | Access |
|---|---|---|
| Auth | POST /auth/register, /auth/login, /auth/logout; GET /auth/me | Public / signed in |
| Customers | GET, PATCH /customers/me; /customers/me/favourites, /allergens | Customer |
| Addresses | GET, POST /addresses; PATCH, DELETE /addresses/{id} | Customer |
| Restaurants | GET /restaurants, /restaurants/{id}; POST, PATCH; /{id}/hours, /inventory, /analytics | Read public; write owner |
| Categories | /restaurants/{id}/categories | Owner |
| Food items | GET /food-items; POST, PATCH, DELETE /food-items/{id} | Read public; write owner |
| Cart | GET /cart; POST /cart/items; PATCH, DELETE /cart/items/{id} | Customer |
| Orders | POST, GET /orders; GET /orders/{id}; PATCH /orders/{id}/status | By role and ownership |
| Payments | POST /orders/{id}/payments; GET /payments/{id} | Customer, admin |
| Deliveries | /deliveries, /delivery-requests/{id}, PATCH /partners/me/availability, /location | Partner |
| Reviews | POST /orders/{id}/review; GET /restaurants/{id}/reviews | Customer / public |
| Coupons | GET /coupons; POST /coupons/validate; admin CRUD | Mixed |
| Complaints | POST, GET /complaints | Signed in |
| Admin | /admin/dashboard, /users, /restaurants, /partners, /orders, /reports, /cities, /delivery-areas | Admin |

**Future APIs (documented only)**

| Endpoint | Responsibility | Phase |
|---|---|---|
| /locations/geocode | Address to coordinates | 6 |
| /locations/restaurants-nearby | Discovery by location | 6 |
| /locations/validate-area | Is the address serviceable? | 6 |
| /maps/route | Path, distance, estimated time | 6 |
| /ai/recommendations, /ai/budget-plan, /ai/chat | AI features | 5 |
| /optimization/assign, /optimization/routes | Assignment and VRP | 6 |

**Cross-cutting:** validate every input on the server; central error handlers; CSRF protection for cookie sessions; config from environment variables.

## 7. Roles and permissions
| Action | Customer | Owner | Partner | Admin |
|---|---|---|---|---|
| Browse menus | Yes | Yes | Yes | Yes |
| Cart, place order, review | Yes | No | No | No |
| Manage menu and inventory | No | Own | No | Approve / suspend |
| Change order status | Cancel own | Accept to ready | Picked up, delivered | Any, with note |
| View orders | Own | Own restaurant | Assigned | All |
| Coupons, commission, cities | No | No | No | Yes |

- Public registration never creates an admin; use a one-off CLI command (Phase 2).
- New restaurants and partners start as `pending`.
- Passwords are stored only as hashes (Werkzeug).
- A partner sees a customer's full address only after accepting the delivery.

## 8. Dependencies and tools
- **Phase 0–2:** Flask, Flask-SQLAlchemy, Flask-Login, Flask-WTF, PyMySQL, cryptography, python-dotenv, pytest.
- **Later:** pandas, numpy, scikit-learn, scipy (Hungarian), ortools, osmnx, networkx. Frontend: Chart.js, Leaflet.
- **Tools:** Python 3.11+ (suggested), MySQL 8.0.16+ (needed for CHECK constraints), Git, Antigravity.

**Environment variables:** `SECRET_KEY`, `FLASK_DEBUG`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DEFAULT_CITY_SLUG`. Real values go only in `.env`, which Git ignores.

## Design system (used from Phase 1)
| Token | Value |
|---|---|
| primary | #F97316 |
| charcoal | #1F2937 |
| cream (page background) | #FFF7ED |
| success | #16A34A |
| white (cards) | #FFFFFF |
| border | #E5E7EB |
| text | #374151 |
| muted | #6B7280 |

- **Font:** Poppins for headings, Inter for body.
- **Spacing:** 4, 8, 12, 16, 24, 32, 48 px. **Radius:** 8 px controls, 12 px cards.
- **Breakpoints:** mobile below 768 px, tablet 768–1023 px, desktop 1024 px and up.
- **Components:** navbar, sidebar, buttons, form fields, restaurant card, food card, status badge, table, modal, toast, empty state.
- **Contrast:** white text on the orange or green is hard to read at small sizes. Use charcoal text on orange buttons; use white on green only for large bold text.
- Use licensed food images, one icon set and no emoji clutter.

## 9. Roadmap
| Phase | Scope |
|---|---|
| 0 | Architecture, schema, scaffold, configuration, docs |
| 1 | Four responsive frontends |
| 2 | MySQL connection, models, auth, roles, APIs |
| 3 | Listing, search, cart, checkout (COD/mock payment first), orders |
| 4 | Restaurant, delivery and admin workflows |
| 5 | AI features |
| 6 | Maps, road network, A*, assignment, VRP |
| 7 | Testing, integration, deployment preparation |

Group ordering and voice ordering come in Phase 5. Group ordering will need new tables, but no redesign of existing ones.

## 10. Risks and solutions
| Risk | Solution |
|---|---|
| Scope is large | Finish core ordering first; treat each AI feature as optional |
| Little data for AI | Start rule-based using tags, budget and history; label sample data |
| Incomplete map data or addresses in Haldwani | Keep landmarks; let users adjust the pin; test real routes |
| No live traffic | Call times estimates |
| Public geocoding services have usage limits | Cache results and follow the provider's policy |
| Wrong allergen or nutrition data | Show the source; say "not provided" rather than "safe" |
| Two partners accept one order | Use a database transaction with row locking |
| Payment security | Never store card or UPI secrets; use a gateway in test mode |
| Schema and models drift | `schema.sql` leads; add migration scripts after data exists |

## Testing strategy
- **Phase 0:** app starts, health endpoint answers, schema and seed load into an empty database.
- **Later:** pytest for services and APIs, separate test database, role-access tests, AI output checks, route checks against known cases, manual responsive testing.

## 12. How to use this with Antigravity
1. Create an empty folder named `freshbite`.
2. Inside it, put this file at `docs/FreshBite_Phase0_Architecture.md`, and `schema.sql` and `seed.sql` in `database/`.
3. In MySQL, create an empty database: `CREATE DATABASE freshbite CHARACTER SET utf8mb4;`
4. In Antigravity, open the `freshbite` folder and start a new agent conversation.
5. Choose **Planning mode** if your version offers it (menus differ between versions).
6. Open `ANTIGRAVITY_PHASE0_PROMPT.md`, copy everything, paste and send.
7. Read the plan before approving. Reject anything that goes beyond Phase 0.
8. When it finishes, copy `.env.example` to `.env` and enter your MySQL details yourself. Don't paste passwords into the chat.
9. Run through the checklist below.

## 13. Phase 0 completion checklist
- [ ] Folder structure exists
- [ ] Dependencies install in a virtual environment
- [ ] `python run.py` starts without errors
- [ ] `/api/v1/health` returns success
- [ ] `/api/v1/health/db` confirms the MySQL connection
- [ ] `schema.sql` creates 34 tables; `seed.sql` adds Haldwani
- [ ] `.env` is ignored by Git; `.env.example` has no real secrets
- [ ] README explains setup
- [ ] `pytest` passes
- [ ] No pages, ordering, AI or map features were built
