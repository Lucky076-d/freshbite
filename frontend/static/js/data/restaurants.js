/* Fictional restaurants, categories, and menu items (Phase 1 sample data).
 * Uses schema-aligned enum values:
 * - diet_type: "veg" | "non_veg" | "vegan" | "egg"
 * - spice_level ("taste" tag): "Mild" | "Medium" | "Spicy"
 */
window.FreshBiteData = window.FreshBiteData || {};

window.FreshBiteData.CUISINES = [
  { id: "north-indian", name: "North Indian", icon: "bi-fire", countLabel: "4 kitchens" },
  { id: "himalayan", name: "Himalayan & Momos", icon: "bi-cup-hot", countLabel: "3 kitchens" },
  { id: "south-indian", name: "South Indian", icon: "bi-brightness-high", countLabel: "2 kitchens" },
  { id: "biryani", name: "Biryani & Bowls", icon: "bi-award", countLabel: "3 kitchens" },
  { id: "pizza", name: "Wood-Fired & Cafe", icon: "bi-shop", countLabel: "2 kitchens" },
  { id: "healthy", name: "Wholesome Thalis", icon: "bi-heart-pulse", countLabel: "3 kitchens" }
];

window.FreshBiteData.RESTAURANTS = [
  {
    id: 1,
    name: "Kumaon Hearth Kitchen",
    cuisine: "North Indian",
    cuisines: ["North Indian", "Wholesome Thalis"],
    locality: "Nainital Road",
    citySlug: "haldwani",
    addressLabel: "Nainital Road, Haldwani (Sample data)",
    rating: 4.7,
    reviewCount: 340,
    popularityScore: 96,
    deliveryTimeMin: 24,
    priceLevel: 2,
    priceForTwo: 420,
    dietOptions: ["veg", "non_veg"],
    isOpen: true,
    image: "/static/images/dish-thali.jpg",
    coverImage: "/static/images/restaurant-bistro.jpg",
    description: "Warm, home-style North Indian and Uttarakhandi platters prepared fresh to order.",
    tags: ["Top Rated", "Fast Prep"]
  },
  {
    id: 2,
    name: "Misty Pine Momos & Bowls",
    cuisine: "Himalayan & Momos",
    cuisines: ["Himalayan & Momos", "North Indian"],
    locality: "Tikonia",
    citySlug: "haldwani",
    addressLabel: "Tikonia, Haldwani (Sample data)",
    rating: 4.8,
    reviewCount: 512,
    popularityScore: 99,
    deliveryTimeMin: 20,
    priceLevel: 1,
    priceForTwo: 280,
    dietOptions: ["veg", "non_veg", "vegan"],
    isOpen: true,
    image: "/static/images/dish-momos.jpg",
    coverImage: "/static/images/dish-momos.jpg",
    description: "Steamed, pan-tossed, and tandoori dumplings paired with roasted tomato-sesame chutney.",
    tags: ["Bestseller", "Budget Friendly"]
  },
  {
    id: 3,
    name: "Saffron Handi House",
    cuisine: "Biryani & Bowls",
    cuisines: ["Biryani & Bowls", "North Indian"],
    locality: "Mukhani",
    citySlug: "haldwani",
    addressLabel: "Mukhani, Haldwani (Sample data)",
    rating: 4.6,
    reviewCount: 275,
    popularityScore: 91,
    deliveryTimeMin: 28,
    priceLevel: 2,
    priceForTwo: 480,
    dietOptions: ["veg", "non_veg", "egg"],
    isOpen: true,
    image: "/static/images/dish-biryani.jpg",
    coverImage: "/static/images/dish-biryani.jpg",
    description: "Slow-cooked aromatic rice bowls sealed in clay pots with mint raita and roasted cashews.",
    tags: ["Chef Special"]
  },
  {
    id: 4,
    name: "Deodar Oven Bistro",
    cuisine: "Wood-Fired & Cafe",
    cuisines: ["Wood-Fired & Cafe"],
    locality: "Kaladhungi Road",
    citySlug: "haldwani",
    addressLabel: "Kaladhungi Road, Haldwani (Sample data)",
    rating: 4.5,
    reviewCount: 198,
    popularityScore: 86,
    deliveryTimeMin: 30,
    priceLevel: 3,
    priceForTwo: 620,
    dietOptions: ["veg", "vegan"],
    isOpen: true,
    image: "/static/images/dish-pizza.svg",
    coverImage: "/static/images/restaurant-bistro.jpg",
    description: "Hand-stretched sourdough flatbreads, herb roasted veggies, and cafe beverages.",
    tags: ["Pure Veg"]
  },
  {
    id: 5,
    name: "Cedar Spice South Cafe",
    cuisine: "South Indian",
    cuisines: ["South Indian", "Wholesome Thalis"],
    locality: "Heera Nagar",
    citySlug: "haldwani",
    addressLabel: "Heera Nagar, Haldwani (Sample data)",
    rating: 4.6,
    reviewCount: 224,
    popularityScore: 89,
    deliveryTimeMin: 22,
    priceLevel: 1,
    priceForTwo: 260,
    dietOptions: ["veg", "vegan"],
    isOpen: true,
    image: "/static/images/dish-dosa.jpg",
    coverImage: "/static/images/dish-dosa.jpg",
    description: "Crisp fermented dosas, fluffy idlis, and filter coffee served fresh all day.",
    tags: ["Pure Veg", "Light & Crisp"]
  },
  {
    id: 6,
    name: "Terai Spice Route",
    cuisine: "North Indian",
    cuisines: ["North Indian", "Biryani & Bowls"],
    locality: "Kusumkhera",
    citySlug: "haldwani",
    addressLabel: "Kusumkhera, Haldwani (Sample data)",
    rating: 4.2,
    reviewCount: 142,
    popularityScore: 78,
    deliveryTimeMin: 35,
    priceLevel: 2,
    priceForTwo: 450,
    dietOptions: ["veg", "non_veg", "egg"],
    isOpen: false,
    image: "/static/images/hero-feast.jpg",
    coverImage: "/static/images/restaurant-bistro.jpg",
    description: "Classic curries, tandoor breads, and evening family meal combos (currently closed in sample data).",
    tags: ["Reopens 6:30 PM"]
  }
];

