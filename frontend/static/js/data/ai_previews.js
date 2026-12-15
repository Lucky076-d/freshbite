/* Prepared sample AI preview datasets (Phase 1 Demo, not real AI). */
window.FreshBiteData = window.FreshBiteData || {};

window.FreshBiteData.AI_PREVIEWS = {
  moodOptions: [
    {
      key: "Comfort",
      label: "Comfort & Warm",
      summary: "Rich homestyle platters and slow-cooked bowls (Sample demo).",
      itemIds: [101, 102, 105]
    },
    {
      key: "Craving Crunch",
      label: "Craving Crunch",
      summary: "Tandoori momos and crisp wood-fired flatbreads (Sample demo).",
      itemIds: [103, 107]
    },
    {
      key: "Light & Fresh",
      label: "Light & Fresh",
      summary: "Steamed dumplings and crisp fermented dosas (Sample demo).",
      itemIds: [104, 108]
    },
    {
      key: "Rainy Evening",
      label: "Rainy Evening",
      summary: "Spicy tandoori bites and spiced dum biryani (Sample demo).",
      itemIds: [103, 106]
    },
    {
      key: "Budget Bite",
      label: "Budget Bite",
      summary: "Filling picks under Rs 160 in Haldwani sample menus.",
      itemIds: [104, 108]
    }
  ],
  personalizedSets: [
    { label: "Based on sample vegetarian orders", itemIds: [101, 103, 105] },
    { label: "Quick prep under 20 min (Sample)", itemIds: [103, 104, 108] }
  ],
  chatbotReplies: {
    "budget": "Demo Assistant: For a Rs 200 budget, try Classic Steamed Veggie Momos (Rs 129) or Ghee Roast Masala Dosa (Rs 149). (Demo response, not real AI.)",
    "haldwani": "Demo Assistant: Sample kitchens cover Nainital Road, Tikonia, Mukhani, Kaladhungi Road, Heera Nagar, Rampur Road, Bareilly Road, and Kusumkhera.",
    "coupon": "Demo Assistant: Try FRESH10 (10% off up to Rs 80 on Rs 299+) or WELCOME50 (Rs 50 off on Rs 199+) on the Cart page.",
    "veg": "Demo Assistant: Kumaoni Deluxe Veg Thali, Saffron Subz Dum Biryani, and Ghee Roast Masala Dosa are marked vegetarian in sample data."
  },
  voiceSamples: [
    { phrase: "Find vegetarian momos under Rs 200 near Tikonia", matchedItemIds: [103, 104] },
    { phrase: "Show quick South Indian breakfast in Heera Nagar", matchedItemIds: [108] },
    { phrase: "Suggest a festive biryani for dinner", matchedItemIds: [105, 106] }
  ]
};
