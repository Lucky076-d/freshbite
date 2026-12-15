# FreshBite Phase 1 Pages & Components

All Phase 1 routes are served by `backend/routes/pages.py` (`pages_bp`) using Jinja templates in `frontend/templates/` and client-side sample data in `frontend/static/js/data/`. No backend ordering, database queries, real auth, payments, live GPS, or ML algorithms are connected.

## Customer Routes (`frontend/templates/customer/`)

| Route | Template | Key Interactions |
|---|---|---|
| `/` | `home.html` | Location selector modal (Haldwani default), search, cuisines, featured restaurants, popular dishes, demo offers, manual mood preview, personalized preview, reviews |
| `/login` | `login.html` | Client-side validation, password visibility toggle (demo only; no password storage) |
| `/register` | `register.html` | Name, email, 10-digit phone, password match validation, visibility toggles (demo only) |
| `/forgot-password` | `forgot_password.html` | Email validation UI (demo only; no email sent) |
| `/restaurants` | `restaurants.html` | Search, cuisine/rating/price/diet/availability filters, sorting, empty state |
| `/restaurants/<id>` | `restaurant_detail.html` | Kitchen banner, category filter chips, menu search, add-to-cart, reviews |
| `/food/<id>` | `food_detail.html` | Ingredients, diet & allergen labels, spice tag, toppings/options, quantity, add-to-cart |
| `/cart` | `cart.html` | Quantity `+/-`, remove item, single-restaurant guard modal, `FRESH10` & `WELCOME50` coupon evaluation, `5%` demo tax, `Rs 30` delivery fee |
| `/checkout` | `checkout.html` | Saved Haldwani addresses, add-address form (6-digit PIN check), COD / demo online payment, place demo order |
| `/orders/<id>/track` | `order_track.html` | Order summary, status timeline, demo advance button, map placeholder (*"Demo tracking, not live GPS"*) |
| `/profile` | `profile.html` | Personal info edit, saved addresses, order history, favourites, coupons, demo reviews |
| `/ai` | `ai_previews.html` | 7 AI UI previews labelled *"Demo, not real AI"* (manual mood selection, personalized picks, chatbot, budget planner, nutrition analyzer, deal finder, voice search preview) |

## Restaurant Owner Dashboard (`frontend/templates/restaurant/`)

| Route | Template | Purpose |
|---|---|---|
| `/restaurant` | `overview.html` | KPI cards, Chart.js weekly orders & revenue charts, recent orders |
| `/restaurant/orders` | `orders.html` | Incoming accept/reject & valid status progression (`accepted` → `preparing` → `ready`) |
| `/restaurant/menu` | `menu.html` | Add/edit/delete dishes, categories, price & availability toggles |
| `/restaurant/inventory` | `inventory.html` | Ingredient stock table, low-stock alerts, quick restock |
| `/restaurant/reviews` | `reviews.html` | Customer reviews and demo reply UI |
| `/restaurant/profile` | `settings.html` | Kitchen profile, Haldwani locality, hours, open/closed toggle |

## Delivery Partner Dashboard (`frontend/templates/delivery/`)

| Route | Template | Purpose |
|---|---|---|
| `/delivery` | `overview.html` | Online/offline toggle, active deliveries, status buttons, map placeholder (*"Navigation not connected"*) |
| `/delivery/requests` | `requests.html` | Accept/reject delivery offers (full customer address revealed only after accepting) |
| `/delivery/history` | `history.html` | Completed delivery history table |
| `/delivery/earnings` | `earnings.html` | Earnings KPIs and Chart.js weekly chart |
| `/delivery/feedback` | `feedback.html` | Partner ratings and customer feedback |

## Admin Dashboard (`frontend/templates/admin/`)

| Route | Template | Purpose |
|---|---|---|
| `/admin` | `overview.html` | Platform KPIs, weekly revenue & Haldwani demand charts, popular dishes |
| `/admin/orders` | `orders.html` | Orders filter and demo status override |
| `/admin/users` | `users.html` | Customer search and active/suspended toggle |
| `/admin/restaurants` | `restaurants.html` | Restaurant approval/suspension and commission display |
| `/admin/partners` | `partners.html` | Delivery partner approval/suspension |
| `/admin/payments` | `payments.html` | Payment & 15% sample commission overview |
| `/admin/coupons` | `coupons.html` | Coupon management and add-coupon form |
| `/admin/complaints` | `complaints.html` | Complaint resolution toggles |
| `/admin/analytics` | `analytics.html` | Revenue, peak hours, Haldwani high-demand areas Chart.js graphs, popular dishes |
| `/admin/settings` | `settings.html` | Demo report triggers and configured Haldwani delivery areas |
