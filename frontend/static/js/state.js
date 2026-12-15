/* Central localStorage demo state manager with "freshbite_" prefix.
 * Handles missing or malformed storage safely and never stores passwords.
 */
window.FreshBiteState = (function () {
  const PREFIX = "freshbite_";

  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getSelectedLocation() {
    const cfg = window.FreshBiteData.CITIES_CONFIG;
    const saved = readJSON("location", null);
    if (saved && saved.citySlug && saved.locality) {
      return saved;
    }
    const defaultCity =
      cfg.cities.find((c) => c.slug === cfg.defaultCitySlug) || cfg.cities[0];
    return {
      citySlug: defaultCity.slug,
      cityName: defaultCity.name,
      locality: defaultCity.localities[0].name,
      pincode: defaultCity.defaultPincode
    };
  }

  function setSelectedLocation(loc) {
    writeJSON("location", loc);
    window.dispatchEvent(new CustomEvent("freshbite:location-changed", { detail: loc }));
  }

  function getAddresses() {
    const cfg = window.FreshBiteData.CITIES_CONFIG;
    const saved = readJSON("addresses", null);
    if (Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return cfg.sampleAddresses.slice();
  }

  function saveAddresses(addresses) {
    writeJSON("addresses", addresses);
  }

  function getCart() {
    const cart = readJSON("cart", null);
    if (
      cart &&
      typeof cart === "object" &&
      Array.isArray(cart.items)
    ) {
      return {
        restaurantId: cart.restaurantId || null,
        restaurantName: cart.restaurantName || "",
        items: cart.items,
        couponCode: cart.couponCode || "",
        instructions: cart.instructions || ""
      };
    }
    return {
      restaurantId: null,
      restaurantName: "",
      items: [],
      couponCode: "",
      instructions: ""
    };
  }

  function saveCart(cart) {
    writeJSON("cart", cart);
    window.dispatchEvent(new CustomEvent("freshbite:cart-changed", { detail: cart }));
  }

  function getProfile() {
    const saved = readJSON("profile", null);
    if (saved && typeof saved === "object") return saved;
    return {
      fullName: "Aarav Verma (Demo User)",
      email: "aarav.demo@freshbite.local",
      phone: "9876543210",
      dietaryPreference: "veg"
    };
  }

  function saveProfile(profile) {
    writeJSON("profile", profile);
  }

  function getFavourites() {
    const saved = readJSON("favourites", null);
    if (saved && Array.isArray(saved.restaurants) && Array.isArray(saved.foods)) {
      return saved;
    }
    return { restaurants: [1, 2], foods: [101, 103] };
  }

  function saveFavourites(favs) {
    writeJSON("favourites", favs);
  }

  function resetDemo() {
    try {
      const keysToDelete = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(PREFIX)) {
          keysToDelete.push(k);
        }
      }
      keysToDelete.forEach((k) => window.localStorage.removeItem(k));
    } catch (_err) {
      // Ignore storage errors in restricted environments
    }
    window.location.reload();
  }

  return {
    readJSON,
    writeJSON,
    getSelectedLocation,
    setSelectedLocation,
    getAddresses,
    saveAddresses,
    getCart,
    saveCart,
    getProfile,
    saveProfile,
    getFavourites,
    saveFavourites,
    resetDemo
  };
})();
