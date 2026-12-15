/* Admin dashboard analytics and management sample data (Phase 1). */
window.FreshBiteData = window.FreshBiteData || {};

window.FreshBiteData.ADMIN_DATA = {
  kpis: {
    totalUsers: 1420,
    totalRestaurants: 28,
    totalPartners: 46,
    totalOrders: 3890,
    totalRevenueRs: 948500
  },
  revenueSeries: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [98400, 112000, 105600, 128400, 154200, 189500, 160400]
  },
  peakHoursSeries: {
    labels: ["9 AM", "12 PM", "3 PM", "6 PM", "8 PM", "10 PM"],
    values: [42, 165, 78, 124, 240, 115]
  },
  haldwaniAreaDemand: {
    labels: [
      "Nainital Road",
      "Tikonia",
      "Mukhani",
      "Heera Nagar",
      "Kaladhungi Road",
      "Kusumkhera",
      "Rampur Road",
      "Bareilly Road"
    ],
    orders: [310, 295, 260, 240, 215, 190, 175, 150]
  },
  customers: [
    { id: 1, name: "Ananya Joshi (Sample)", locality: "Heera Nagar", orders: 14, status: "active" },
    { id: 2, name: "Rohan Bisht (Sample)", locality: "Mukhani", orders: 9, status: "active" },
    { id: 3, name: "Meera Pant (Sample)", locality: "Kaladhungi Road", orders: 11, status: "active" }
  ],
  partners: [
    { id: 1, name: "Vikram Negi (Sample)", vehicle: "Scooter", city: "Haldwani", status: "approved", online: true },
    { id: 2, name: "Deepak Rawat (Sample)", vehicle: "Bike", city: "Haldwani", status: "approved", online: true },
    { id: 3, name: "Karan Mehra (Sample)", vehicle: "Bicycle", city: "Haldwani", status: "pending", online: false }
  ],
  complaints: [
    { id: "CMP-101", user: "Ananya Joshi (Sample)", orderId: 4994, subject: "Missing extra chutney cup", status: "open" },
    { id: "CMP-102", user: "Rohan Bisht (Sample)", orderId: 4989, subject: "Coupon clarification", status: "resolved" }
  ]
};