window.FreshBiteData.FOOD_ITEMS = [
  {
    id: 101,
    restaurantId: 1,
    category: "Signature Thalis",
    name: "Kumaoni Deluxe Veg Thali",
    description: "Slow-simmered dal, paneer masala, seasonal mountain greens, jeera rice, 2 tandoori rotis, salad, and sweet.",
    price: 249,
    diet_type: "veg",
    spiceLevel: "Medium",
    moods: ["Comfort", "Family Feast"],
    prepTimeMin: 20,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/dish-thali.jpg",
    ingredients: ["Cottage cheese", "Yellow lentils", "Whole wheat flour", "Basmati rice", "Ghee", "Cumin"],
    allergens: ["Dairy", "Gluten"],
    nutrition: { calories: 640, protein_g: 22, carbs_g: 78, fat_g: 24 },
    options: [
      { id: "opt-1", group: "Bread Choice", name: "Butter Naan Upgrade", extraPrice: 30 },
      { id: "opt-2", group: "Add-on", name: "Extra Sweet Gulab Jamun", extraPrice: 40 }
    ]
  },
  {
    id: 102,
    restaurantId: 1,
    category: "Curries & Combos",
    name: "Smoked Butter Chicken Bowl",
    description: "Char-grilled chicken simmered in velvety tomato-fenugreek gravy served over fragrant basmati rice.",
    price: 289,
    diet_type: "non_veg",
    spiceLevel: "Mild",
    moods: ["Comfort", "Celebration"],
    prepTimeMin: 22,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/hero-feast.jpg",
    ingredients: ["Chicken", "Tomato puree", "Butter", "Cream", "Kasuri methi", "Basmati rice"],
    allergens: ["Dairy"],
    nutrition: { calories: 710, protein_g: 36, carbs_g: 62, fat_g: 31 },
    options: [
      { id: "opt-3", group: "Portion", name: "Extra Chicken", extraPrice: 60 },
      { id: "opt-4", group: "Side", name: "Garlic Naan (1 pc)", extraPrice: 45 }
    ]
  },
  {
    id: 103,
    restaurantId: 2,
    category: "Steamed & Tandoori Momos",
    name: "Himalayan Tandoori Paneer Momos (8 pcs)",
    description: "Crisp clay-oven roasted dumplings tossed in spiced yogurt marinade with signature roasted chili chutney.",
    price: 179,
    diet_type: "veg",
    spiceLevel: "Spicy",
    moods: ["Craving Crunch", "Rainy Evening"],
    prepTimeMin: 16,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/dish-momos.jpg",
    ingredients: ["Paneer", "Cabbage", "Carrot", "Refined flour", "Roasted red chili", "Sesame"],
    allergens: ["Gluten", "Dairy", "Sesame"],
    nutrition: { calories: 430, protein_g: 16, carbs_g: 52, fat_g: 17 },
    options: [
      { id: "opt-5", group: "Dip", name: "Extra Roasted Chili Chutney", extraPrice: 20 },
      { id: "opt-6", group: "Topping", name: "Melted Cheese Drizzle", extraPrice: 35 }
    ]
  },
  {
    id: 104,
    restaurantId: 2,
    category: "Steamed & Tandoori Momos",
    name: "Classic Steamed Veggie Momos (8 pcs)",
    description: "Thin pleated wrappers filled with ginger-garlic minced seasonal vegetables and herbs.",
    price: 129,
    diet_type: "vegan",
    spiceLevel: "Medium",
    moods: ["Light & Fresh", "Budget Bite"],
    prepTimeMin: 14,
    isAvailable: true,
    isPopular: false,
    image: "/static/images/dish-momos.jpg",
    ingredients: ["Cabbage", "Carrot", "Spring onion", "Ginger", "Garlic", "Wheat wrapper"],
    allergens: ["Gluten"],
    nutrition: { calories: 310, protein_g: 9, carbs_g: 54, fat_g: 6 },
    options: [
      { id: "opt-7", group: "Dip", name: "Clear Veg Broth Cup", extraPrice: 30 }
    ]
  },
  {
    id: 105,
    restaurantId: 3,
    category: "Clay-Pot Biryanis",
    name: "Saffron Subz Dum Biryani",
    description: "Long-grain basmati rice layered with saffron milk, spiced paneer, caramelized onions, and cashews.",
    price: 239,
    diet_type: "veg",
    spiceLevel: "Medium",
    moods: ["Celebration", "Comfort"],
    prepTimeMin: 24,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/dish-biryani.jpg",
    ingredients: ["Basmati rice", "Saffron", "Paneer", "Cashews", "Mint", "Whole spices"],
    allergens: ["Dairy", "Tree Nuts"],
    nutrition: { calories: 590, protein_g: 17, carbs_g: 76, fat_g: 22 },
    options: [
      { id: "opt-8", group: "Side", name: "Extra Cucumber Mint Raita", extraPrice: 30 },
      { id: "opt-9", group: "Spice", name: "Mirchi Ka Salan Side", extraPrice: 35 }
    ]
  },
  {
    id: 106,
    restaurantId: 3,
    category: "Clay-Pot Biryanis",
    name: "Hyderabadi Egg Roast Biryani",
    description: "Two masala-seared farm eggs nestled in aromatic dum rice with crispy birista and cooling raita.",
    price: 259,
    diet_type: "egg",
    spiceLevel: "Spicy",
    moods: ["Protein Boost", "Rainy Evening"],
    prepTimeMin: 22,
    isAvailable: true,
    isPopular: false,
    image: "/static/images/dish-biryani.jpg",
    ingredients: ["Basmati rice", "Eggs", "Fried onions", "Coriander", "Yogurt", "Spices"],
    allergens: ["Egg", "Dairy"],
    nutrition: { calories: 630, protein_g: 24, carbs_g: 72, fat_g: 25 },
    options: [
      { id: "opt-10", group: "Add-on", name: "Extra Masala Egg", extraPrice: 30 }
    ]
  },
  {
    id: 107,
    restaurantId: 4,
    category: "Wood-Fired Flatbreads",
    name: "Charred Paneer & Basil Flatbread",
    description: "24-hour fermented dough topped with San Marzano style tomato sauce, smoky paneer, and sweet basil.",
    price: 319,
    diet_type: "veg",
    spiceLevel: "Mild",
    moods: ["Celebration", "Craving Crunch"],
    prepTimeMin: 22,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/dish-pizza.svg",
    ingredients: ["Sourdough crust", "Tomato sauce", "Mozzarella", "Spiced paneer", "Fresh basil", "Olive oil"],
    allergens: ["Gluten", "Dairy"],
    nutrition: { calories: 680, protein_g: 25, carbs_g: 79, fat_g: 27 },
    options: [
      { id: "opt-11", group: "Crust", name: "Extra Mozzarella", extraPrice: 55 },
      { id: "opt-12", group: "Topping", name: "Jalapenos & Olives", extraPrice: 40 }
    ]
  },
  {
    id: 108,
    restaurantId: 5,
    category: "South Indian Classics",
    name: "Ghee Roast Masala Dosa",
    description: "Golden crisp rice-lentil crepe stuffed with spiced potato masala, served with coconut chutney and sambar.",
    price: 149,
    diet_type: "veg",
    spiceLevel: "Mild",
    moods: ["Light & Fresh", "Budget Bite"],
    prepTimeMin: 15,
    isAvailable: true,
    isPopular: true,
    image: "/static/images/dish-dosa.jpg",
    ingredients: ["Rice", "Urad dal", "Potato", "Mustard seeds", "Curry leaves", "Coconut"],
    allergens: ["Dairy"],
    nutrition: { calories: 410, protein_g: 10, carbs_g: 64, fat_g: 12 },
    options: [
      { id: "opt-13", group: "Style", name: "Vegan (Oil instead of Ghee)", extraPrice: 0 },
      { id: "opt-14", group: "Add-on", name: "Medu Vada (1 pc)", extraPrice: 45 }
    ]
  }
];

