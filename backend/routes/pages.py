"""Frontend template-rendering routes for FreshBite (Phase 1).

These routes render Jinja templates using client-side sample data and
localStorage demonstration state. They are NOT backend APIs.
"""

from flask import Blueprint, render_template

pages_bp = Blueprint("pages", __name__)

RESTAURANT_NAV = [
    {"key": "overview", "label": "Overview & Charts", "href": "/restaurant", "icon": "bi-speedometer2"},
    {"key": "orders", "label": "Incoming Orders", "href": "/restaurant/orders", "icon": "bi-receipt"},
    {"key": "menu", "label": "Menu & Categories", "href": "/restaurant/menu", "icon": "bi-card-list"},
    {"key": "inventory", "label": "Inventory & Alerts", "href": "/restaurant/inventory", "icon": "bi-box-seam"},
    {"key": "reviews", "label": "Customer Reviews", "href": "/restaurant/reviews", "icon": "bi-star"},
    {"key": "settings", "label": "Profile & Settings", "href": "/restaurant/profile", "icon": "bi-gear"},
]

DELIVERY_NAV = [
    {"key": "overview", "label": "Today & Route", "href": "/delivery", "icon": "bi-bicycle"},
    {"key": "requests", "label": "Delivery Requests", "href": "/delivery/requests", "icon": "bi-bell"},
    {"key": "history", "label": "Delivery History", "href": "/delivery/history", "icon": "bi-clock-history"},
    {"key": "earnings", "label": "Earnings Overview", "href": "/delivery/earnings", "icon": "bi-wallet2"},
    {"key": "feedback", "label": "Ratings & Feedback", "href": "/delivery/feedback", "icon": "bi-star"},
]

ADMIN_NAV = [
    {"key": "overview", "label": "Overview", "href": "/admin", "icon": "bi-speedometer2"},
    {"key": "orders", "label": "Orders", "href": "/admin/orders", "icon": "bi-receipt"},
    {"key": "users", "label": "Customers", "href": "/admin/users", "icon": "bi-people"},
    {"key": "restaurants", "label": "Restaurants", "href": "/admin/restaurants", "icon": "bi-shop"},
    {"key": "partners", "label": "Delivery Partners", "href": "/admin/partners", "icon": "bi-bicycle"},
    {"key": "payments", "label": "Payments & Commission", "href": "/admin/payments", "icon": "bi-currency-rupee"},
    {"key": "coupons", "label": "Coupons & Offers", "href": "/admin/coupons", "icon": "bi-tag"},
    {"key": "complaints", "label": "Complaints", "href": "/admin/complaints", "icon": "bi-chat-square-text"},
    {"key": "analytics", "label": "Analytics & Areas", "href": "/admin/analytics", "icon": "bi-bar-chart-line"},
    {"key": "settings", "label": "Reports & Settings", "href": "/admin/settings", "icon": "bi-gear"},
]


@pages_bp.get("/")
def home():
    """Render the customer homepage."""
    return render_template(
        "customer/home.html",
        page_title="FreshBite — Smart Food Delivery in Haldwani",
        active_nav="home",
    )


@pages_bp.get("/login")
def login_page():
    """Render the customer login UI (Phase 1 demo)."""
    return render_template(
        "customer/login.html",
        page_title="Log in — FreshBite",
    )


@pages_bp.get("/register")
def register_page():
    """Render the customer registration UI (Phase 1 demo)."""
    return render_template(
        "customer/register.html",
        page_title="Create Account — FreshBite",
    )


@pages_bp.get("/forgot-password")
def forgot_password_page():
    """Render the forgot password UI (Phase 1 demo)."""
    return render_template(
        "customer/forgot_password.html",
        page_title="Reset Password — FreshBite",
    )


@pages_bp.get("/restaurants")
def restaurants_page():
    """Render the restaurant listing, search, and filter page."""
    return render_template(
        "customer/restaurants.html",
        page_title="Restaurants in Haldwani — FreshBite",
        active_nav="restaurants",
    )


