export type DepartmentId =
  | "men"
  | "women"
  | "footwear"
  | "wearables"
  | "accessories"
  | "electronics"
  | "home"
  | "deals";

export type ProductVisualKind =
  | "denim-jacket"
  | "sneakers"
  | "watch"
  | "tee-navy"
  | "tee-ivory"
  | "tee-blush"
  | "headphones"
  | "earphones"
  | "earbuds"
  | "wallet"
  | "sunglasses"
  | "cable"
  | "dress"
  | "blazer"
  | "loafers"
  | "kettle"
  | "lamp"
  | "tote"
  | "keyboard"
  | "charger"
  | "deals-badge";

export interface StorefrontProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  department: DepartmentId;
  price: number;
  originalPrice: number;
  deliveryMeta: string;
  visual: ProductVisualKind;
  watermark: string;
  description: string;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
}

export interface SubcategoryItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | "shirt"
    | "activity"
    | "layers"
    | "sparkles"
    | "shield"
    | "heart"
    | "watch"
    | "headphones"
    | "footprints"
    | "glasses"
    | "home"
    | "tag"
    | "laptop"
    | "briefcase";
  query: string;
}

export interface DepartmentDefinition {
  id: DepartmentId;
  label: string;
  shortLabel: string;
  subline: string;
  heading: string;
  iconName:
    | "shirt"
    | "sparkles"
    | "footprints"
    | "watch"
    | "glasses"
    | "headphones"
    | "home"
    | "tag";
  tileTint: string;
  featured: {
    eyebrow: string;
    title: string;
    startingPrice: number;
    tint: string;
    visual: ProductVisualKind;
    query: string;
  };
  subcategories: SubcategoryItem[];
  popularBrands: string[];
}

export interface MockUser {
  name: string;
  email: string;
  initials: string;
  deliveryPin: string;
  deliveryCity: string;
}

export const MOCK_USER: MockUser = {
  name: "Harsh Agarwal",
  email: "harsh@shopease.in",
  initials: "HA",
  deliveryPin: "560102",
  deliveryCity: "Bengaluru",
};

export const formatINR = (amount: number): string =>
  `₹${new Intl.NumberFormat("en-IN").format(Math.round(amount))}`;

