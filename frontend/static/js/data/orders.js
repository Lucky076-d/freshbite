/* Fictional orders, restaurant inventory, and delivery requests (Phase 1 sample data).
 * Schema-aligned order statuses:
 * placed | accepted | rejected | preparing | ready | picked_up | delivered | cancelled
 */
window.FreshBiteData = window.FreshBiteData || {};

window.FreshBiteData.SAMPLE_ORDERS = [
  {
    id: 5001,
    customerName: "Ananya Joshi (Sample)",
    restaurantId: 1,
    restaurantName: "Kumaon Hearth Kitchen",
    pickupLocality: "Nainital Road, Haldwani (Sample data)",
    deliveryLocality: "Heera Nagar, Haldwani (Sample data)",
    fullDeliveryAddress: "Flat 204, Shivalik Residency, Lane 3, Heera Nagar, Haldwani - 263139 (Sample data)",
    status: "preparing",
    itemsSummary: "1x Kumaoni Deluxe Veg Thali, 1x Butter Naan Upgrade",
    subtotal: 279,
    discount: 50,
    tax: 11.45,
    deliveryFee: 30,
    total: 270.45,
    paymentMethod: "COD (Demo)",
    etaMin: 22,
    placedAt: "12:35 PM (Sample)",
    partner: {
      name: "Vikram Negi (Sample)",
      vehicle: "Scooter • UK-04-XX-0000 (Sample)",
      rating: 4.8
    }
  },
  {
    id: 5002,
    customerName: "Rohan Bisht (Sample)",
    restaurantId: 2,
    restaurantName: "Misty Pine Momos & Bowls",
    pickupLocality: "Tikonia, Haldwani (Sample data)",
    deliveryLocality: "Mukhani, Haldwani (Sample data)",
    fullDeliveryAddress: "House 18, Pine View Colony, Mukhani, Haldwani - 263139 (Sample data)",
    status: "placed",
    itemsSummary: "2x Himalayan Tandoori Paneer Momos (8 pcs)",
    subtotal: 358,
    discount: 35.8,
    tax: 16.11,
    deliveryFee: 30,
    total: 368.31,
    paymentMethod: "Demo Online Payment",
    etaMin: 25,
    placedAt: "12:48 PM (Sample)",
    partner: null
  },
  {
    id: 5003,
    customerName: "Meera Pant (Sample)",
    restaurantId: 5,
    restaurantName: "Cedar Spice South Cafe",
    pickupLocality: "Heera Nagar, Haldwani (Sample data)",
    deliveryLocality: "Kaladhungi Road, Haldwani (Sample data)",
    fullDeliveryAddress: "Block B-7, Green Enclave, Kaladhungi Road, Haldwani - 263139 (Sample data)",
    status: "delivered",
    itemsSummary: "2x Ghee Roast Masala Dosa",
    subtotal: 298,
    discount: 50,
    tax: 12.4,
    deliveryFee: 30,
    total: 290.4,
    paymentMethod: "COD (Demo)",
    etaMin: 0,
    placedAt: "Yesterday, 7:40 PM (Sample)",
    partner: {
      name: "Deepak Rawat (Sample)",
      vehicle: "Bike • UK-04-YY-0000 (Sample)",
      rating: 4.9
    }
  }
];

window.FreshBiteData.RESTAURANT_INVENTORY = [
  { id: 1, ingredient: "Cottage Cheese (Paneer)", qty: 4.5, unit: "kg", threshold: 5.0, expiry: "2026-12-16" },
  { id: 2, ingredient: "Basmati Rice (Aged)", qty: 32.0, unit: "kg", threshold: 10.0, expiry: "2027-03-01" },
  { id: 3, ingredient: "Refined Wheat Flour", qty: 3.0, unit: "kg", threshold: 5.0, expiry: "2027-01-15" },
  { id: 4, ingredient: "Fresh Cream & Butter", qty: 6.2, unit: "kg", threshold: 3.0, expiry: "2026-12-18" },
  { id: 5, ingredient: "Whole Spices Mix", qty: 1.8, unit: "kg", threshold: 2.0, expiry: "2027-04-10" }
];

window.FreshBiteData.DELIVERY_REQUESTS = [
  {
    id: 901,
    orderId: 5004,
    restaurantName: "Misty Pine Momos & Bowls",
    pickupLocality: "Tikonia, Haldwani (Sample data)",
    dropoffLocality: "Rampur Road, Haldwani (Sample data)",
    fullCustomerAddress: "Flat 102, Maple Heights, Rampur Road, Haldwani - 263139 (Sample data)",
    customerLabel: "Priya Kandpal (Sample)",
    distanceKm: 3.4,
    earningRs: 55,
    status: "pending"
  },
  {
    id: 902,
    orderId: 5005,
    restaurantName: "Saffron Handi House",
    pickupLocality: "Mukhani, Haldwani (Sample data)",
    dropoffLocality: "Bareilly Road, Haldwani (Sample data)",
    fullCustomerAddress: "House 44, Shanti Vihar, Bareilly Road, Haldwani - 263139 (Sample data)",
    customerLabel: "Siddharth Bora (Sample)",
    distanceKm: 4.1,
    earningRs: 65,
    status: "pending"
  }
];

window.FreshBiteData.DELIVERY_FEEDBACK = [
  { id: 1, orderId: 5003, rating: 5, note: "Polite handover and food arrived warm.", date: "Yesterday (Sample)" },
  { id: 2, orderId: 4998, rating: 5, note: "Quick pickup near Nainital Road.", date: "2 days ago (Sample)" }
];
