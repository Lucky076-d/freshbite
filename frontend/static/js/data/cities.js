/* Configurable city and locality dataset for FreshBite (Phase 1 sample data).
 * New cities can be appended here without changing UI templates or JS logic.
 */
window.FreshBiteData = window.FreshBiteData || {};

window.FreshBiteData.CITIES_CONFIG = {
  defaultCitySlug: "haldwani",
  cities: [
    {
      id: 1,
      slug: "haldwani",
      name: "Haldwani",
      district: "Nainital",
      state: "Uttarakhand",
      country: "India",
      defaultPincode: "263139",
      deliveryFee: 30,
      isSample: true,
      localities: [
        { name: "Nainital Road", pincode: "263139", etaMin: 22 },
        { name: "Kaladhungi Road", pincode: "263139", etaMin: 25 },
        { name: "Rampur Road", pincode: "263139", etaMin: 26 },
        { name: "Bareilly Road", pincode: "263139", etaMin: 28 },
        { name: "Mukhani", pincode: "263139", etaMin: 24 },
        { name: "Tikonia", pincode: "263139", etaMin: 20 },
        { name: "Kusumkhera", pincode: "263139", etaMin: 27 },
        { name: "Heera Nagar", pincode: "263139", etaMin: 21 }
      ]
    }
  ],
  sampleAddresses: [
    {
      id: "addr-1",
      label: "Home (Sample data)",
      house: "Flat 204, Shivalik Residency",
      street: "Lane 3, Near Central Park",
      locality: "Heera Nagar",
      landmark: "Opposite Community Hall (Sample data)",
      pincode: "263139",
      citySlug: "haldwani",
      cityName: "Haldwani",
      isDefault: true
    },
    {
      id: "addr-2",
      label: "Work (Sample data)",
      house: "Office 12, Kumaon Trade Plaza",
      street: "Main Highway Stretch",
      locality: "Nainital Road",
      landmark: "Near Bus Stand Crossing (Sample data)",
      pincode: "263139",
      citySlug: "haldwani",
      cityName: "Haldwani",
      isDefault: false
    }
  ]
};
