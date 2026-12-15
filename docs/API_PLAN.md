# FreshBite API Plan

All endpoints live under `/api/v1` and return JSON.

## Response Envelope

**Success:**
```json
{
  "success": true,
  "data": {}
}
```

**Failure:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description"
  }
}
```

---

## Phase 0 Endpoints (Implemented)

| Method & Path | Description | Access |
|---|---|---|
| `GET /api/v1/health` | Application liveness check | Public |
| `GET /api/v1/health/db` | MySQL connectivity check (`SELECT 1`; returns `503` on failure) | Public |

---

## Core Resource Endpoints (Phases 2–4)

| Area | Endpoints | Access |
|---|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`; `GET /auth/me` | Public / Signed in |
| Customers | `GET`, `PATCH /customers/me`; `/customers/me/favourites`, `/allergens` | Customer |
| Addresses | `GET`, `POST /addresses`; `PATCH`, `DELETE /addresses/{id}` | Customer |
| Restaurants | `GET /restaurants`, `/restaurants/{id}`; `POST`, `PATCH`; `/{id}/hours`, `/inventory`, `/analytics` | Read public; write owner |
| Categories | `/restaurants/{id}/categories` | Owner |
| Food items | `GET /food-items`; `POST`, `PATCH`, `DELETE /food-items/{id}` | Read public; write owner |
| Cart | `GET /cart`; `POST /cart/items`; `PATCH`, `DELETE /cart/items/{id}` | Customer |
| Orders | `POST`, `GET /orders`; `GET /orders/{id}`; `PATCH /orders/{id}/status` | By role and ownership |
| Payments | `POST /orders/{id}/payments`; `GET /payments/{id}` | Customer, Admin |
| Deliveries | `/deliveries`, `/delivery-requests/{id}`, `PATCH /partners/me/availability`, `/location` | Delivery partner |
| Reviews | `POST /orders/{id}/review`; `GET /restaurants/{id}/reviews` | Customer / Public |
| Coupons | `GET /coupons`; `POST /coupons/validate`; admin CRUD | Mixed |
| Complaints | `POST`, `GET /complaints` | Signed in |
| Admin | `/admin/dashboard`, `/users`, `/restaurants`, `/partners`, `/orders`, `/reports`, `/cities`, `/delivery-areas` | Admin |

---

## Future Endpoints (Phases 5–6)

| Endpoint | Responsibility | Phase |
|---|---|---|
| `/locations/geocode` | Address to coordinates | 6 |
| `/locations/restaurants-nearby` | Discovery by location | 6 |
| `/locations/validate-area` | Serviceability validation | 6 |
| `/maps/route` | Path, distance, estimated time | 6 |
| `/ai/recommendations`, `/ai/budget-plan`, `/ai/chat` | AI features | 5 |
| `/optimization/assign`, `/optimization/routes` | Assignment and VRP | 6 |

---

## Cross-Cutting Requirements
- Validate all inputs on the server.
- Central JSON error handlers across all routes.
- CSRF protection for cookie-authenticated sessions.
- Configuration loaded strictly from environment variables.
- Public registration never creates an `admin` account.
- Delivery partners see a customer's full address only after accepting the delivery.