@pages_bp.get("/restaurants/<int:restaurant_id>")
def restaurant_detail_page(restaurant_id: int):
    """Render a restaurant details and menu page."""
    return render_template(
        "customer/restaurant_detail.html",
        page_title="Restaurant Menu — FreshBite",
        active_nav="restaurants",
        restaurant_id=restaurant_id,
    )


@pages_bp.get("/food/<int:food_id>")
def food_detail_page(food_id: int):
    """Render a food item detail and customization page."""
    return render_template(
        "customer/food_detail.html",
        page_title="Dish Details — FreshBite",
        active_nav="restaurants",
        food_id=food_id,
    )


@pages_bp.get("/cart")
def cart_page():
    """Render the interactive shopping cart page."""
    return render_template(
        "customer/cart.html",
        page_title="Your Cart — FreshBite",
        active_nav="cart",
    )


@pages_bp.get("/checkout")
def checkout_page():
    """Render the checkout and address management page."""
    return render_template(
        "customer/checkout.html",
        page_title="Checkout — FreshBite",
        active_nav="cart",
    )


@pages_bp.get("/orders/<int:order_id>/track")
def order_track_page(order_id: int):
    """Render the demonstration order tracking page."""
    return render_template(
        "customer/order_track.html",
        page_title=f"Track Order #{order_id} — FreshBite",
        active_nav="track",
        order_id=order_id,
    )


@pages_bp.get("/profile")
def profile_page():
    """Render the customer profile, addresses, history, and favourites page."""
    return render_template(
        "customer/profile.html",
        page_title="Your Profile — FreshBite",
        active_nav="profile",
    )


@pages_bp.get("/ai")
def ai_previews_page():
    """Render the AI feature UI previews page (demo only)."""
    return render_template(
        "customer/ai_previews.html",
        page_title="AI Feature Previews (Demo) — FreshBite",
        active_nav="ai",
    )


def _render_restaurant(template: str, title: str, heading: str, active_sidebar: str):
    """Render a restaurant owner dashboard page with shared sidebar navigation."""
    return render_template(
        template,
        page_title=f"{title} — FreshBite Kitchen",
        dashboard_heading=heading,
        dashboard_subheading="Kumaon Hearth Kitchen (Sample data • Haldwani)",
        role_label="Restaurant Owner",
        nav_items=RESTAURANT_NAV,
        active_sidebar=active_sidebar,
    )


@pages_bp.get("/restaurant")
def restaurant_overview_page():
    """Render restaurant owner overview, KPIs, and sales charts."""
    return _render_restaurant("restaurant/overview.html", "Overview", "Kitchen Overview", "overview")


@pages_bp.get("/restaurant/orders")
def restaurant_orders_page():
    """Render incoming and recent restaurant orders management."""
    return _render_restaurant("restaurant/orders.html", "Orders", "Incoming & Recent Orders", "orders")


@pages_bp.get("/restaurant/menu")
def restaurant_menu_page():
    """Render restaurant menu items and category controls."""
    return _render_restaurant("restaurant/menu.html", "Menu", "Menu & Categories", "menu")


@pages_bp.get("/restaurant/inventory")
def restaurant_inventory_page():
    """Render restaurant inventory and low-stock alerts."""
    return _render_restaurant("restaurant/inventory.html", "Inventory", "Inventory & Low-Stock Alerts", "inventory")


@pages_bp.get("/restaurant/reviews")
def restaurant_reviews_page():
    """Render restaurant customer reviews."""
    return _render_restaurant("restaurant/reviews.html", "Reviews", "Customer Reviews", "reviews")


@pages_bp.get("/restaurant/profile")
def restaurant_profile_page():
    """Render restaurant profile and operational settings."""
    return _render_restaurant("restaurant/settings.html", "Profile & Settings", "Restaurant Profile & Settings", "settings")


