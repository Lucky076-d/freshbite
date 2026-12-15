"""Phase 1 page route tests verifying all customer and dashboard templates render."""

import pytest

from backend import create_app


@pytest.fixture()
def client():
    """Provide a Flask test client configured for testing."""
    app = create_app("testing")
    return app.test_client()


ALL_PAGE_ROUTES = [
    # Customer pages
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/restaurants",
    "/restaurants/1",
    "/food/101",
    "/cart",
    "/checkout",
    "/orders/5001/track",
    "/profile",
    "/ai",
    # Restaurant owner dashboard
    "/restaurant",
    "/restaurant/orders",
    "/restaurant/menu",
    "/restaurant/inventory",
    "/restaurant/reviews",
    "/restaurant/profile",
    # Delivery partner dashboard
    "/delivery",
    "/delivery/requests",
    "/delivery/history",
    "/delivery/earnings",
    "/delivery/feedback",
    # Admin dashboard
    "/admin",
    "/admin/orders",
    "/admin/users",
    "/admin/restaurants",
    "/admin/partners",
    "/admin/payments",
    "/admin/coupons",
    "/admin/complaints",
    "/admin/analytics",
    "/admin/settings",
]


@pytest.mark.parametrize("route", ALL_PAGE_ROUTES)
def test_phase1_page_returns_200(client, route):
    """Verify every Phase 1 page route renders HTTP 200 HTML."""
    response = client.get(route)
    assert response.status_code == 200
    assert response.mimetype == "text/html"


def test_homepage_contains_phase1_haldwani_markers(client):
    """Verify homepage renders Haldwani default location and Phase 1 demo markers."""
    body = client.get("/").get_data(as_text=True)
    assert "FreshBite" in body
    assert "Haldwani" in body
    assert "WELCOME50" in body
    assert "Demo, not real AI" in body


def test_order_tracking_and_delivery_disclaimers_present(client):
    """Verify demo tracking and navigation disclaimers appear on expected pages."""
    track_body = client.get("/orders/5001/track").get_data(as_text=True)
    assert "Demo tracking, not live GPS" in track_body

    delivery_body = client.get("/delivery").get_data(as_text=True)
    assert "Navigation not connected" in delivery_body


def test_unknown_browser_route_renders_friendly_html_404(client):
    """Verify unknown non-API routes render a friendly HTML 404 page."""
    res = client.get("/this-page-does-not-exist")
    assert res.status_code == 404
    assert res.mimetype == "text/html"
    body = res.get_data(as_text=True)
    assert "404" in body
    assert "Back to Homepage" in body
