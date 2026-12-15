/* Restaurant Owner Dashboard interactions and Chart.js charts (Phase 1 demo) */
(function () {
  function getKitchenOrders() {
    const saved = window.FreshBiteState.readJSON("rest_orders", null);
    if (Array.isArray(saved) && saved.length) return saved;
    const initial = [
      {
        id: 5010,
        customer: "Ananya Joshi (Sample)",
        locality: "Heera Nagar",
        items: "1x Kumaoni Deluxe Veg Thali",
        total: 279,
        status: "placed"
      },
      {
        id: 5011,
        customer: "Rohan Bisht (Sample)",
        locality: "Mukhani",
        items: "1x Smoked Butter Chicken Bowl",
        total: 319,
        status: "placed"
      },
      {
        id: 5001,
        customer: "Meera Pant (Sample)",
        locality: "Nainital Road",
        items: "2x Kumaoni Deluxe Veg Thali",
        total: 498,
        status: "preparing"
      },
      {
        id: 5000,
        customer: "Karan Mehra (Sample)",
        locality: "Tikonia",
        items: "1x Smoked Butter Chicken Bowl",
        total: 289,
        status: "ready"
      }
    ];
    window.FreshBiteState.writeJSON("rest_orders", initial);
    return initial;
  }

  function initOverview() {
    const recentBody = document.getElementById("rest-recent-orders-body");
    if (!recentBody) return;

    const orders = getKitchenOrders();
    const pendingCount = orders.filter((o) => o.status === "placed").length;
    const pendingEl = document.getElementById("rest-kpi-pending");
    if (pendingEl) pendingEl.textContent = String(pendingCount);

    recentBody.innerHTML = "";
    orders.slice(0, 5).forEach((o) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>#${o.id}</td><td>${o.customer}</td><td>${o.items}</td><td>Rs ${o.total}</td><td><span class="badge">${o.status}</span></td>`;
      recentBody.appendChild(tr);
    });

    if (typeof window.Chart !== "undefined") {
      const ordersCtx = document.getElementById("rest-orders-chart");
      const revCtx = document.getElementById("rest-revenue-chart");
      if (ordersCtx) {
        new window.Chart(ordersCtx, {
          type: "bar",
          data: {
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            datasets: [{
              label: "Sample Orders",
              data: [44, 51, 48, 60, 72, 85, 52],
              backgroundColor: "#F97316",
              borderRadius: 6
            }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }
      if (revCtx) {
        new window.Chart(revCtx, {
          type: "line",
          data: {
            labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            datasets: [{
              label: "Sample Revenue (Rs)",
              data: [12800, 15100, 14200, 18400, 21900, 25600, 16600],
              borderColor: "#1F2937",
              backgroundColor: "rgba(249, 115, 22, 0.16)",
              fill: true,
              tension: 0.3
            }]
          },
          options: { responsive: true, maintainAspectRatio: false }
        });
      }
    }
  }

  function initOrdersPage() {
    const tableBody = document.getElementById("rest-orders-table-body");
    if (!tableBody) return;

    const incomingEl = document.getElementById("rest-incoming-cards");
    const pendingBadge = document.getElementById("rest-pending-badge");

    const NEXT_STATUS = {
      accepted: { next: "preparing", label: "Start Preparing" },
      preparing: { next: "ready", label: "Mark Ready" }
    };

    function render() {
      const orders = getKitchenOrders();
      const pending = orders.filter((o) => o.status === "placed");
      pendingBadge.textContent = `Pending: ${pending.length}`;

      incomingEl.innerHTML = "";
      if (pending.length === 0) {
        incomingEl.innerHTML = `<p class="text-muted" style="margin:0;">No newly placed orders awaiting acceptance right now.</p>`;
      } else {
        pending.forEach((o) => {
          const card = document.createElement("div");
          card.style.cssText = "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:12px; border:1px solid var(--color-border); border-radius:8px; background:var(--color-cream);";
          card.innerHTML = `
            <div>
              <strong>Order #${o.id} • ${o.customer}</strong>
              <div class="text-muted" style="font-size:0.85rem;">${o.items} • ${o.locality} • Rs ${o.total}</div>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-accept="${o.id}">Accept</button>
              <button type="button" class="btn btn-outline btn-sm" data-reject="${o.id}">Reject</button>
            </div>
          `;
          card.querySelector("[data-accept]").addEventListener("click", () => {
            o.status = "accepted";
            window.FreshBiteState.writeJSON("rest_orders", orders);
            window.FreshBiteUI.showToast(`Order #${o.id} accepted (Demo)`, "success");
            render();
          });
          card.querySelector("[data-reject]").addEventListener("click", () => {
            o.status = "rejected";
            window.FreshBiteState.writeJSON("rest_orders", orders);
            window.FreshBiteUI.showToast(`Order #${o.id} rejected (Demo)`);
            render();
          });
          incomingEl.appendChild(card);
        });
      }

      tableBody.innerHTML = "";
      orders.forEach((o) => {
        const tr = document.createElement("tr");
        const transition = NEXT_STATUS[o.status];
        tr.innerHTML = `
          <td>#${o.id}</td>
          <td>${o.customer}</td>
          <td>${o.locality}</td>
          <td>${o.items}</td>
          <td>Rs ${o.total}</td>
          <td><span class="badge">${o.status}</span></td>
          <td>${
            transition
              ? `<button type="button" class="btn btn-outline btn-sm" data-advance="${o.id}">${transition.label}</button>`
              : `<span class="text-muted">—</span>`
          }</td>
        `;
        const advBtn = tr.querySelector("[data-advance]");
        if (advBtn) {
          advBtn.addEventListener("click", () => {
            o.status = transition.next;
            window.FreshBiteState.writeJSON("rest_orders", orders);
            window.FreshBiteUI.showToast(`Order #${o.id} moved to ${o.status}`, "success");
            render();
          });
        }
        tableBody.appendChild(tr);
      });
    }

    render();
  }

  function initMenuPage() {
    const tbody = document.getElementById("rest-menu-table-body");
    if (!tbody) return;

    function getMenu() {
      const saved = window.FreshBiteState.readJSON("rest_menu", null);
      if (Array.isArray(saved) && saved.length) return saved;
      const base = window.FreshBiteData.FOOD_ITEMS.filter((f) => f.restaurantId === 1).map((f) => ({
        id: f.id,
        name: f.name,
        category: f.category,
        price: f.price,
        diet_type: f.diet_type,
        spiceLevel: f.spiceLevel,
        isAvailable: f.isAvailable
      }));
      window.FreshBiteState.writeJSON("rest_menu", base);
      return base;
    }

    const form = document.getElementById("rest-menu-form");
    const catFilter = document.getElementById("menu-filter-category");
    const catBadges = document.getElementById("rest-categories-badges");
    const cancelBtn = document.getElementById("menu-cancel-edit");

    function render() {
      const menu = getMenu();
      const cats = [...new Set(menu.map((m) => m.category))];
      const currentFilter = catFilter.value || "All";
      catFilter.innerHTML = `<option value="All">All Categories</option>`;
      cats.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        if (c === currentFilter) opt.selected = true;
        catFilter.appendChild(opt);
      });

      catBadges.innerHTML = "";
      cats.forEach((c) => {
        const span = document.createElement("span");
        span.className = "badge";
        span.textContent = c;
        catBadges.appendChild(span);
      });

      const visible = currentFilter === "All" ? menu : menu.filter((m) => m.category === currentFilter);
      tbody.innerHTML = "";
      visible.forEach((item) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${item.name}</strong><div class="text-muted" style="font-size:0.75rem;">${item.spiceLevel} Spice</div></td>
          <td>${item.category}</td>
          <td><span class="badge">${item.diet_type}</span></td>
          <td>Rs ${item.price}</td>
          <td>
            <button type="button" class="btn btn-sm ${item.isAvailable ? "btn-success" : "btn-outline"}" data-toggle-avail="${item.id}">
              ${item.isAvailable ? "Available" : "Unavailable"}
            </button>
          </td>
          <td>
            <div style="display:flex; gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" data-edit="${item.id}">Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-del="${item.id}" aria-label="Delete item"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        `;
        tr.querySelector("[data-toggle-avail]").addEventListener("click", () => {
          item.isAvailable = !item.isAvailable;
          window.FreshBiteState.writeJSON("rest_menu", menu);
          render();
        });
        tr.querySelector("[data-edit]").addEventListener("click", () => {
          document.getElementById("menu-item-id").value = String(item.id);
          document.getElementById("menu-item-name").value = item.name;
          document.getElementById("menu-item-category").value = item.category;
          document.getElementById("menu-item-price").value = String(item.price);
          document.getElementById("menu-item-diet").value = item.diet_type;
          document.getElementById("menu-item-spice").value = item.spiceLevel;
          cancelBtn.hidden = false;
        });
        tr.querySelector("[data-del]").addEventListener("click", () => {
          const next = menu.filter((x) => x.id !== item.id);
          window.FreshBiteState.writeJSON("rest_menu", next);
          window.FreshBiteUI.showToast(`Removed ${item.name} (Demo)`);
          render();
        });
        tbody.appendChild(tr);
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("menu-item-id").value;
      const name = document.getElementById("menu-item-name").value.trim();
      const category = document.getElementById("menu-item-category").value.trim();
      const price = Number(document.getElementById("menu-item-price").value);
      const diet_type = document.getElementById("menu-item-diet").value;
      const spiceLevel = document.getElementById("menu-item-spice").value;

      if (!name || !category || Number.isNaN(price) || price <= 0) {
        window.FreshBiteUI.showToast("Enter valid dish name, category, and positive price.");
        return;
      }

      const menu = getMenu();
      if (id) {
        const existing = menu.find((x) => String(x.id) === id);
        if (existing) {
          existing.name = name;
          existing.category = category;
          existing.price = price;
          existing.diet_type = diet_type;
          existing.spiceLevel = spiceLevel;
        }
      } else {
        menu.push({
          id: Date.now(),
          name,
          category,
          price,
          diet_type,
          spiceLevel,
          isAvailable: true
        });
      }
      window.FreshBiteState.writeJSON("rest_menu", menu);
      form.reset();
      document.getElementById("menu-item-id").value = "";
      cancelBtn.hidden = true;
      window.FreshBiteUI.showToast("Dish saved to demo menu", "success");
      render();
    });

    cancelBtn.addEventListener("click", () => {
      form.reset();
      document.getElementById("menu-item-id").value = "";
      cancelBtn.hidden = true;
    });
    catFilter.addEventListener("change", render);
    render();
  }

  function initInventoryPage() {
    const tbody = document.getElementById("rest-inventory-body");
    if (!tbody) return;

    function getInv() {
      const saved = window.FreshBiteState.readJSON("rest_inventory", null);
      if (Array.isArray(saved) && saved.length) return saved;
      const base = window.FreshBiteData.RESTAURANT_INVENTORY.slice();
      window.FreshBiteState.writeJSON("rest_inventory", base);
      return base;
    }

    function render() {
      const inv = getInv();
      const lowItems = inv.filter((i) => i.qty <= i.threshold);
      document.getElementById("inv-low-count").textContent = `${lowItems.length} alert${lowItems.length === 1 ? "" : "s"}`;
      const alertsEl = document.getElementById("inv-alerts-list");
      alertsEl.innerHTML = "";
      if (lowItems.length === 0) {
        alertsEl.innerHTML = `<p class="text-muted" style="margin:0;">All sample ingredients are above low-stock thresholds.</p>`;
      } else {
        lowItems.forEach((item) => {
          const div = document.createElement("div");
          div.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border:1px solid var(--color-primary); background:var(--color-cream); border-radius:8px;";
          div.innerHTML = `<span><i class="bi bi-exclamation-triangle-fill text-primary" aria-hidden="true"></i> <strong>${item.ingredient}</strong> is low (${item.qty} ${item.unit} / threshold ${item.threshold} ${item.unit})</span>`;
          alertsEl.appendChild(div);
        });
      }

      tbody.innerHTML = "";
      inv.forEach((item) => {
        const isLow = item.qty <= item.threshold;
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td><strong>${item.ingredient}</strong></td>
          <td>${item.qty} ${item.unit}</td>
          <td>${item.threshold} ${item.unit}</td>
          <td>${item.expiry}</td>
          <td><span class="badge ${isLow ? "badge-primary" : "badge-success"}">${isLow ? "Low Stock" : "Healthy"}</span></td>
          <td><button type="button" class="btn btn-outline btn-sm" data-restock="${item.id}">+5 ${item.unit}</button></td>
        `;
        tr.querySelector("[data-restock]").addEventListener("click", () => {
          item.qty = Math.round((item.qty + 5) * 10) / 10;
          window.FreshBiteState.writeJSON("rest_inventory", inv);
          window.FreshBiteUI.showToast(`Restocked ${item.ingredient} (+5 ${item.unit})`, "success");
          render();
        });
        tbody.appendChild(tr);
      });
    }
    render();
  }

  function initReviewsPage() {
    const listEl = document.getElementById("rest-reviews-list");
    if (!listEl) return;

    window.FreshBiteData.REVIEWS.forEach((rev) => {
      const card = document.createElement("article");
      card.className = "card card-body";
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
          <strong>${rev.customerName} (${rev.locality})</strong>
          <span class="badge">${rev.rating}.0 / 5</span>
        </div>
        <p class="text-muted">"${rev.comment}"</p>
        <div style="display:flex; gap:8px;">
          <input type="text" class="form-control" placeholder="Write a sample owner reply...">
          <button type="button" class="btn btn-outline btn-sm" data-reply>Reply (Demo)</button>
        </div>
      `;
      card.querySelector("[data-reply]").addEventListener("click", () => {
        window.FreshBiteUI.showToast("Demo reply recorded in UI only", "success");
      });
      listEl.appendChild(card);
    });
  }

  function initSettingsPage() {
    const form = document.getElementById("rest-settings-form");
    if (!form) return;

    const locSelect = document.getElementById("rest-set-locality");
    const haldwani = window.FreshBiteData.CITIES_CONFIG.cities[0];
    haldwani.localities.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.name;
      opt.textContent = `${l.name} (${l.pincode})`;
      locSelect.appendChild(opt);
    });

    const saved = window.FreshBiteState.readJSON("rest_settings", null);
    if (saved) {
      document.getElementById("rest-set-name").value = saved.name;
      locSelect.value = saved.locality;
      document.getElementById("rest-set-phone").value = saved.phone;
      document.getElementById("rest-set-open").value = saved.opensAt;
      document.getElementById("rest-set-close").value = saved.closesAt;
      document.getElementById("rest-set-is-open").checked = saved.isOpen;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("rest-set-name").value.trim();
      const phone = document.getElementById("rest-set-phone").value.trim();
      if (!name || !/^\d{10}$/.test(phone)) {
        window.FreshBiteUI.showToast("Enter valid kitchen name and 10-digit phone.");
        return;
      }
      window.FreshBiteState.writeJSON("rest_settings", {
        name,
        locality: locSelect.value,
        phone,
        opensAt: document.getElementById("rest-set-open").value,
        closesAt: document.getElementById("rest-set-close").value,
        isOpen: document.getElementById("rest-set-is-open").checked
      });
      window.FreshBiteUI.showToast("Restaurant settings saved locally (Demo)", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initOverview();
    initOrdersPage();
    initMenuPage();
    initInventoryPage();
    initReviewsPage();
    initSettingsPage();
  });
})();
