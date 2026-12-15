/* Shared cart logic, single-restaurant guard modal, coupon rules, and math helpers.
 * Calculation rules:
 * - FRESH10: 10% off up to Rs 80, minimum subtotal Rs 299
 * - WELCOME50: Rs 50 off, minimum subtotal Rs 199
 * - tax = 5% of (subtotal - discount), rounded to 2 decimals
 * - deliveryFee = Rs 30 (sample) when cart is non-empty
 * - total = round(subtotal - discount + tax + deliveryFee, 2)
 */
window.FreshBiteCart = (function () {
  const DELIVERY_FEE = 30;
  const TAX_RATE = 0.05;

  let pendingAddition = null;

  function round2(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function evaluateCoupon(code, subtotal) {
    const clean = (code || "").trim().toUpperCase();
    if (!clean) {
      return { valid: false, code: "", discount: 0, message: "" };
    }
    if (clean === "FRESH10") {
      if (subtotal < 299) {
        return {
          valid: false,
          code: clean,
          discount: 0,
          message: "FRESH10 requires a minimum subtotal of Rs 299."
        };
      }
      const discount = Math.min(round2(subtotal * 0.1), 80);
      return {
        valid: true,
        code: clean,
        discount,
        message: "FRESH10 applied (10% off up to Rs 80)."
      };
    }
    if (clean === "WELCOME50") {
      if (subtotal < 199) {
        return {
          valid: false,
          code: clean,
          discount: 0,
          message: "WELCOME50 requires a minimum subtotal of Rs 199."
        };
      }
      return {
        valid: true,
        code: clean,
        discount: 50,
        message: "WELCOME50 applied (Rs 50 off)."
      };
    }
    return {
      valid: false,
      code: clean,
      discount: 0,
      message: "Invalid demo coupon. Try FRESH10 or WELCOME50."
    };
  }

  function calculateTotals(subtotal, couponCode) {
    const safeSubtotal = round2(Math.max(0, subtotal));
    if (safeSubtotal === 0) {
      return {
        subtotal: 0,
        discount: 0,
        tax: 0,
        deliveryFee: 0,
        total: 0,
        couponResult: { valid: false, code: "", discount: 0, message: "" }
      };
    }
    const couponResult = evaluateCoupon(couponCode, safeSubtotal);
    const discount = couponResult.valid ? couponResult.discount : 0;
    const taxable = Math.max(0, safeSubtotal - discount);
    const tax = round2(taxable * TAX_RATE);
    const total = round2(taxable + tax + DELIVERY_FEE);
    return {
      subtotal: safeSubtotal,
      discount,
      tax,
      deliveryFee: DELIVERY_FEE,
      total,
      couponResult
    };
  }

  function getCartTotals() {
    const cart = window.FreshBiteState.getCart();
    const subtotal = cart.items.reduce(
      (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
      0
    );
    return calculateTotals(subtotal, cart.couponCode);
  }

  function commitAddItem(foodItem, quantity, selectedOptions) {
    const cart = window.FreshBiteState.getCart();
    const restaurant = window.FreshBiteData.RESTAURANTS.find(
      (r) => r.id === foodItem.restaurantId
    );
    const options = Array.isArray(selectedOptions) ? selectedOptions : [];
    const optionsExtra = options.reduce((s, o) => s + Number(o.extraPrice || 0), 0);
    const unitPrice = round2(Number(foodItem.price) + optionsExtra);
    const optionKey = options.map((o) => o.id).sort().join(",");

    const nextCart =
      cart.restaurantId && cart.restaurantId !== foodItem.restaurantId
        ? {
            restaurantId: foodItem.restaurantId,
            restaurantName: restaurant ? restaurant.name : "Restaurant",
            items: [],
            couponCode: "",
            instructions: ""
          }
        : cart;

    nextCart.restaurantId = foodItem.restaurantId;
    nextCart.restaurantName = restaurant ? restaurant.name : nextCart.restaurantName;

    const existing = nextCart.items.find(
      (i) => i.foodId === foodItem.id && (i.optionKey || "") === optionKey
    );
    if (existing) {
      existing.quantity += quantity;
    } else {
      nextCart.items.push({
        foodId: foodItem.id,
        name: foodItem.name,
        diet_type: foodItem.diet_type,
        unitPrice,
        quantity,
        optionKey,
        optionNames: options.map((o) => o.name),
        image: foodItem.image
      });
    }
    window.FreshBiteState.saveCart(nextCart);
    window.FreshBiteUI.showToast(`Added ${foodItem.name} to cart`, "success");
  }

  function addItem(foodId, quantity, selectedOptions) {
    const qty = Math.max(1, Number(quantity) || 1);
    const food = window.FreshBiteData.FOOD_ITEMS.find((f) => f.id === Number(foodId));
    if (!food || !food.isAvailable) {
      window.FreshBiteUI.showToast("This item is currently unavailable in sample data.");
      return;
    }
    const cart = window.FreshBiteState.getCart();
    if (
      cart.items.length > 0 &&
      cart.restaurantId &&
      cart.restaurantId !== food.restaurantId
    ) {
      pendingAddition = { food, qty, selectedOptions };
      const msgEl = document.getElementById("fb-replace-cart-message");
      const newRest = window.FreshBiteData.RESTAURANTS.find((r) => r.id === food.restaurantId);
      if (msgEl) {
        msgEl.textContent = `Your cart contains items from ${cart.restaurantName}. Replace your cart with ${food.name} from ${newRest ? newRest.name : "this restaurant"}?`;
      }
      window.FreshBiteUI.openModal("fb-replace-cart-modal");
      return;
    }
    commitAddItem(food, qty, selectedOptions);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const confirmBtn = document.getElementById("fb-replace-cart-confirm");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        if (pendingAddition) {
          commitAddItem(
            pendingAddition.food,
            pendingAddition.qty,
            pendingAddition.selectedOptions
          );
          pendingAddition = null;
        }
        window.FreshBiteUI.closeModal("fb-replace-cart-modal");
      });
    }
  });

  return {
    DELIVERY_FEE,
    evaluateCoupon,
    calculateTotals,
    getCartTotals,
    addItem
  };
})();