export const DEPARTMENTS: DepartmentDefinition[] = [
  {
    id: "men",
    label: "Men",
    shortLabel: "Men",
    subline: "Shirts, tees, denim",
    heading: "Clothing and essentials",
    iconName: "shirt",
    tileTint: "#F3EEE3",
    featured: {
      eyebrow: "WINTER EDIT",
      title: "Denim jackets",
      startingPrice: 1999,
      tint: "#E7DAC3",
      visual: "denim-jacket",
      query: "denim",
    },
    subcategories: [
      { id: "men-shirts", title: "Shirts and tees", description: "Casual, formal, graphic", iconName: "shirt", query: "tee" },
      { id: "men-active", title: "Activewear", description: "Gym, running, yoga", iconName: "activity", query: "active" },
      { id: "men-denim", title: "Denim and trousers", description: "Slim, relaxed, chinos", iconName: "layers", query: "denim" },
      { id: "men-ethnic", title: "Ethnic wear", description: "Kurtas and festive sets", iconName: "sparkles", query: "linen" },
      { id: "men-jackets", title: "Jackets and hoodies", description: "Winter and all-season", iconName: "shield", query: "jacket" },
      { id: "men-inner", title: "Innerwear and sleep", description: "Comfort basics", iconName: "heart", query: "cotton" },
    ],
    popularBrands: ["Levi's", "H&M", "Puma", "Allen Solly", "Nike"],
  },
  {
    id: "women",
    label: "Women",
    shortLabel: "Women",
    subline: "Dresses, tops, ethnic",
    heading: "Tailored silhouettes",
    iconName: "sparkles",
    tileTint: "#F5E5E5",
    featured: {
      eyebrow: "SEASONAL CAPSULE",
      title: "Linen & silk edits",
      startingPrice: 2499,
      tint: "#EFDCCB",
      visual: "dress",
      query: "dress",
    },
    subcategories: [
      { id: "women-dresses", title: "Dresses and jumpsuits", description: "Daywear, midi, evening", iconName: "sparkles", query: "dress" },
      { id: "women-blazers", title: "Blazers and tailoring", description: "Structured, wool-blend", iconName: "briefcase", query: "blazer" },
      { id: "women-tops", title: "Tops and knitwear", description: "Silks, tees, cardigans", iconName: "shirt", query: "top" },
      { id: "women-ethnic", title: "Contemporary ethnic", description: "Chanderi, kurtas, drapes", iconName: "layers", query: "ethnic" },
      { id: "women-active", title: "Studio activewear", description: "Pilates, yoga, running", iconName: "activity", query: "active" },
      { id: "women-sleep", title: "Loungewear and sleep", description: "Modal and pure cotton", iconName: "heart", query: "lounge" },
    ],
    popularBrands: ["Zara", "Fabindia", "Mango", "Marks & Spencer", "And"],
  },
  {
    id: "footwear",
    label: "Footwear",
    shortLabel: "Footwear",
    subline: "Sneakers, formal, sandals",
    heading: "Crafted for every step",
    iconName: "footprints",
    tileTint: "#F4E5E2",
    featured: {
      eyebrow: "SIGNATURE RUN",
      title: "Cloud sneakers",
      startingPrice: 2199,
      tint: "#DCE4F0",
      visual: "sneakers",
      query: "sneakers",
    },
    subcategories: [
      { id: "fw-sneakers", title: "Everyday sneakers", description: "Cushioned, low-profile", iconName: "footprints", query: "sneakers" },
      { id: "fw-running", title: "Running shoes", description: "Marathon and track grip", iconName: "activity", query: "running" },
      { id: "fw-loafers", title: "Loafers and formals", description: "Suede, full-grain leather", iconName: "briefcase", query: "loafers" },
      { id: "fw-boots", title: "Chelsea and ankle boots", description: "All-weather stitched soles", iconName: "shield", query: "boots" },
      { id: "fw-sandals", title: "Slides and sandals", description: "Contoured footbed", iconName: "sparkles", query: "sandals" },
      { id: "fw-care", title: "Shoe care and trees", description: "Cedar trees, protectant", iconName: "layers", query: "care" },
    ],
    popularBrands: ["Nike", "Adidas", "New Balance", "Clarks", "Birkenstock"],
  },
  {
    id: "wearables",
    label: "Wearables",
    shortLabel: "Wearables",
    subline: "Watches and bands",
    heading: "Precision on the wrist",
    iconName: "watch",
    tileTint: "#EAE6EE",
    featured: {
      eyebrow: "AMOLED SERIES",
      title: "Chrono watches",
      startingPrice: 3999,
      tint: "#EFDCCB",
      visual: "watch",
      query: "watch",
    },
    subcategories: [
      { id: "wr-amoled", title: "AMOLED smartwatches", description: "Sapphire glass, BT calling", iconName: "watch", query: "watch" },
      { id: "wr-fitness", title: "Fitness trackers", description: "SpO2, sleep, recovery", iconName: "activity", query: "tracker" },
      { id: "wr-chrono", title: "Classic chronographs", description: "Brushed steel and leather", iconName: "sparkles", query: "chrono" },
      { id: "wr-straps", title: "Interchangeable straps", description: "Milanese, fluoroelastomer", iconName: "layers", query: "strap" },
      { id: "wr-audio", title: "Sports earbuds", description: "Sweatproof IPX7 audio", iconName: "headphones", query: "earbuds" },
      { id: "wr-chargers", title: "Magnetic watch docks", description: "Fast USB-C travel pucks", iconName: "shield", query: "dock" },
    ],
    popularBrands: ["Apple", "Samsung", "Garmin", "Fossil", "Noise"],
  },
  {
    id: "accessories",
    label: "Accessories",
    shortLabel: "Accessories",
    subline: "Bags, wallets, shades",
    heading: "Carry and fine goods",
    iconName: "glasses",
    tileTint: "#EBE9E4",
    featured: {
      eyebrow: "ITALIAN GRAIN",
      title: "Leather goods",
      startingPrice: 899,
      tint: "#E7DAC3",
      visual: "wallet",
      query: "wallet",
    },
    subcategories: [
      { id: "acc-wallets", title: "Wallets and cardholders", description: "RFID shielded, full-grain", iconName: "briefcase", query: "wallet" },
      { id: "acc-shades", title: "Polarized eyewear", description: "Acetate and titanium frames", iconName: "glasses", query: "sunglasses" },
      { id: "acc-totes", title: "Totes and weekender bags", description: "Canvas and pebbled hide", iconName: "layers", query: "tote" },
      { id: "acc-belts", title: "Reversible leather belts", description: "Brushed bronze buckles", iconName: "shield", query: "belt" },
      { id: "acc-cables", title: "Tech organizers & cables", description: "Braided USB-C, pouches", iconName: "laptop", query: "wire" },
      { id: "acc-gifts", title: "Curated gift sets", description: "Monogrammed presentation", iconName: "sparkles", query: "gift" },
    ],
    popularBrands: ["Ray-Ban", "Bellroy", "Coach", "Tumi", "Mokobara"],
  },
  {
    id: "electronics",
    label: "Electronics",
    shortLabel: "Electronics",
    subline: "Audio, chargers, gadgets",
    heading: "Acoustics and computing",
    iconName: "headphones",
    tileTint: "#E5EAEB",
    featured: {
      eyebrow: "FLAGSHIP AUDIO",
      title: "Studio ANC audio",
      startingPrice: 2499,
      tint: "#DCE4F0",
      visual: "headphones",
      query: "headphones",
    },
    subcategories: [
      { id: "el-headphones", title: "ANC headphones", description: "Over-ear studio wireless", iconName: "headphones", query: "headphones" },
      { id: "el-earbuds", title: "True wireless earbuds", description: "Spatial audio, pocket case", iconName: "activity", query: "earbuds" },
      { id: "el-keyboards", title: "Mechanical keyboards", description: "Hot-swappable aluminum", iconName: "laptop", query: "keyboard" },
      { id: "el-chargers", title: "GaN fast chargers", description: "65W multi-port USB-C", iconName: "shield", query: "charger" },
      { id: "el-cables", title: "Braided studio cables", description: "100W PD and lossless DAC", iconName: "layers", query: "wire" },
      { id: "el-stands", title: "Desk & laptop stands", description: "Anodized aluminum mounts", iconName: "briefcase", query: "stand" },
    ],
    popularBrands: ["Sony", "Apple", "Anker", "Keychron", "Sennheiser"],
  },
  {
    id: "home",
    label: "Home and living",
    shortLabel: "Home",
    subline: "Decor and kitchen",
    heading: "Objects for quiet living",
    iconName: "home",
    tileTint: "#EFE7DF",
    featured: {
      eyebrow: "ARTISAN KITCHEN",
      title: "Pour-over & decor",
      startingPrice: 1499,
      tint: "#EFDCCB",
      visual: "kettle",
      query: "kettle",
    },
    subcategories: [
      { id: "hm-coffee", title: "Coffee & tea vessels", description: "Gooseneck kettles, stoneware", iconName: "home", query: "kettle" },
      { id: "hm-lighting", title: "Architectural lighting", description: "Warm brass and linen lamps", iconName: "sparkles", query: "lamp" },
      { id: "hm-textiles", title: "Bed and bath linens", description: "300TC organic percale", iconName: "layers", query: "linen" },
      { id: "hm-dining", title: "Tableware and serveware", description: "Matte ceramic and walnut", iconName: "heart", query: "ceramic" },
      { id: "hm-scent", title: "Botanical home scents", description: "Cedarwood and vetiver", iconName: "shield", query: "candle" },
      { id: "hm-storage", title: "Minimalist storage", description: "Woven trays and boxes", iconName: "briefcase", query: "tray" },
    ],
    popularBrands: ["Muji", "Fellow", "Nicobar", "Good Earth", "Dyson"],
  },
  {
    id: "deals",
    label: "Deals and offers",
    shortLabel: "Deals",
    subline: "Up to 60% off",
    heading: "Seasonal privileges",
    iconName: "tag",
    tileTint: "#EFE5D2",
    featured: {
      eyebrow: "LIMITED PRIVILEGE",
      title: "Archive markdowns",
      startingPrice: 349,
      tint: "#E7DAC3",
      visual: "headphones",
      query: "deals",
    },
    subcategories: [
      { id: "dl-under1999", title: "Under ₹1,999", description: "Everyday essentials on offer", iconName: "tag", query: "under1999" },
      { id: "dl-audio", title: "Audio markdowns", description: "Up to 45% off headphones", iconName: "headphones", query: "headphones" },
      { id: "dl-apparel", title: "Wardrobe edit", description: "Tees, jackets and blazers", iconName: "shirt", query: "jacket" },
      { id: "dl-footwear", title: "Footwear archive", description: "Selected runner sizes", iconName: "footprints", query: "sneakers" },
      { id: "dl-watches", title: "Timepiece offers", description: "Chrono and AMOLED deals", iconName: "watch", query: "watch" },
      { id: "dl-home", title: "Home objects", description: "Kitchen and lighting edits", iconName: "home", query: "kettle" },
    ],
    popularBrands: ["ShopEase Studio", "Sony", "Nike", "Levi's", "Anker"],
  },
];