window.FreshBiteData.OFFERS = [
  {
    code: "FRESH10",
    title: "10% OFF up to Rs 80",
    subtitle: "Valid on sample orders of Rs 299 or more",
    minOrder: 299,
    type: "percent",
    value: 10,
    maxDiscount: 80
  },
  {
    code: "WELCOME50",
    title: "Flat Rs 50 OFF",
    subtitle: "Valid on sample orders of Rs 199 or more",
    minOrder: 199,
    type: "flat",
    value: 50,
    maxDiscount: 50
  }
];

window.FreshBiteData.REVIEWS = [
  {
    id: 1,
    customerName: "Ananya Joshi (Sample)",
    locality: "Heera Nagar, Haldwani",
    restaurantName: "Misty Pine Momos & Bowls",
    rating: 5,
    comment: "Hot tandoori momos arrived right on time near Nainital Road. Clear allergen labels helped a lot!"
  },
  {
    id: 2,
    customerName: "Rohan Bisht (Sample)",
    locality: "Mukhani, Haldwani",
    restaurantName: "Kumaon Hearth Kitchen",
    rating: 5,
    comment: "The deluxe veg thali feels like home cooking, and the coupon discount calculation is super transparent."
  },
  {
    id: 3,
    customerName: "Meera Pant (Sample)",
    locality: "Tikonia, Haldwani",
    restaurantName: "Cedar Spice South Cafe",
    rating: 4,
    comment: "Crisp masala dosa and generous sambar portion. Love the clean, calm layout."
  }
];
