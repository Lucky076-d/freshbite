/* Cart, Checkout, Order Tracking, and Customer Profile interactions (Phase 1 demo) */
(function () {
  function fmt(num) {
    return "Rs " + Number(num || 0).toFixed(2);
  }

  function getOrdersList() {
    const saved = window.FreshBiteState.readJSON("demo_orders", null);
    const base = window.FreshBiteData.SAMPLE_ORDERS;
    if (Array.isArray(saved) && saved.length > 0) {
      return [...saved, ...base];
    }
    return base.slice();
  }

  // ---------- CART PAGE ----------
  function initCartPage() {
    const listEl = document.getElementById("cart-items-list");
    if (!listEl) return;

    const emptyEl = document.getElementById("cart-empty-state");
    const gridEl = document.getElementById("cart-content-grid");
    const restLabel = document.getElementById("cart-restaurant-label");
    const couponInput = document.getElementById("cart-coupon-input");
    const couponFeedback = document.getElementById("cart-coupon-feedback");
    const instructionsEl = document.getElementById("cart-instructions");

    function render() {
      const cart = window.FreshBiteState.getCart();
      if (cart.items.length === 0) {
        emptyEl.hidden = false;
        gridEl.hidden = true;
        restLabel.textContent = "Your demonstration cart is empty";
        return;
      }

      emptyEl.hidden = true;
      gridEl.hidden = false;
      restLabel.textContent = `Ordering from ${cart.restaurantName} (Single-restaurant cart)`;
      instructionsEl.value = cart.instructions || "";
      couponInput.value = cart.couponCode || "";

      listEl.innerHTML = "";
      cart.items.forEach((item, idx) => {
        const row = document.createElement("div");
        row.style.cssText =
          "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; padding:14px 0; border-bottom:1px solid var(--color-border);";
        const optsText = item.optionNames && item.optionNames.length ? item.optionNames.join(", ") : "Standard";
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:12px; min-width:220px; flex:1;">
            <img src="${item.image}" alt="${item.name}" style="width:64px; height:48px; object-fit:cover; border-radius:8px; border:1px solid var(--color-border);">
            <div>
              <strong style="display:block; color:var(--color-charcoal);">${item.name}</strong>
              <span class="text-muted" style="font-size:0.8125rem;">${optsText} • Rs ${Number(item.unitPrice).toFixed(2)} each</span>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" data-qty-minus="${idx}" aria-label="Decrease quantity">-</button>
            <strong style="min-width:24px; text-align:center;">${item.quantity}</strong>
            <button type="button" class="btn btn-outline btn-sm" data-qty-plus="${idx}" aria-label="Increase quantity">+</button>
            <strong style="min-width:80px; text-align:right;">${fmt(item.unitPrice * item.quantity)}</strong>
            <button type="button" class="btn btn-ghost btn-sm" data-remove="${idx}" aria-label="Remove item">
              <i class="bi bi-trash" aria-hidden="true"></i>
            </button>
          </div>
        `;
        row.querySelector("[data-qty-minus]").addEventListener("click", () => {
          if (cart.items[idx].quantity > 1) {
            cart.items[idx].quantity -= 1;
          } else {
            cart.items.splice(idx, 1);
          }
          if (cart.items.length === 0) {
            cart.restaurantId = null;
            cart.restaurantName = "";
            cart.couponCode = "";
          }
          window.FreshBiteState.saveCart(cart);
          render();
        });
        row.querySelector("[data-qty-plus]").addEventListener("click", () => {
          cart.items[idx].quantity += 1;
          window.FreshBiteState.saveCart(cart);
          render();
        });
        row.querySelector("[data-remove]").addEventListener("click", () => {
          cart.items.splice(idx, 1);
          if (cart.items.length === 0) {
            cart.restaurantId = null;
            cart.restaurantName = "";
            cart.couponCode = "";
          }
          window.FreshBiteState.saveCart(cart);
          render();
        });
        listEl.appendChild(row);
      });

      const totals = window.FreshBiteCart.getCartTotals();
      if (cart.couponCode && !totals.couponResult.valid) {
        couponFeedback.textContent = totals.couponResult.message;
      } else if (totals.couponResult.valid) {
        couponFeedback.textContent = totals.couponResult.message;
      } else {
        couponFeedback.textContent = "Tip: Try FRESH10 (Rs 299+) or WELCOME50 (Rs 199+).";
      }

      document.getElementById("cart-subtotal").textContent = fmt(totals.subtotal);
      document.getElementById("cart-discount").textContent = "- " + fmt(totals.discount);
      document.getElementById("cart-tax").textContent = fmt(totals.tax);
      document.getElementById("cart-delivery").textContent = fmt(totals.deliveryFee);
      document.getElementById("cart-total").textContent = fmt(totals.total);
    }

    document.getElementById("cart-apply-coupon").addEventListener("click", () => {
      const cart = window.FreshBiteState.getCart();
      const code = couponInput.value.trim().toUpperCase();
      cart.couponCode = code;
      window.FreshBiteState.saveCart(cart);
      render();
      const totals = window.FreshBiteCart.getCartTotals();
      window.FreshBiteUI.showToast(
        totals.couponResult.message || "Coupon updated",
        totals.couponResult.valid ? "success" : ""
      );
    });

    document.querySelectorAll("[data-quick-coupon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        couponInput.value = btn.getAttribute("data-quick-coupon");
        document.getElementById("cart-apply-coupon").click();
      });
    });

    document.getElementById("cart-clear-coupon").addEventListener("click", () => {
      const cart = window.FreshBiteState.getCart();
      cart.couponCode = "";
      couponInput.value = "";
      window.FreshBiteState.saveCart(cart);
      render();
    });

    instructionsEl.addEventListener("input", () => {
      const cart = window.FreshBiteState.getCart();
      cart.instructions = instructionsEl.value;
      window.FreshBiteState.saveCart(cart);
    });

    render();
  }

  // ---------- CHECKOUT PAGE ----------
  function initCheckoutPage() {
    const addrListEl = document.getElementById("checkout-address-list");
    if (!addrListEl) return;

    const cfg = window.FreshBiteData.CITIES_CONFIG;
    const addrForm = document.getElementById("checkout-new-address-form");
    const toggleFormBtn = document.getElementById("checkout-toggle-addr-form");
    const cancelFormBtn = document.getElementById("checkout-cancel-addr");
    const localitySelect = document.getElementById("addr-locality");
    const citySelect = document.getElementById("addr-city");

    // Populate configurable city & locality selects
    citySelect.innerHTML = "";
    cfg.cities.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.slug;
      opt.textContent = `${c.name}, ${c.state}`;
      if (c.slug === cfg.defaultCitySlug) opt.selected = true;
      citySelect.appendChild(opt);
    });

    function fillLocalities() {
      const city = cfg.cities.find((c) => c.slug === citySelect.value) || cfg.cities[0];
      localitySelect.innerHTML = "";
      city.localities.forEach((l) => {
        const opt = document.createElement("option");
        opt.value = l.name;
        opt.textContent = `${l.name} (${l.pincode})`;
        localitySelect.appendChild(opt);
      });
    }
    fillLocalities();
    citySelect.addEventListener("change", fillLocalities);

    let selectedAddressId = (window.FreshBiteState.getAddresses().find((a) => a.isDefault) || window.FreshBiteState.getAddresses()[0] || {}).id;

    function renderAddresses() {
      const addresses = window.FreshBiteState.getAddresses();
      if (!addresses.some((a) => a.id === selectedAddressId) && addresses[0]) {
        selectedAddressId = addresses[0].id;
      }
      addrListEl.innerHTML = "";
      addresses.forEach((addr) => {
        const card = document.createElement("div");
        card.className = "address-card" + (addr.id === selectedAddressId ? " is-selected" : "");
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
            <strong>${addr.label}</strong>
            ${addr.id === selectedAddressId ? '<span class="badge badge-primary">Selected</span>' : '<span class="badge badge-outline">Select</span>'}
          </div>
          <div style="font-size:0.875rem;">${addr.house}, ${addr.street}, ${addr.locality}</div>
          <div class="text-muted" style="font-size:0.8125rem;">
            ${addr.landmark ? addr.landmark + " • " : ""}${addr.cityName} - ${addr.pincode}
          </div>
        `;
        card.addEventListener("click", () => {
          selectedAddressId = addr.id;
          renderAddresses();
        });
        addrListEl.appendChild(card);
      });
    }

    function renderSummary() {
      const cart = window.FreshBiteState.getCart();
      const summaryEl = document.getElementById("checkout-items-summary");
      const totals = window.FreshBiteCart.getCartTotals();
      if (cart.items.length === 0) {
        summaryEl.innerHTML = `<p class="text-muted">Your cart is empty. <a href="/restaurants" class="text-primary" style="font-weight:600;">Add dishes</a> first.</p>`;
      } else {
        summaryEl.innerHTML = `<p style="font-size:0.875rem; font-weight:600; margin-bottom:8px;">${cart.restaurantName}</p>`;
        cart.items.forEach((item) => {
          const line = document.createElement("div");
          line.style.cssText = "display:flex; justify-content:space-between; font-size:0.875rem; margin-bottom:6px;";
          line.innerHTML = `<span>${item.quantity}x ${item.name}</span><span>${fmt(item.unitPrice * item.quantity)}</span>`;
          summaryEl.appendChild(line);
        });
      }
      document.getElementById("co-subtotal").textContent = fmt(totals.subtotal);
      document.getElementById("co-discount").textContent = "- " + fmt(totals.discount);
      document.getElementById("co-tax").textContent = fmt(totals.tax);
      document.getElementById("co-delivery").textContent = fmt(totals.deliveryFee);
      document.getElementById("co-total").textContent = fmt(totals.total);
    }

    toggleFormBtn.addEventListener("click", () => {
      addrForm.hidden = !addrForm.hidden;
    });
    cancelFormBtn.addEventListener("click", () => {
      addrForm.hidden = true;
    });

    function setErr(id, msg) {
      const input = document.getElementById(id);
      const err = document.getElementById(id + "-error");
      if (!input || !err) return;
      input.classList.toggle("is-invalid", Boolean(msg));
      err.classList.toggle("is-visible", Boolean(msg));
      const span = err.querySelector("span");
      if (span) span.textContent = msg || "";
    }

    addrForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const label = document.getElementById("addr-label").value.trim();
      const house = document.getElementById("addr-house").value.trim();
      const street = document.getElementById("addr-street").value.trim();
      const locality = localitySelect.value;
      const landmark = document.getElementById("addr-landmark").value.trim();
      const pincode = document.getElementById("addr-pincode").value.trim();
      const city = cfg.cities.find((c) => c.slug === citySelect.value) || cfg.cities[0];

      let valid = true;
      if (!label) { setErr("addr-label", "Label is required."); valid = false; } else setErr("addr-label", "");
      if (!house) { setErr("addr-house", "House/building is required."); valid = false; } else setErr("addr-house", "");
      if (!street) { setErr("addr-street", "Street is required."); valid = false; } else setErr("addr-street", "");
      if (!/^\d{6}$/.test(pincode)) { setErr("addr-pincode", "PIN code must be exactly 6 digits."); valid = false; } else setErr("addr-pincode", "");
      if (!valid) return;

      const list = window.FreshBiteState.getAddresses();
      const newAddr = {
        id: "addr-" + Date.now(),
        label: label + " (Sample)",
        house,
        street,
        locality,
        landmark,
        pincode,
        citySlug: city.slug,
        cityName: city.name,
        isDefault: false
      };
      list.push(newAddr);
      window.FreshBiteState.saveAddresses(list);
      selectedAddressId = newAddr.id;
      addrForm.reset();
      document.getElementById("addr-pincode").value = city.defaultPincode;
      addrForm.hidden = true;
      renderAddresses();
      window.FreshBiteUI.showToast("Address saved locally (Demo)", "success");
    });

    document.querySelectorAll("[data-pay-option]").forEach((labelEl) => {
      labelEl.addEventListener("click", () => {
        document.querySelectorAll("[data-pay-option]").forEach((el) => el.classList.remove("is-selected"));
        labelEl.classList.add("is-selected");
      });
    });

    document.getElementById("checkout-place-order").addEventListener("click", () => {
      const cart = window.FreshBiteState.getCart();
      if (cart.items.length === 0) {
        window.FreshBiteUI.showToast("Add items to your cart before placing a demo order.");
        return;
      }
      const addresses = window.FreshBiteState.getAddresses();
      const addr = addresses.find((a) => a.id === selectedAddressId) || addresses[0];
      if (!addr) {
        window.FreshBiteUI.showToast("Please save and select a delivery address.");
        return;
      }
      const totals = window.FreshBiteCart.getCartTotals();
      const payMethodEl = document.querySelector('input[name="payment_method"]:checked');
      const newOrderId = Math.floor(5100 + Math.random() * 800);
      const demoOrder = {
        id: newOrderId,
        customerName: window.FreshBiteState.getProfile().fullName,
        restaurantId: cart.restaurantId,
        restaurantName: cart.restaurantName,
        pickupLocality: "Haldwani Kitchen (Sample data)",
        deliveryLocality: `${addr.locality}, ${addr.cityName}`,
        fullDeliveryAddress: `${addr.house}, ${addr.street}, ${addr.locality}, ${addr.cityName} - ${addr.pincode}`,
        status: "placed",
        itemsSummary: cart.items.map((i) => `${i.quantity}x ${i.name}`).join(", "),
        subtotal: totals.subtotal,
        discount: totals.discount,
        tax: totals.tax,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        paymentMethod: payMethodEl ? payMethodEl.value : "Cash on Delivery (Demo)",
        etaMin: 25,
        placedAt: "Just now (Demo)",
        partner: {
          name: "Vikram Negi (Sample)",
          vehicle: "Scooter • UK-04-XX-0000 (Sample)",
          rating: 4.8
        }
      };
      const existingDemoOrders = window.FreshBiteState.readJSON("demo_orders", []);
      existingDemoOrders.unshift(demoOrder);
      window.FreshBiteState.writeJSON("demo_orders", existingDemoOrders);
      window.FreshBiteState.saveCart({ restaurantId: null, restaurantName: "", items: [], couponCode: "", instructions: "" });
      window.location.href = `/orders/${newOrderId}/track`;
    });

    renderAddresses();
    renderSummary();
  }

  // ---------- ORDER TRACKING PAGE ----------
  function initOrderTrackPage() {
    const timelineEl = document.getElementById("track-timeline");
    if (!timelineEl) return;

    const section = document.querySelector("[data-order-id]");
    const orderId = Number(section.getAttribute("data-order-id"));
    const allOrders = getOrdersList();
    const order = allOrders.find((o) => o.id === orderId) || allOrders[0];

    const STEPS = [
      { key: "placed", label: "Order Placed", desc: "Received by kitchen (Demo)" },
      { key: "accepted", label: "Restaurant Accepted", desc: "Kitchen confirmed your order" },
      { key: "preparing", label: "Preparing Food", desc: "Freshly cooked in the kitchen" },
      { key: "ready", label: "Ready for Pickup", desc: "Packed and sealed for dispatch" },
      { key: "picked_up", label: "Picked Up", desc: "Delivery partner en route (Not live GPS)" },
      { key: "delivered", label: "Delivered", desc: "Handed over at doorstep" }
    ];

    let currentIdx = Math.max(0, STEPS.findIndex((s) => s.key === order.status));

    function renderTimeline() {
      timelineEl.innerHTML = "";
      STEPS.forEach((step, idx) => {
        const div = document.createElement("div");
        const stateCls = idx < currentIdx ? "is-done" : idx === currentIdx ? "is-current" : "";
        div.className = "timeline-step " + stateCls;
        div.innerHTML = `
          <span class="timeline-marker">
            <i class="bi ${idx < currentIdx ? "bi-check-lg" : idx === currentIdx ? "bi-clock" : "bi-circle"}" aria-hidden="true"></i>
          </span>
          <div>
            <strong style="display:block; color:var(--color-charcoal);">${step.label}</strong>
            <span class="text-muted" style="font-size:0.8125rem;">${step.desc}</span>
          </div>
        `;
        timelineEl.appendChild(div);
      });
      document.getElementById("track-eta-badge").textContent =
        currentIdx === STEPS.length - 1 ? "Delivered (Demo)" : `Estimated ~${order.etaMin || 22} min`;
    }

    document.getElementById("track-order-id").textContent = String(order.id);
    document.getElementById("track-order-subtitle").textContent = `${order.restaurantName} • ${order.placedAt}`;
    document.getElementById("track-route-summary").textContent = `${order.pickupLocality} -> ${order.deliveryLocality}`;

    document.getElementById("track-order-summary").innerHTML = `
      <h2 style="font-size:1.1rem; margin-bottom:10px;">Order Summary</h2>
      <p style="font-size:0.875rem; margin-bottom:8px;"><strong>${order.restaurantName}</strong></p>
      <p class="text-muted" style="font-size:0.85rem;">${order.itemsSummary}</p>
      <div style="border-top:1px solid var(--color-border); padding-top:10px; font-size:0.875rem; display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; justify-content:space-between;"><span class="text-muted">Payment</span><strong>${order.paymentMethod}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span class="text-muted">Total</span><strong>${fmt(order.total)}</strong></div>
        <div class="text-muted" style="font-size:0.8125rem; margin-top:4px;"><strong>Deliver to:</strong> ${order.fullDeliveryAddress}</div>
      </div>
    `;

    const partner = order.partner || { name: "Assigning Partner (Demo)", vehicle: "Pending", rating: 4.8 };
    document.getElementById("track-partner-info").innerHTML = `
      <strong style="display:block;">${partner.name}</strong>
      <div class="text-muted" style="font-size:0.8125rem;">${partner.vehicle} • Rating ${partner.rating}</div>
    `;

    document.getElementById("track-advance-demo").addEventListener("click", () => {
      currentIdx = (currentIdx + 1) % STEPS.length;
      renderTimeline();
    });

    document.getElementById("track-contact-partner").addEventListener("click", () => {
      window.FreshBiteUI.showToast("Demo contact preview: no live call or SMS is sent.");
    });

    renderTimeline();
  }

  // ---------- PROFILE PAGE ----------
  function initProfilePage() {
    const profileForm = document.getElementById("profile-edit-form");
    if (!profileForm) return;

    const prof = window.FreshBiteState.getProfile();
    document.getElementById("prof-name").value = prof.fullName;
    document.getElementById("prof-email").value = prof.email;
    document.getElementById("prof-phone").value = prof.phone;
    document.getElementById("prof-diet").value = prof.dietaryPreference || "veg";

    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = document.getElementById("prof-name").value.trim();
      const email = document.getElementById("prof-email").value.trim();
      const phone = document.getElementById("prof-phone").value.trim();
      const dietaryPreference = document.getElementById("prof-diet").value;
      if (!fullName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{10}$/.test(phone)) {
        window.FreshBiteUI.showToast("Please enter valid name, email, and 10-digit phone.");
        return;
      }
      window.FreshBiteState.saveProfile({ fullName, email, phone, dietaryPreference });
      window.FreshBiteUI.showToast("Profile updated in browser demo storage", "success");
    });

    // Coupons
    const couponsEl = document.getElementById("profile-coupons-list");
    window.FreshBiteData.OFFERS.forEach((o) => {
      const div = document.createElement("div");
      div.className = "offer-card";
      div.style.padding = "12px";
      div.innerHTML = `<div><strong>${o.code}</strong><div class="text-muted" style="font-size:0.8125rem;">${o.title} (${o.subtitle})</div></div><a href="/cart" class="btn btn-outline btn-sm">Use</a>`;
      couponsEl.appendChild(div);
    });

    // Saved Addresses
    function renderAddresses() {
      const el = document.getElementById("profile-addresses-list");
      const addrs = window.FreshBiteState.getAddresses();
      el.innerHTML = "";
      addrs.forEach((a, idx) => {
        const card = document.createElement("div");
        card.className = "address-card" + (a.isDefault ? " is-selected" : "");
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${a.label}</strong>
            <div style="display:flex; gap:6px;">
              ${a.isDefault ? '<span class="badge badge-success">Default</span>' : `<button type="button" class="btn btn-outline btn-sm" data-set-def="${idx}">Make Default</button>`}
            </div>
          </div>
          <div class="text-muted" style="font-size:0.85rem; margin-top:4px;">${a.house}, ${a.street}, ${a.locality}, ${a.cityName} - ${a.pincode}</div>
        `;
        const defBtn = card.querySelector("[data-set-def]");
        if (defBtn) {
          defBtn.addEventListener("click", () => {
            addrs.forEach((x, i) => (x.isDefault = i === idx));
            window.FreshBiteState.saveAddresses(addrs);
            renderAddresses();
          });
        }
        el.appendChild(card);
      });
    }
    renderAddresses();

    // Order history
    const ordersEl = document.getElementById("profile-orders-list");
    getOrdersList().forEach((o) => {
      const div = document.createElement("div");
      div.style.cssText = "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:12px; border:1px solid var(--color-border); border-radius:8px;";
      div.innerHTML = `
        <div>
          <strong>Order #${o.id} • ${o.restaurantName}</strong>
          <div class="text-muted" style="font-size:0.8125rem;">${o.itemsSummary} • ${fmt(o.total)}</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="badge">${o.status}</span>
          <a href="/orders/${o.id}/track" class="btn btn-outline btn-sm">Track</a>
        </div>
      `;
      ordersEl.appendChild(div);
    });

    // Favourites
    const favs = window.FreshBiteState.getFavourites();
    const favEl = document.getElementById("profile-favourites-list");
    window.FreshBiteData.RESTAURANTS.filter((r) => favs.restaurants.includes(r.id)).forEach((r) => {
      const div = document.createElement("div");
      div.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--color-border);";
      div.innerHTML = `<span><i class="bi bi-heart-fill text-primary" aria-hidden="true"></i> <strong>${r.name}</strong> (${r.locality})</span><a href="/restaurants/${r.id}" class="btn btn-outline btn-sm">Open</a>`;
      favEl.appendChild(div);
    });

    // Reviews
    const revSelect = document.getElementById("rev-restaurant");
    window.FreshBiteData.RESTAURANTS.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r.name;
      opt.textContent = r.name;
      revSelect.appendChild(opt);
    });

    function renderReviews() {
      const list = window.FreshBiteState.readJSON("reviews", window.FreshBiteData.REVIEWS);
      const revListEl = document.getElementById("profile-reviews-list");
      revListEl.innerHTML = "";
      list.forEach((rev) => {
        const div = document.createElement("div");
        div.style.cssText = "padding:10px; border:1px solid var(--color-border); border-radius:8px;";
        div.innerHTML = `<strong>${rev.restaurantName}</strong> • <span class="badge">${rev.rating} Stars</span><p class="text-muted" style="margin:6px 0 0; font-size:0.85rem;">${rev.comment}</p>`;
        revListEl.appendChild(div);
      });
    }
    renderReviews();

    document.getElementById("profile-review-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const comment = document.getElementById("rev-comment").value.trim();
      const err = document.getElementById("rev-comment-error");
      if (!comment) {
        err.classList.add("is-visible");
        err.querySelector("span").textContent = "Please write a short review.";
        return;
      }
      err.classList.remove("is-visible");
      const existing = window.FreshBiteState.readJSON("reviews", window.FreshBiteData.REVIEWS.slice());
      existing.unshift({
        id: Date.now(),
        customerName: prof.fullName,
        locality: "Haldwani",
        restaurantName: revSelect.value,
        rating: Number(document.getElementById("rev-rating").value),
        comment
      });
      window.FreshBiteState.writeJSON("reviews", existing);
      document.getElementById("rev-comment").value = "";
      renderReviews();
      window.FreshBiteUI.showToast("Demo review posted locally", "success");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCartPage();
    initCheckoutPage();
    initOrderTrackPage();
    initProfilePage();
  });
})();
