/* Delivery Partner Dashboard interactions (Phase 1 demo) */
(function () {
  function getRequests() {
    const saved = window.FreshBiteState.readJSON("del_requests", null);
    if (Array.isArray(saved)) return saved;
    const base = window.FreshBiteData.DELIVERY_REQUESTS.slice();
    window.FreshBiteState.writeJSON("del_requests", base);
    return base;
  }

  function getDeliveries() {
    const saved = window.FreshBiteState.readJSON("del_active", null);
    if (Array.isArray(saved) && saved.length) return saved;
    const base = [
      {
        id: 801,
        orderId: 5001,
        restaurantName: "Kumaon Hearth Kitchen",
        pickupLocality: "Nainital Road, Haldwani (Sample data)",
        customerLabel: "Ananya Joshi (Sample)",
        fullCustomerAddress: "Flat 204, Shivalik Residency, Lane 3, Heera Nagar, Haldwani - 263139 (Sample data)",
        distanceKm: 2.8,
        earningRs: 50,
        status: "assigned"
      },
      {
        id: 800,
        orderId: 5003,
        restaurantName: "Cedar Spice South Cafe",
        pickupLocality: "Heera Nagar, Haldwani (Sample data)",
        customerLabel: "Meera Pant (Sample)",
        fullCustomerAddress: "Block B-7, Green Enclave, Kaladhungi Road, Haldwani - 263139 (Sample data)",
        distanceKm: 3.1,
        earningRs: 55,
        status: "delivered"
      }
    ];
    window.FreshBiteState.writeJSON("del_active", base);
    return base;
  }

  function initOverview() {
    const listEl = document.getElementById("del-active-list");
    if (!listEl) return;

    const toggleBtn = document.getElementById("del-online-toggle");
    const onlineBadge = document.getElementById("del-online-badge");
    const onlineHint = document.getElementById("del-online-hint");

    let isOnline = window.FreshBiteState.readJSON("del_online", true);

    function renderOnline() {
      onlineBadge.textContent = isOnline ? "Online" : "Offline";
      onlineBadge.className = "badge " + (isOnline ? "badge-success" : "badge-dark");
      toggleBtn.textContent = isOnline ? "Go Offline" : "Go Online";
      onlineHint.textContent = isOnline
        ? "You are online in Haldwani (Sample demo) and visible for delivery requests."
        : "You are offline. Switch online to receive sample delivery requests.";
    }

    toggleBtn.addEventListener("click", () => {
      isOnline = !isOnline;
      window.FreshBiteState.writeJSON("del_online", isOnline);
      renderOnline();
      window.FreshBiteUI.showToast(
        isOnline ? "Partner status set to Online (Demo)" : "Partner status set to Offline (Demo)",
        isOnline ? "success" : ""
      );
    });

    function renderDeliveries() {
      const deliveries = getDeliveries();
      const requests = getRequests().filter((r) => r.status === "pending");
      document.getElementById("del-kpi-requests").textContent = String(requests.length);
      document.getElementById("del-kpi-today").textContent = String(deliveries.length);

      listEl.innerHTML = "";
      deliveries.forEach((d) => {
        const nextAction =
          d.status === "assigned"
            ? { next: "picked_up", label: "Mark Picked Up" }
            : d.status === "picked_up"
              ? { next: "delivered", label: "Mark Delivered" }
              : null;

        const card = document.createElement("article");
        card.style.cssText = "padding:14px; border:1px solid var(--color-border); border-radius:8px; background:var(--color-white);";
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <strong>Order #${d.orderId} • ${d.restaurantName}</strong>
            <span class="badge ${d.status === "delivered" ? "badge-success" : "badge-primary"}">${d.status}</span>
          </div>
          <div class="text-muted" style="font-size:0.85rem; margin-bottom:4px;">
            <strong>Pickup:</strong> ${d.pickupLocality}
          </div>
          <div class="text-muted" style="font-size:0.85rem; margin-bottom:10px;">
            <strong>Customer (Accepted):</strong> ${d.customerLabel} — ${d.fullCustomerAddress}
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-size:0.85rem;"><strong>${d.distanceKm} km</strong> • Rs ${d.earningRs} payout</span>
            ${nextAction ? `<button type="button" class="btn btn-primary btn-sm" data-del-step="${d.id}">${nextAction.label}</button>` : `<span class="text-success" style="font-weight:600; font-size:0.85rem;">Completed</span>`}
          </div>
        `;
        const btn = card.querySelector("[data-del-step]");
        if (btn) {
          btn.addEventListener("click", () => {
            d.status = nextAction.next;
            window.FreshBiteState.writeJSON("del_active", deliveries);
            window.FreshBiteUI.showToast(`Delivery #${d.orderId} marked ${d.status}`, "success");
            renderDeliveries();
          });
        }
        listEl.appendChild(card);
      });
    }

    renderOnline();
    renderDeliveries();
  }

  function initRequestsPage() {
    const listEl = document.getElementById("del-requests-list");
    if (!listEl) return;

    function render() {
      const reqs = getRequests().filter((r) => r.status === "pending");
      document.getElementById("del-req-count").textContent = `${reqs.length} pending`;
      listEl.innerHTML = "";
      if (reqs.length === 0) {
        listEl.innerHTML = `<p class="text-muted" style="margin:0;">No pending delivery requests right now. Use "Reset demo" in the top bar to restore sample requests.</p>`;
        return;
      }
      reqs.forEach((r) => {
        const card = document.createElement("article");
        card.style.cssText = "padding:14px; border:1px solid var(--color-border); border-radius:8px; background:var(--color-cream);";
        card.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <strong>Request #${r.id} (Order #${r.orderId}) • ${r.restaurantName}</strong>
            <span class="badge">Est. ${r.distanceKm} km • Rs ${r.earningRs}</span>
          </div>
          <div class="text-muted" style="font-size:0.85rem;">
            <strong>Pickup:</strong> ${r.pickupLocality}
          </div>
          <div class="text-muted" style="font-size:0.85rem; margin-bottom:12px;">
            <strong>Drop-off area:</strong> ${r.dropoffLocality} <em>(Full customer address unlocks after accepting)</em>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" data-accept-req="${r.id}">Accept Delivery</button>
            <button type="button" class="btn btn-outline btn-sm" data-reject-req="${r.id}">Reject</button>
          </div>
        `;
        card.querySelector("[data-accept-req]").addEventListener("click", () => {
          r.status = "accepted";
          const allReqs = getRequests().map((x) => (x.id === r.id ? r : x));
          window.FreshBiteState.writeJSON("del_requests", allReqs);

          const deliveries = getDeliveries();
          deliveries.unshift({
            id: r.id,
            orderId: r.orderId,
            restaurantName: r.restaurantName,
            pickupLocality: r.pickupLocality,
            customerLabel: r.customerLabel,
            fullCustomerAddress: r.fullCustomerAddress,
            distanceKm: r.distanceKm,
            earningRs: r.earningRs,
            status: "assigned"
          });
          window.FreshBiteState.writeJSON("del_active", deliveries);
          window.FreshBiteUI.showToast(`Accepted Order #${r.orderId}. Full address unlocked on Overview.`, "success");
          render();
        });
        card.querySelector("[data-reject-req]").addEventListener("click", () => {
          r.status = "rejected";
          const allReqs = getRequests().map((x) => (x.id === r.id ? r : x));
          window.FreshBiteState.writeJSON("del_requests", allReqs);
          window.FreshBiteUI.showToast(`Rejected Request #${r.id} (Demo)`);
          render();
        });
        listEl.appendChild(card);
      });
    }
    render();
  }

  function initHistoryPage() {
    const tbody = document.getElementById("del-history-body");
    if (!tbody) return;
    const deliveries = getDeliveries();
    tbody.innerHTML = "";
    deliveries.forEach((d) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>#${d.orderId}</td><td>${d.restaurantName}</td><td>${d.fullCustomerAddress}</td><td>${d.distanceKm} km</td><td>Rs ${d.earningRs}</td><td><span class="badge">${d.status}</span></td>`;
      tbody.appendChild(tr);
    });
  }

  function initEarningsPage() {
    const ctx = document.getElementById("del-earnings-chart");
    if (!ctx || typeof window.Chart === "undefined") return;
    new window.Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Sample Earnings (Rs)",
          data: [310, 380, 340, 420, 490, 560, 340],
          backgroundColor: "#16A34A",
          borderRadius: 6
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  function initFeedbackPage() {
    const listEl = document.getElementById("del-feedback-list");
    if (!listEl) return;
    window.FreshBiteData.DELIVERY_FEEDBACK.forEach((fb) => {
      const div = document.createElement("article");
      div.className = "card card-body";
      div.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
          <strong>Order #${fb.orderId}</strong>
          <span class="badge">${fb.rating}.0 / 5</span>
        </div>
        <p class="text-muted" style="margin:0 0 4px;">"${fb.note}"</p>
        <small class="text-muted">${fb.date}</small>
      `;
      listEl.appendChild(div);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initOverview();
    initRequestsPage();
    initHistoryPage();
    initEarningsPage();
    initFeedbackPage();
  });
})();
