/* Customer pages shared rendering and homepage interactions */
window.FreshBiteCustomer = (function () {
  function dietLabel(dietType) {
    const map = {
      veg: "Veg",
      non_veg: "Non-Veg",
      vegan: "Vegan",
      egg: "Egg"
    };
    return map[dietType] || "Veg";
  }

  function priceSymbols(level) {
    return "Rs ".repeat(1) + (level === 1 ? "Budget" : level === 2 ? "Mid-range" : "Premium");
  }

  function createRestaurantCard(r) {
    const card = document.createElement("article");
    card.className = "card card-hover";
    card.innerHTML = `
      <a href="/restaurants/${r.id}" style="display:block;">
        <div class="card-media">
          <img src="${r.image}" alt="${r.name}">
          <span class="badge ${r.isOpen ? "badge-success" : "badge-dark"} card-media-badge">
            ${r.isOpen ? "Open" : "Closed"}
          </span>
          <span class="badge badge-dark card-media-rating">
            <i class="bi bi-star-fill text-primary" aria-hidden="true"></i> ${r.rating.toFixed(1)} (${r.reviewCount})
          </span>
        </div>
      </a>
      <div class="card-body">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <h3 style="font-size:1.08rem; margin-bottom:4px;">
            <a href="/restaurants/${r.id}">${r.name}</a>
          </h3>
          <span class="badge">${priceSymbols(r.priceLevel)}</span>
        </div>
        <div class="card-meta" style="margin-bottom:8px;">
          <span><i class="bi bi-utensils" aria-hidden="true"></i> ${r.cuisine}</span>
          <span>•</span>
          <span><i class="bi bi-geo-alt" aria-hidden="true"></i> ${r.locality}</span>
        </div>
        <p class="text-muted" style="font-size:0.875rem; margin-bottom:0;">${r.description}</p>
        <div class="card-footer-row">
          <span class="text-muted" style="font-size:0.8125rem;">
            <i class="bi bi-clock" aria-hidden="true"></i> ~${r.deliveryTimeMin} min • Rs ${r.priceForTwo} for two
          </span>
          <a href="/restaurants/${r.id}" class="btn btn-primary btn-sm">View Menu</a>
        </div>
      </div>
    `;
    return card;
  }

  function createFoodCard(item) {
    const restaurant = window.FreshBiteData.RESTAURANTS.find((r) => r.id === item.restaurantId);
    const card = document.createElement("article");
    card.className = "card card-hover";
    card.innerHTML = `
      <a href="/food/${item.id}" style="display:block;">
        <div class="card-media">
          <img src="${item.image}" alt="${item.name}">
          <span class="badge card-media-badge">${item.spiceLevel} Spice</span>
        </div>
      </a>
      <div class="card-body">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
          <span class="diet-dot diet-dot--${item.diet_type}" title="${dietLabel(item.diet_type)}"></span>
          <span class="text-muted" style="font-size:0.8125rem;">${dietLabel(item.diet_type)} • ${restaurant ? restaurant.name : ""}</span>
        </div>
        <h3 style="font-size:1.05rem; margin-bottom:6px;">
          <a href="/food/${item.id}">${item.name}</a>
        </h3>
        <p class="text-muted" style="font-size:0.85rem; margin-bottom:0;">${item.description}</p>
        <div class="card-footer-row">
          <strong style="font-family:var(--font-heading); color:var(--color-charcoal);">Rs ${item.price}</strong>
          <div style="display:flex; gap:8px;">
            <a href="/food/${item.id}" class="btn btn-outline btn-sm">Details</a>
            <button type="button" class="btn btn-primary btn-sm" data-add-food="${item.id}" ${item.isAvailable ? "" : "disabled"}>
              <i class="bi bi-plus-lg" aria-hidden="true"></i> Add
            </button>
          </div>
        </div>
      </div>
    `;
    const addBtn = card.querySelector("[data-add-food]");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        window.FreshBiteCart.addItem(item.id, 1, []);
      });
    }
    return card;
  }

  function renderHomepage() {
    const cuisinesEl = document.getElementById("home-cuisines-grid");
    if (!cuisinesEl) return;

    const { CUISINES, RESTAURANTS, FOOD_ITEMS, OFFERS, REVIEWS } = window.FreshBiteData;
    const { AI_PREVIEWS } = window.FreshBiteData;

    // 1. Cuisines
    cuisinesEl.innerHTML = "";
    CUISINES.forEach((c) => {
      const a = document.createElement("a");
      a.className = "cuisine-card";
      a.href = `/restaurants?cuisine=${encodeURIComponent(c.name)}`;
      a.innerHTML = `
        <span class="cuisine-icon"><i class="bi ${c.icon}" aria-hidden="true"></i></span>
        <strong style="font-size:0.9rem; color:var(--color-charcoal);">${c.name}</strong>
        <span class="text-muted" style="font-size:0.75rem;">${c.countLabel}</span>
      `;
      cuisinesEl.appendChild(a);
    });

    // 2. Featured Restaurants (top 3 open)
    const restGrid = document.getElementById("home-restaurants-grid");
    if (restGrid) {
      restGrid.innerHTML = "";
      RESTAURANTS.slice(0, 3).forEach((r) => restGrid.appendChild(createRestaurantCard(r)));
    }

    // 3. Popular Foods
    const foodGrid = document.getElementById("home-foods-grid");
    if (foodGrid) {
      foodGrid.innerHTML = "";
      FOOD_ITEMS.filter((f) => f.isPopular)
        .slice(0, 6)
        .forEach((item) => foodGrid.appendChild(createFoodCard(item)));
    }

    // 4. Offers
    const offersGrid = document.getElementById("home-offers-grid");
    if (offersGrid) {
      offersGrid.innerHTML = "";
      OFFERS.forEach((o) => {
        const card = document.createElement("article");
        card.className = "offer-card";
        card.innerHTML = `
          <div>
            <h3 style="margin-bottom:4px;">${o.title}</h3>
            <p class="text-muted" style="margin:0; font-size:0.875rem;">${o.subtitle}</p>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="coupon-code-chip">${o.code}</span>
            <button type="button" class="btn btn-outline btn-sm" data-copy-coupon="${o.code}">Copy</button>
          </div>
        `;
        card.querySelector("[data-copy-coupon]").addEventListener("click", () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(o.code).catch(() => {});
          }
          window.FreshBiteUI.showToast(`Coupon ${o.code} ready to use in Cart`, "success");
        });
        offersGrid.appendChild(card);
      });
    }

    // 5. Mood preview (manual selection only)
    const moodChips = document.getElementById("home-mood-chips");
    const moodResults = document.getElementById("home-mood-results");
    if (moodChips && moodResults) {
      function renderMood(moodKey) {
        const mood =
          AI_PREVIEWS.moodOptions.find((m) => m.key === moodKey) ||
          AI_PREVIEWS.moodOptions[0];
        moodChips.querySelectorAll(".mood-chip").forEach((b) => {
          b.classList.toggle("is-selected", b.dataset.mood === mood.key);
        });
        const items = FOOD_ITEMS.filter((f) => mood.itemIds.includes(f.id));
        moodResults.innerHTML = `<p class="text-muted" style="font-size:0.875rem; margin-bottom:12px;">${mood.summary}</p>`;
        items.forEach((item) => {
          const row = document.createElement("div");
          row.style.cssText =
            "display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 0; border-top:1px solid var(--color-border);";
          row.innerHTML = `
            <div>
              <strong style="display:block; color:var(--color-charcoal);">${item.name}</strong>
              <span class="text-muted" style="font-size:0.8125rem;">Rs ${item.price} • ${item.spiceLevel} Spice</span>
            </div>
            <a href="/food/${item.id}" class="btn btn-outline btn-sm">View</a>
          `;
          moodResults.appendChild(row);
        });
      }

      moodChips.innerHTML = "";
      AI_PREVIEWS.moodOptions.forEach((m) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mood-chip";
        btn.dataset.mood = m.key;
        btn.textContent = m.label;
        btn.addEventListener("click", () => renderMood(m.key));
        moodChips.appendChild(btn);
      });
      renderMood(AI_PREVIEWS.moodOptions[0].key);
    }

    // 6. Personalized preview
    const persEl = document.getElementById("home-personalized-results");
    if (persEl) {
      const sampleSet = AI_PREVIEWS.personalizedSets[0];
      const items = FOOD_ITEMS.filter((f) => sampleSet.itemIds.includes(f.id));
      persEl.innerHTML = `<p class="badge badge-outline" style="margin-bottom:12px;">${sampleSet.label}</p>`;
      items.forEach((item) => {
        const row = document.createElement("div");
        row.style.cssText =
          "display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 0; border-top:1px solid var(--color-border);";
        row.innerHTML = `
          <div>
            <strong style="display:block; color:var(--color-charcoal);">${item.name}</strong>
            <span class="text-muted" style="font-size:0.8125rem;">${dietLabel(item.diet_type)} • Rs ${item.price}</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-quick-add="${item.id}">Add</button>
        `;
        row.querySelector("[data-quick-add]").addEventListener("click", () => {
          window.FreshBiteCart.addItem(item.id, 1, []);
        });
        persEl.appendChild(row);
      });
    }

    // 7. Reviews
    const reviewsGrid = document.getElementById("home-reviews-grid");
    if (reviewsGrid) {
      reviewsGrid.innerHTML = "";
      REVIEWS.forEach((rev) => {
        const card = document.createElement("article");
        card.className = "card card-body";
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <strong style="color:var(--color-charcoal);">${rev.customerName}</strong>
            <span class="badge"><i class="bi bi-star-fill text-primary" aria-hidden="true"></i> ${rev.rating}.0</span>
          </div>
          <p class="text-muted" style="font-size:0.875rem;">"${rev.comment}"</p>
          <div class="text-muted" style="font-size:0.8125rem;">
            <i class="bi bi-shop" aria-hidden="true"></i> ${rev.restaurantName} • ${rev.locality}
          </div>
        `;
        reviewsGrid.appendChild(card);
      });
    }

    // 8. Hero search bar submission -> navigates to /restaurants?q=...
    const searchForm = document.getElementById("home-search-form");
    const searchInput = document.getElementById("home-search");
    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = searchInput.value.trim();
        window.location.href = q
          ? `/restaurants?q=${encodeURIComponent(q)}`
          : "/restaurants";
      });
    }
  }

  function renderRestaurantsListing() {
    const grid = document.getElementById("rest-listing-grid");
    if (!grid) return;

    const { CUISINES, RESTAURANTS } = window.FreshBiteData;
    const searchEl = document.getElementById("rest-search");
    const cuisineEl = document.getElementById("rest-cuisine");
    const ratingEl = document.getElementById("rest-rating");
    const priceEl = document.getElementById("rest-price");
    const dietEl = document.getElementById("rest-diet");
    const openOnlyEl = document.getElementById("rest-open-only");
    const sortEl = document.getElementById("rest-sort");
    const countEl = document.getElementById("rest-results-count");
    const emptyEl = document.getElementById("rest-empty-state");

    CUISINES.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = c.name;
      cuisineEl.appendChild(opt);
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) searchEl.value = params.get("q");
    if (params.get("cuisine")) cuisineEl.value = params.get("cuisine");

    function applyFilters() {
      const q = searchEl.value.trim().toLowerCase();
      const cuisine = cuisineEl.value;
      const minRating = Number(ratingEl.value) || 0;
      const priceLevel = Number(priceEl.value) || 0;
      const diet = dietEl.value;
      const openOnly = openOnlyEl.checked;
      const sortBy = sortEl.value;

      let filtered = RESTAURANTS.filter((r) => {
        if (q) {
          const hay = `${r.name} ${r.cuisine} ${r.locality} ${r.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (cuisine && !r.cuisines.includes(cuisine) && r.cuisine !== cuisine) return false;
        if (minRating && r.rating < minRating) return false;
        if (priceLevel && r.priceLevel !== priceLevel) return false;
        if (diet && !r.dietOptions.includes(diet)) return false;
        if (openOnly && !r.isOpen) return false;
        return true;
      });

      filtered = filtered.slice().sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "deliveryTime") return a.deliveryTimeMin - b.deliveryTimeMin;
        return b.popularityScore - a.popularityScore;
      });

      grid.innerHTML = "";
      if (filtered.length === 0) {
        countEl.textContent = "0 restaurants found";
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;
      countEl.textContent = `Showing ${filtered.length} sample restaurant${filtered.length === 1 ? "" : "s"}`;
      filtered.forEach((r) => grid.appendChild(createRestaurantCard(r)));
    }

    function clearAll() {
      searchEl.value = "";
      cuisineEl.value = "";
      ratingEl.value = "0";
      priceEl.value = "0";
      dietEl.value = "";
      openOnlyEl.checked = false;
      sortEl.value = "popularity";
      applyFilters();
    }

    [searchEl, cuisineEl, ratingEl, priceEl, dietEl, openOnlyEl, sortEl].forEach((el) => {
      el.addEventListener("input", applyFilters);
      el.addEventListener("change", applyFilters);
    });
    document.getElementById("rest-clear-filters").addEventListener("click", clearAll);
    document.getElementById("rest-empty-reset").addEventListener("click", clearAll);

    applyFilters();
  }

  function renderRestaurantDetail() {
    const headerEl = document.getElementById("rest-detail-header");
    if (!headerEl) return;

    const section = document.querySelector("[data-restaurant-id]");
    const restId = Number(section.getAttribute("data-restaurant-id"));
    const { RESTAURANTS, FOOD_ITEMS, REVIEWS } = window.FreshBiteData;
    const restaurant = RESTAURANTS.find((r) => r.id === restId) || RESTAURANTS[0];
    const items = FOOD_ITEMS.filter((f) => f.restaurantId === restaurant.id);

    headerEl.innerHTML = `
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));">
        <img src="${restaurant.coverImage}" alt="${restaurant.name}" style="width:100%; height:240px; object-fit:cover;">
        <div class="card-body" style="display:flex; flex-direction:column; justify-content:center;">
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
            <span class="badge ${restaurant.isOpen ? "badge-success" : "badge-dark"}">${restaurant.isOpen ? "Open" : "Closed"}</span>
            <span class="badge"><i class="bi bi-star-fill text-primary" aria-hidden="true"></i> ${restaurant.rating.toFixed(1)} (${restaurant.reviewCount} reviews)</span>
            <span class="badge">~${restaurant.deliveryTimeMin} min</span>
          </div>
          <h1 style="font-size:1.6rem; margin-bottom:6px;">${restaurant.name}</h1>
          <p class="text-muted" style="margin-bottom:8px;">${restaurant.cuisine} • ${restaurant.addressLabel}</p>
          <p style="margin:0;">${restaurant.description}</p>
        </div>
      </div>
    `;

    const categories = ["All", ...new Set(items.map((i) => i.category))];
    const catEl = document.getElementById("rest-menu-categories");
    const searchEl = document.getElementById("rest-menu-search");
    const gridEl = document.getElementById("rest-menu-grid");
    const emptyEl = document.getElementById("rest-menu-empty");
    let activeCategory = "All";

    function renderMenu() {
      const q = searchEl.value.trim().toLowerCase();
      catEl.querySelectorAll(".mood-chip").forEach((b) => {
        b.classList.toggle("is-selected", b.dataset.cat === activeCategory);
      });
      const filtered = items.filter((item) => {
        if (activeCategory !== "All" && item.category !== activeCategory) return false;
        if (q && !`${item.name} ${item.description}`.toLowerCase().includes(q)) return false;
        return true;
      });
      gridEl.innerHTML = "";
      emptyEl.hidden = filtered.length > 0;
      filtered.forEach((item) => gridEl.appendChild(createFoodCard(item)));
    }

    catEl.innerHTML = "";
    categories.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mood-chip";
      btn.dataset.cat = c;
      btn.textContent = c;
      btn.addEventListener("click", () => {
        activeCategory = c;
        renderMenu();
      });
      catEl.appendChild(btn);
    });
    searchEl.addEventListener("input", renderMenu);
    renderMenu();

    const revEl = document.getElementById("rest-detail-reviews");
    const matchedReviews = REVIEWS.filter((rv) => rv.restaurantName === restaurant.name);
    const list = matchedReviews.length ? matchedReviews : REVIEWS.slice(0, 2);
    list.forEach((rv) => {
      const card = document.createElement("article");
      card.className = "card card-body";
      card.innerHTML = `<strong>${rv.customerName} • ${rv.rating}.0/5</strong><p class="text-muted" style="margin:6px 0 0;">"${rv.comment}"</p>`;
      revEl.appendChild(card);
    });
  }

  function renderFoodDetail() {
    const container = document.getElementById("food-detail-container");
    if (!container) return;

    const section = document.querySelector("[data-food-id]");
    const foodId = Number(section.getAttribute("data-food-id"));
    const { FOOD_ITEMS, RESTAURANTS } = window.FreshBiteData;
    const item = FOOD_ITEMS.find((f) => f.id === foodId) || FOOD_ITEMS[0];
    const restaurant = RESTAURANTS.find((r) => r.id === item.restaurantId);

    const backLink = document.getElementById("food-back-link");
    if (backLink && restaurant) {
      backLink.href = `/restaurants/${restaurant.id}`;
      backLink.innerHTML = `<i class="bi bi-arrow-left" aria-hidden="true"></i> Back to ${restaurant.name}`;
    }

    const allergens = item.allergens && item.allergens.length ? item.allergens.join(", ") : "Not provided";
    const ingredients = item.ingredients && item.ingredients.length ? item.ingredients.join(", ") : "Not provided";

    container.innerHTML = `
      <article class="card" style="overflow:hidden;">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));">
          <img src="${item.image}" alt="${item.name}" style="width:100%; height:100%; min-height:280px; max-height:440px; object-fit:cover;">
          <div class="card-body" style="padding:24px;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:10px;">
              <span class="diet-dot diet-dot--${item.diet_type}"></span>
              <span class="badge">${dietLabel(item.diet_type)}</span>
              <span class="badge">${item.spiceLevel} Spice</span>
              <span class="badge ${item.isAvailable ? "badge-success" : "badge-dark"}">${item.isAvailable ? "Available" : "Unavailable"}</span>
            </div>
            <h1 style="font-size:1.65rem; margin-bottom:6px;">${item.name}</h1>
            <p class="text-muted" style="margin-bottom:12px;">${restaurant ? restaurant.name + " • " + restaurant.locality : ""}</p>
            <p>${item.description}</p>

            <div style="background:var(--color-cream); border:1px solid var(--color-border); border-radius:8px; padding:12px; margin-bottom:16px; font-size:0.875rem;">
              <div><strong>Ingredients:</strong> ${ingredients}</div>
              <div style="margin-top:4px;"><strong>Allergens:</strong> ${allergens} <span class="text-muted">(Source: Sample menu)</span></div>
              <div style="margin-top:4px;"><strong>Nutrition (approx.):</strong> ${item.nutrition.calories} kcal • ${item.nutrition.protein_g}g protein</div>
            </div>

            <div id="food-options-box" style="margin-bottom:16px;"></div>

            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding-top:12px; border-top:1px solid var(--color-border);">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="form-label" style="margin:0;">Quantity:</span>
                <button type="button" class="btn btn-outline btn-sm" id="food-qty-minus">-</button>
                <strong id="food-qty-val" style="min-width:24px; text-align:center;">1</strong>
                <button type="button" class="btn btn-outline btn-sm" id="food-qty-plus">+</button>
              </div>
              <button type="button" class="btn btn-primary btn-lg" id="food-add-btn" ${item.isAvailable ? "" : "disabled"}>
                Add to Cart • <span id="food-total-price">Rs ${item.price.toFixed(2)}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;

    const optsBox = document.getElementById("food-options-box");
    if (item.options && item.options.length) {
      optsBox.innerHTML = `<strong style="display:block; margin-bottom:8px; font-size:0.9rem;">Customizations &amp; Toppings</strong>`;
      item.options.forEach((opt) => {
        const lbl = document.createElement("label");
        lbl.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px 10px; border:1px solid var(--color-border); border-radius:8px; margin-bottom:6px; cursor:pointer; font-size:0.875rem;";
        lbl.innerHTML = `<span><input type="checkbox" data-opt-id="${opt.id}"> <strong>${opt.name}</strong> <span class="text-muted">(${opt.group})</span></span><span>+ Rs ${opt.extraPrice}</span>`;
        optsBox.appendChild(lbl);
      });
    }

    let qty = 1;
    function getSelectedOptions() {
      const checkedIds = Array.from(optsBox.querySelectorAll("input:checked")).map((cb) =>
        cb.getAttribute("data-opt-id")
      );
      return (item.options || []).filter((o) => checkedIds.includes(o.id));
    }
    function updatePrice() {
      const extra = getSelectedOptions().reduce((s, o) => s + o.extraPrice, 0);
      const total = (item.price + extra) * qty;
      document.getElementById("food-qty-val").textContent = String(qty);
      document.getElementById("food-total-price").textContent = `Rs ${total.toFixed(2)}`;
    }

    optsBox.addEventListener("change", updatePrice);
    document.getElementById("food-qty-minus").addEventListener("click", () => {
      if (qty > 1) { qty -= 1; updatePrice(); }
    });
    document.getElementById("food-qty-plus").addEventListener("click", () => {
      qty += 1; updatePrice();
    });
    document.getElementById("food-add-btn").addEventListener("click", () => {
      window.FreshBiteCart.addItem(item.id, qty, getSelectedOptions());
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHomepage();
    renderRestaurantsListing();
    renderRestaurantDetail();
    renderFoodDetail();
  });

  return {
    dietLabel,
    createRestaurantCard,
    createFoodCard
  };
})();