def _render_delivery(template: str, title: str, heading: str, active_sidebar: str):
    """Render a delivery partner dashboard page with shared sidebar navigation."""
    return render_template(
        template,
        page_title=f"{title} — FreshBite Delivery",
        dashboard_heading=heading,
        dashboard_subheading="Vikram Negi • Scooter (Sample partner • Haldwani)",
        role_label="Delivery Partner",
        nav_items=DELIVERY_NAV,
        active_sidebar=active_sidebar,
    )


@pages_bp.get("/delivery")
def delivery_overview_page():
    """Render delivery partner overview, online toggle, active deliveries, and map placeholder."""
    return _render_delivery("delivery/overview.html", "Overview", "Today's Deliveries", "overview")


@pages_bp.get("/delivery/requests")
def delivery_requests_page():
    """Render new delivery requests with accept/reject actions."""
    return _render_delivery("delivery/requests.html", "Delivery Requests", "New Delivery Requests", "requests")


@pages_bp.get("/delivery/history")
def delivery_history_page():
    """Render completed delivery history."""
    return _render_delivery("delivery/history.html", "Delivery History", "Delivery History", "history")


@pages_bp.get("/delivery/earnings")
def delivery_earnings_page():
    """Render delivery partner earnings overview and chart."""
    return _render_delivery("delivery/earnings.html", "Earnings", "Earnings Overview", "earnings")


@pages_bp.get("/delivery/feedback")
def delivery_feedback_page():
    """Render delivery partner ratings and customer feedback."""
    return _render_delivery("delivery/feedback.html", "Ratings & Feedback", "Ratings & Feedback", "feedback")


def _render_admin(template: str, title: str, heading: str, active_sidebar: str):
    """Render an admin dashboard page with shared sidebar navigation."""
    return render_template(
        template,
        page_title=f"{title} — FreshBite Admin",
        dashboard_heading=heading,
        dashboard_subheading="Platform Control Center (Sample data • Haldwani)",
        role_label="Platform Admin",
        nav_items=ADMIN_NAV,
        active_sidebar=active_sidebar,
    )


@pages_bp.get("/admin")
def admin_overview_page():
    """Render admin KPI overview, revenue chart, and Haldwani area demand."""
    return _render_admin("admin/overview.html", "Overview", "Platform Overview", "overview")


@pages_bp.get("/admin/orders")
def admin_orders_page():
    """Render admin orders management."""
    return _render_admin("admin/orders.html", "Orders", "Orders Management", "orders")


@pages_bp.get("/admin/users")
def admin_users_page():
    """Render admin customer management."""
    return _render_admin("admin/users.html", "Customers", "Customer Management", "users")


@pages_bp.get("/admin/restaurants")
def admin_restaurants_page():
    """Render admin restaurant approval and commission management."""
    return _render_admin("admin/restaurants.html", "Restaurants", "Restaurant Management", "restaurants")


@pages_bp.get("/admin/partners")
def admin_partners_page():
    """Render admin delivery partner approval management."""
    return _render_admin("admin/partners.html", "Delivery Partners", "Delivery Partner Management", "partners")


@pages_bp.get("/admin/payments")
def admin_payments_page():
    """Render admin payments and commission overview."""
    return _render_admin("admin/payments.html", "Payments & Commission", "Payments & Commission Overview", "payments")


@pages_bp.get("/admin/coupons")
def admin_coupons_page():
    """Render admin coupons and offers management."""
    return _render_admin("admin/coupons.html", "Coupons & Offers", "Coupon & Offer Management", "coupons")


@pages_bp.get("/admin/complaints")
def admin_complaints_page():
    """Render admin complaints management."""
    return _render_admin("admin/complaints.html", "Complaints", "Complaint Management", "complaints")


@pages_bp.get("/admin/analytics")
def admin_analytics_page():
    """Render admin revenue, peak-hour, popular dishes, and Haldwani area analytics."""
    return _render_admin("admin/analytics.html", "Analytics", "Analytics & Haldwani Demand", "analytics")


@pages_bp.get("/admin/settings")
def admin_settings_page():
    """Render admin reports and configurable city/area settings."""
    return _render_admin("admin/settings.html", "Reports & Settings", "Reports & Platform Settings", "settings")