export const MOCK_PRODUCTS: StorefrontProduct[] = [
  {
    id: "prd-denim-jacket",
    sku: "SE-MEN-001",
    name: "Denim jacket",
    brand: "Levi's",
    category: "Men",
    department: "men",
    price: 2799,
    originalPrice: 4299,
    deliveryMeta: "Free 2-day delivery",
    visual: "denim-jacket",
    watermark: "DENIM",
    description: "13.5oz ring-spun indigo denim with brushed bronze hardware and welt pockets.",
    isNewArrival: true,
  },
  {
    id: "prd-cloud-sneakers",
    sku: "SE-FTW-002",
    name: "Cloud sneakers",
    brand: "Nike",
    category: "Footwear",
    department: "footwear",
    price: 2199,
    originalPrice: 3299,
    deliveryMeta: "Free 2-day delivery",
    visual: "sneakers",
    watermark: "CLOUD",
    description: "Dual-density CloudFoam midsole with breathable knit upper and carbon traction.",
    isBestSeller: true,
  },
  {
    id: "prd-chrono-watch",
    sku: "SE-WRB-003",
    name: "Chrono watch",
    brand: "Samsung",
    category: "Wearables",
    department: "wearables",
    price: 3999,
    originalPrice: 6999,
    deliveryMeta: "Express 24-hr dispatch",
    visual: "watch",
    watermark: "CHRONO",
    description: "1.96-inch curved AMOLED display in anodized aluminum with 7-day battery.",
    isNewArrival: true,
  },
  {
    id: "prd-cotton-crew-tee",
    sku: "SE-MEN-004",
    name: "Cotton crew tee",
    brand: "ShopEase Studio",
    category: "Men",
    department: "men",
    price: 799,
    originalPrice: 1299,
    deliveryMeta: "Free delivery above ₹999",
    visual: "tee-navy",
    watermark: "SUPIMA",
    description: "220 GSM extra-long staple Supima cotton with reinforced rib-knit neckline.",
    isBestSeller: true,
  },
  {
    id: "prd-studio-anc",
    sku: "SE-ELC-005",
    name: "Studio wireless ANC",
    brand: "Sony",
    category: "Electronics",
    department: "electronics",
    price: 2499,
    originalPrice: 4299,
    deliveryMeta: "Free 2-day delivery",
    visual: "headphones",
    watermark: "STUDIO",
    description: "Hybrid active noise cancellation with 30-hour battery and multipoint Bluetooth.",
    isBestSeller: true,
  },
  {
    id: "prd-leather-wallet",
    sku: "SE-ACC-006",
    name: "Classic leather wallet",
    brand: "Bellroy",
    category: "Accessories",
    department: "accessories",
    price: 899,
    originalPrice: 1499,
    deliveryMeta: "Free delivery above ₹999",
    visual: "wallet",
    watermark: "GRAIN",
    description: "Full-grain vegetable-tanned leather bifold with RFID lining and 6 card slots.",
    isBestSeller: true,
  },
  {
    id: "prd-wired-earphones",
    sku: "SE-ELC-007",
    name: "Wired Studio Earphones",
    brand: "Sennheiser",
    category: "Electronics",
    department: "electronics",
    price: 799,
    originalPrice: 1199,
    deliveryMeta: "Free delivery above ₹999",
    visual: "earphones",
    watermark: "AUDIO",
    description: "Balanced dynamic drivers with braided oxygen-free copper cable and USB-C DAC.",
  },
  {
    id: "prd-wirefree-earbuds",
    sku: "SE-WRB-008",
    name: "Wire-free Sports Earbuds",
    brand: "Anker",
    category: "Wearables",
    department: "wearables",
    price: 1499,
    originalPrice: 2499,
    deliveryMeta: "Free 2-day delivery",
    visual: "earbuds",
    watermark: "PULSE",
    description: "IPX7 sweatproof true wireless earbuds with secure ear-fins and 32-hour case.",
    isNewArrival: true,
  },
  {
    id: "prd-braided-cable",
    sku: "SE-ACC-009",
    name: "Braided Wire Charging Cable",
    brand: "Anker",
    category: "Accessories",
    department: "accessories",
    price: 349,
    originalPrice: 599,
    deliveryMeta: "Ships today",
    visual: "cable",
    watermark: "POWER",
    description: "Double-braided nylon 100W USB-C to USB-C cable tested for 25,000 bends.",
  },
  {
    id: "prd-linen-dress",
    sku: "SE-WMN-010",
    name: "European linen wrap dress",
    brand: "Nicobar",
    category: "Women",
    department: "women",
    price: 3299,
    originalPrice: 4999,
    deliveryMeta: "Free 2-day delivery",
    visual: "dress",
    watermark: "LINEN",
    description: "Breathable French flax midi wrap silhouette with mother-of-pearl side tie.",
    isNewArrival: true,
  },
  {
    id: "prd-wool-blazer",
    sku: "SE-WMN-011",
    name: "Tailored wool-blend blazer",
    brand: "Mango",
    category: "Women",
    department: "women",
    price: 4999,
    originalPrice: 7999,
    deliveryMeta: "Free 2-day delivery",
    visual: "blazer",
    watermark: "ATELIER",
    description: "Single-breasted relaxed tailoring with notch lapels and viscose lining.",
    isNewArrival: true,
  },
  {
    id: "prd-suede-loafers",
    sku: "SE-FTW-012",
    name: "Suede desert loafers",
    brand: "Clarks",
    category: "Footwear",
    department: "footwear",
    price: 3499,
    originalPrice: 4999,
    deliveryMeta: "Free 2-day delivery",
    visual: "loafers",
    watermark: "SUEDE",
    description: "Supple water-resistant calf suede on a natural crepe rubber outsole.",
  },
  {
    id: "prd-acetate-shades",
    sku: "SE-ACC-013",
    name: "Polarized acetate sunglasses",
    brand: "Ray-Ban",
    category: "Accessories",
    department: "accessories",
    price: 1699,
    originalPrice: 2799,
    deliveryMeta: "Free 2-day delivery",
    visual: "sunglasses",
    watermark: "OPTIC",
    description: "Hand-polished Italian cellulose acetate frames with UV400 polarized lenses.",
  },
  {
    id: "prd-pour-kettle",
    sku: "SE-HOM-014",
    name: "Matte gooseneck kettle",
    brand: "Fellow",
    category: "Home and living",
    department: "home",
    price: 1899,
    originalPrice: 2899,
    deliveryMeta: "Free 2-day delivery",
    visual: "kettle",
    watermark: "BREW",
    description: "Precision 900ml stainless steel pour-over kettle with walnut handle.",
    isNewArrival: true,
  },
  {
    id: "prd-mech-keyboard",
    sku: "SE-ELC-015",
    name: "Tactile aluminum keyboard",
    brand: "Keychron",
    category: "Electronics",
    department: "electronics",
    price: 6499,
    originalPrice: 8999,
    deliveryMeta: "Free 2-day delivery",
    visual: "keyboard",
    watermark: "KEYS",
    description: "CNC aluminum 75% wireless mechanical keyboard with PBT keycaps.",
  },
  {
    id: "prd-table-lamp",
    sku: "SE-HOM-016",
    name: "Brushed brass desk lamp",
    brand: "Muji",
    category: "Home and living",
    department: "home",
    price: 1599,
    originalPrice: 2499,
    deliveryMeta: "Free 2-day delivery",
    visual: "lamp",
    watermark: "LUMEN",
    description: "Warm 2700K dimmable architectural reading lamp with linen diffuser.",
  },
];

export const SEARCH_CATEGORIES = [
  { id: "cat-headphones", label: "Headphones", iconName: "headphones" as const, query: "headphones" },
  { id: "cat-watches", label: "Smartwatches", iconName: "watch" as const, query: "watch" },
  { id: "cat-sneakers", label: "Sneakers", iconName: "footprints" as const, query: "sneakers" },
  { id: "cat-wallets", label: "Wallets", iconName: "briefcase" as const, query: "wallet" },
];

export const TRENDING_SEARCH_TERMS = [
  "Denim jacket",
  "Studio ANC",
  "Cloud sneakers",
  "Chrono watch",
  "Linen dress",
];
