# FreshBite Roadmap

FreshBite is delivered incrementally in 8 phases so core ordering and delivery stability are verified before AI and route optimization features are layered on.

## Phase Overview

| Phase | Scope |
|---|---|
| **0** | Architecture, MySQL schema (34 tables), Flask project scaffold, configuration, health checks, documentation |
| **1** | Four responsive frontends (Customer, Restaurant Owner, Delivery Partner, Admin) |
| **2** | MySQL connection, SQLAlchemy models matching `schema.sql`, authentication, role decorators, core APIs |
| **3** | Restaurant listing, search, cart management, checkout (COD / mock payment first), order tracking |
| **4** | Restaurant owner, delivery partner, and admin operational workflows |
| **5** | AI features (explicit mood recommendation, personalized recommendations, chatbot, budget planner, nutrition, deals, voice ordering, food waste, leftover recipes, allergen alerts, group ordering & bill splitting, waiting-time prediction) |
| **6** | OpenStreetMap / Leaflet maps, cached road network graphs (OSMnx / NetworkX), A* shortest path, Hungarian assignment, OR-Tools VRP |
| **7** | End-to-end testing, integration hardening, deployment preparation |

## Key Notes
- Group ordering and voice ordering arrive in Phase 5; group ordering will add new tables without redesigning existing ones.
- City and delivery-area data always lives in the database (`cities` and `delivery_areas`), never hard-coded in application logic.
- All predicted wait/delivery times are estimates; no live traffic or false safety guarantees are claimed.
