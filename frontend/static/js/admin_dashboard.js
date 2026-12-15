/* Admin Dashboard charts, tables, and management controls (Phase 1 demo) */
(function () {
  function renderCharts(revCanvasId, areaCanvasId, peakCanvasId) {
    if (typeof window.Chart === "undefined") return;
    const { ADMIN_DATA } = window.FreshBiteData;

    const revEl = revCanvasId ? document.getElementById(revCanvasId) : null;
    if (revEl) {
      new window.Chart(revEl, {
        type: "line",
        data: {
          labels: ADMIN_DATA.revenueSeries.labels,
          datasets: [{
            label: "Sample Revenue (Rs)",
            data: ADMIN_DATA.revenueSeries.values,
            borderColor: "#F97316",
            backgroundColor: "rgba(249, 115, 22, 0.16)",
            fill: true,
            tension: 0.3
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    const areaEl = areaCanvasId ? document.getElementById(areaCanvasId) : null;
    if (areaEl) {
      new window.Chart(areaEl, {
        type: "bar",
        data: {
          labels: ADMIN_DATA.haldwaniAreaDemand.labels,
          datasets: [{
            label: "Sample Orders (Haldwani)",
            data: ADMIN_DATA.haldwaniAreaDemand.orders,
            backgroundColor: "#1F2937",
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    const peakEl = peakCanvasId ? document.getElementById(peakCanvasId) : null;
    if (peakEl) {
      new window.Chart(peakEl, {
        type: "bar",
        data: {
          labels: ADMIN_DATA.peakHoursSeries.labels,
          datasets: [{
            label: "Sample Orders / Hour",
            data: ADMIN_DATA.peakHoursSeries.values,
            backgroundColor: "#16A34A",
            borderRadius: 6
          }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  }

  function populatePopularDishes(tbodyId) {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    const { FOOD_ITEMS, RESTAURANTS } = window.FreshBiteData;
    tbody.innerHTML = "";
    FOOD_ITEMS.filter((f) => f.isPopular).forEach((f) => {
      const r = RESTAURANTS.find((x) => x.id === f.restaurantId);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><strong>${f.name}</strong></td><td>${r ? r.name : ""}</td><td><span class="badge">${f.diet_type}</span></td><td>Rs ${f.price}</td><td>${f.spiceLevel}</td>`;
      tbody.appendChild(tr);
    });
  }

  function initOrdersPage() {
    const tbody = document.getElementById("adm-orders-body");
    if (!tbody) return;
    const filterEl = document.getElementById("adm-order-filter");

    function getOrders() {
      const saved = window.FreshBiteState.readJSON("adm_orders", null);
      if (Array.isArray(saved) && saved.length) return saved;
      const base = window.FreshBiteData.SAMPLE_ORDERS.map((o) => ({ ...o }));
      window.FreshBiteState.writeJSON("adm_orders", base);
      return base;
    }

    function render() {
      const orders = getOrders();
      const status = filterEl.value;
      const list = status === "all" ? orders : orders.filter((o) => o.status === status);
      tbody.innerHTML = "";
      list.forEach((o) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>#${o.id}</td>
          <td>${o.customerName}</td>
          <td>${o.restaurantName}</td>
          <td>${o.deliveryLocality}</td>
          <td>Rs ${o.total}</td>
          <td><span class="badge">${o.status}</span></td>
          <td>
            <select class="form-control" style="padding:4px 8px; width:auto;" data-adm-status="${o.id}">
              ${["placed", "accepted", "preparing", "ready", "picked_up", "delivered", "cancelled"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </td>
        `;
        tr.querySelector("[data-adm-status]").addEventListener("change", (e) => {
          o.status = e.target.value;
          window.FreshBiteState.writeJSON("adm_orders", orders);
          window.FreshBiteUI.showToast(`Order #${o.id} status set to ${o.status} (Demo)`, "success");
          render();
        });
        tbody.appendChild(tr);
      });
    }
    filterEl.addEventListener("change", render);
    render();
  }

  function initUsersPage() {
    const tbody = document.getElementById("adm-users-body");
    if (!tbody) return;
    const searchEl = document.getElementById("adm-user-search");
    let users = window.FreshBiteState.readJSON("adm_users", window.FreshBiteData.ADMIN_DATA.customers.map((c) => ({ ...c })));

    function render() {
      const q = searchEl.value.trim().toLowerCase();
      tbody.innerHTML = "";
      users
        .filter((u) => !q || `${u.name} ${u.locality}`.toLowerCase().includes(q))
        .forEach((u) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>#${u.id}</td>
            <td><strong>${u.name}</strong></td>
            <td>${u.locality}</td>
            <td>${u.orders}</td>
            <td><span class="badge ${u.status === "active" ? "badge-success" : "badge-dark"}">${u.status}</span></td>
            <td><button type="button" class="btn btn-outline btn-sm" data-toggle-user="${u.id}">${u.status === "active" ? "Suspend" : "Activate"}</button></td>
          `;
          tr.querySelector("[data-toggle-user]").addEventListener("click", () => {
            u.status = u.status === "active" ? "suspended" : "active";
            window.FreshBiteState.writeJSON("adm_users", users);
            render();
          });
          tbody.appendChild(tr);
        });
    }
    searchEl.addEventListener("input", render);
    render();
  }

  function initRestaurantsPage() {
    const tbody = document.getElementById("adm-restaurants-body");
    if (!tbody) return;
    let rests = window.FreshBiteState.readJSON(
      "adm_restaurants",
      window.FreshBiteData.RESTAURANTS.map((r) => ({ ...r, approval: "approved", commission: 15 }))
    );

    function render() {
      tbody.innerHTML = "";
      rests.forEach((r) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${r.name}</strong></td>
          <td>${r.cuisine}</td>
          <td>${r.locality}</td>
          <td>${r.rating.toFixed(1)}</td>
          <td>${r.commission}%</td>
          <td><span class="badge ${r.approval === "approved" ? "badge-success" : "badge-dark"}">${r.approval}</span></td>
          <td><button type="button" class="btn btn-outline btn-sm" data-toggle-rest="${r.id}">${r.approval === "approved" ? "Suspend" : "Approve"}</button></td>
        `;
        tr.querySelector("[data-toggle-rest]").addEventListener("click", () => {
          r.approval = r.approval === "approved" ? "suspended" : "approved";
          window.FreshBiteState.writeJSON("adm_restaurants", rests);
          window.FreshBiteUI.showToast(`${r.name} marked ${r.approval} (Demo)`, "success");
          render();
        });
        tbody.appendChild(tr);
      });
    }
    render();
  }

  function initPartnersPage() {
    const tbody = document.getElementById("adm-partners-body");
    if (!tbody) return;
    let partners = window.FreshBiteState.readJSON(
      "adm_partners",
      window.FreshBiteData.ADMIN_DATA.partners.map((p) => ({ ...p }))
    );

    function render() {
      tbody.innerHTML = "";
      partners.forEach((p) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${p.name}</strong></td>
          <td>${p.vehicle}</td>
          <td>${p.city}</td>
          <td><span class="badge">${p.online ? "Online" : "Offline"}</span></td>
          <td><span class="badge ${p.status === "approved" ? "badge-success" : "badge-primary"}">${p.status}</span></td>
          <td><button type="button" class="btn btn-outline btn-sm" data-toggle-partner="${p.id}">${p.status === "approved" ? "Suspend" : "Approve"}</button></td>
        `;
        tr.querySelector("[data-toggle-partner]").addEventListener("click", () => {
          p.status = p.status === "approved" ? "suspended" : "approved";
          window.FreshBiteState.writeJSON("adm_partners", partners);
          window.FreshBiteUI.showToast(`${p.name} marked ${p.status} (Demo)`, "success");
          render();
        });
        tbody.appendChild(tr);
      });
    }
    render();
  }

  function initPaymentsPage() {
    const tbody = document.getElementById("adm-payments-body");
    if (!tbody) return;
    tbody.innerHTML = "";
    window.FreshBiteData.SAMPLE_ORDERS.forEach((o) => {
      const commission = (o.subtotal * 0.15).toFixed(2);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>#${o.id}</td><td>${o.restaurantName}</td><td>${o.paymentMethod}</td><td>Rs ${o.total}</td><td>Rs ${commission}</td><td><span class="badge badge-success">paid (sample)</span></td>`;
      tbody.appendChild(tr);
    });
  }

  function initCouponsPage() {
    const tbody = document.getElementById("adm-coupons-body");
    if (!tbody) return;
    let coupons = window.FreshBiteState.readJSON("adm_coupons", window.FreshBiteData.OFFERS.slice());
    const form = document.getElementById("adm-coupon-form");

    function render() {
      tbody.innerHTML = "";
      coupons.forEach((c, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td><strong>${c.code}</strong></td><td>${c.title}</td><td>Rs ${c.minOrder}</td><td><button type="button" class="btn btn-ghost btn-sm" data-del-cpn="${idx}" aria-label="Delete coupon"><i class="bi bi-trash"></i></button></td>`;
        tr.querySelector("[data-del-cpn]").addEventListener("click", () => {
          coupons.splice(idx, 1);
          window.FreshBiteState.writeJSON("adm_coupons", coupons);
          render();
        });
        tbody.appendChild(tr);
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = document.getElementById("cpn-code").value.trim().toUpperCase();
      const title = document.getElementById("cpn-title").value.trim();
      const minOrder = Number(document.getElementById("cpn-min").value) || 0;
      if (!code || !title) {
        window.FreshBiteUI.showToast("Enter a coupon code and title.");
        return;
      }
      coupons.push({ code, title, minOrder });
      window.FreshBiteState.writeJSON("adm_coupons", coupons);
      form.reset();
      window.FreshBiteUI.showToast(`Coupon ${code} added locally (Demo)`, "success");
      render();
    });
    render();
  }

  function initComplaintsPage() {
    const tbody = document.getElementById("adm-complaints-body");
    if (!tbody) return;
    let list = window.FreshBiteState.readJSON("adm_complaints", window.FreshBiteData.ADMIN_DATA.complaints.map((c) => ({ ...c })));

    function render() {
      tbody.innerHTML = "";
      list.forEach((c) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${c.id}</td>
          <td>${c.user}</td>
          <td>#${c.orderId}</td>
          <td>${c.subject}</td>
          <td><span class="badge ${c.status === "resolved" ? "badge-success" : "badge-primary"}">${c.status}</span></td>
          <td><button type="button" class="btn btn-outline btn-sm" data-resolve="${c.id}">${c.status === "resolved" ? "Reopen" : "Resolve"}</button></td>
        `;
        tr.querySelector("[data-resolve]").addEventListener("click", () => {
          c.status = c.status === "resolved" ? "open" : "resolved";
          window.FreshBiteState.writeJSON("adm_complaints", list);
          render();
        });
        tbody.appendChild(tr);
      });
    }
    render();
  }

  function initSettingsPage() {
    const tbody = document.getElementById("adm-areas-body");
    if (!tbody) return;
    const { CITIES_CONFIG } = window.FreshBiteData;
    tbody.innerHTML = "";
    CITIES_CONFIG.cities.forEach((city) => {
      city.localities.forEach((loc) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${city.name}</td><td>${loc.name}</td><td>${loc.pincode}</td><td>Rs ${city.deliveryFee}</td><td>~${loc.etaMin} min</td>`;
        tbody.appendChild(tr);
      });
    });

    document.getElementById("adm-export-orders").addEventListener("click", () => {
      window.FreshBiteUI.showToast("Sample Orders Report previewed (Demo only)", "success");
    });
    document.getElementById("adm-export-revenue").addEventListener("click", () => {
      window.FreshBiteUI.showToast("Sample Commission Summary previewed (Demo only)", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderCharts("adm-revenue-chart", "adm-area-chart", null);
    renderCharts("adm-analytics-rev-chart", "adm-analytics-area-chart", "adm-peak-hours-chart");
    populatePopularDishes("adm-popular-dishes-body");
    populatePopularDishes("adm-analytics-dishes-body");
    initOrdersPage();
    initUsersPage();
    initRestaurantsPage();
    initPartnersPage();
    initPaymentsPage();
    initCouponsPage();
    initComplaintsPage();
    initSettingsPage();
  });
})();
