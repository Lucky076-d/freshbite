/* Shared UI behaviors: navbar, location selector, mobile drawer, modals, toasts, notifications */
window.FreshBiteUI = (function () {
  function showToast(message, variant) {
    const region = document.getElementById("fb-toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (variant === "success" ? " toast--success" : "");
    const icon = document.createElement("i");
    icon.className = variant === "success" ? "bi bi-check-circle-fill text-success" : "bi bi-info-circle-fill text-primary";
    const text = document.createElement("span");
    text.textContent = message;
    toast.append(icon, text);
    region.appendChild(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function renderLocationLabel() {
    const loc = window.FreshBiteState.getSelectedLocation();
    document.querySelectorAll("[data-location-label]").forEach((el) => {
      el.textContent = `${loc.locality}, ${loc.cityName}`;
    });
  }

  function initLocationModal() {
    const cfg = window.FreshBiteData.CITIES_CONFIG;
    const citySelect = document.getElementById("fb-city-select");
    const localitySelect = document.getElementById("fb-locality-select");
    const saveBtn = document.getElementById("fb-location-save");
    if (!citySelect || !localitySelect || !saveBtn) return;

    const current = window.FreshBiteState.getSelectedLocation();
    citySelect.innerHTML = "";
    cfg.cities.forEach((city) => {
      const opt = document.createElement("option");
      opt.value = city.slug;
      opt.textContent = `${city.name} (${city.district}, ${city.state})`;
      if (city.slug === current.citySlug) opt.selected = true;
      citySelect.appendChild(opt);
    });

    function populateLocalities(slug) {
      const city = cfg.cities.find((c) => c.slug === slug) || cfg.cities[0];
      localitySelect.innerHTML = "";
      city.localities.forEach((loc) => {
        const opt = document.createElement("option");
        opt.value = loc.name;
        opt.textContent = `${loc.name} (${loc.pincode}) • ~${loc.etaMin} min`;
        if (loc.name === current.locality) opt.selected = true;
        localitySelect.appendChild(opt);
      });
    }

    populateLocalities(citySelect.value);
    citySelect.addEventListener("change", () => populateLocalities(citySelect.value));

    saveBtn.addEventListener("click", () => {
      const city = cfg.cities.find((c) => c.slug === citySelect.value) || cfg.cities[0];
      const locObj = city.localities.find((l) => l.name === localitySelect.value) || city.localities[0];
      window.FreshBiteState.setSelectedLocation({
        citySlug: city.slug,
        cityName: city.name,
        locality: locObj.name,
        pincode: locObj.pincode
      });
      renderLocationLabel();
      closeModal("fb-location-modal");
      showToast(`Delivery area set to ${locObj.name}, ${city.name} (Sample data)`, "success");
    });
  }

  function updateCartBadges() {
    const cart = window.FreshBiteState.getCart();
    const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  function initCommonControls() {
    renderLocationLabel();
    updateCartBadges();
    initLocationModal();

    window.addEventListener("freshbite:cart-changed", updateCartBadges);
    window.addEventListener("freshbite:location-changed", renderLocationLabel);

    // Location modal triggers
    document.querySelectorAll("[data-open-location]").forEach((btn) => {
      btn.addEventListener("click", () => openModal("fb-location-modal"));
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    // Mobile navbar drawer
    const mobileToggle = document.getElementById("fb-mobile-toggle");
    const mobileDrawer = document.getElementById("fb-mobile-drawer");
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener("click", () => {
        const isOpen = mobileDrawer.classList.toggle("is-open");
        mobileToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    // Dashboard sidebar mobile toggle
    const sidebarToggle = document.getElementById("fb-sidebar-toggle");
    const sidebarClose = document.getElementById("fb-sidebar-close");
    const sidebar = document.getElementById("fb-sidebar");
    const sidebarBackdrop = document.getElementById("fb-sidebar-backdrop");
    function setSidebar(open) {
      if (!sidebar || !sidebarBackdrop) return;
      sidebar.classList.toggle("is-open", open);
      sidebarBackdrop.classList.toggle("is-open", open);
    }
    if (sidebarToggle) sidebarToggle.addEventListener("click", () => setSidebar(true));
    if (sidebarClose) sidebarClose.addEventListener("click", () => setSidebar(false));
    if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", () => setSidebar(false));

    // Notification panel toggle
    const notifToggle = document.getElementById("fb-notif-toggle");
    const notifPanel = document.getElementById("fb-notif-panel");
    if (notifToggle && notifPanel) {
      notifToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle("is-open");
      });
      document.addEventListener("click", (e) => {
        if (!notifPanel.contains(e.target) && e.target !== notifToggle) {
          notifPanel.classList.remove("is-open");
        }
      });
    }

    // Reset demo buttons
    document.querySelectorAll("[data-reset-demo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.FreshBiteState.resetDemo();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", initCommonControls);

  return {
    showToast,
    openModal,
    closeModal,
    updateCartBadges
  };
})();
