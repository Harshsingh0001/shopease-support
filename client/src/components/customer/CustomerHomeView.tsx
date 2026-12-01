import React from "react";
import { Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import type { Order, Product } from "../../types";
import { useAuth } from "../../context/AuthContext";
import type { CustomerViewType } from "./CustomerNavbar";
import { CustomerFooter } from "./CustomerFooter";
import { BookMyCarStyleCard } from "./BookMyCarStyleCard";
import { CategoryDepartmentSelector } from "./CategoryDepartmentSelector";
import { DealOfTheDayCarousel } from "./DealOfTheDayCarousel";
import { ScrollReveal } from "./ScrollReveal";

interface CustomerHomeViewProps {
  orders: Order[];
  products: Product[];
  onNavigateToView: (view: CustomerViewType) => void;
  onOpenProductDetails: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onAskAi: (query: string) => void;
  cartProductIds: string[];
  onSelectCategory?: (category: string) => void;
  onOpenVoiceCall?: () => void;
}

export const CustomerHomeView: React.FC<CustomerHomeViewProps> = ({
  orders: _orders,
  products,
  onNavigateToView,
  onOpenProductDetails,
  onAddToCart,
  onAskAi,
  cartProductIds,
  onSelectCategory,
  onOpenVoiceCall,
}) => {
  const { user } = useAuth();

  // 1. Trending Items (Curated, Luxury, NO Duplicates with Deals or Latest Arrivals)
  const trendingItems = [
    {
      brand: "OnePlus",
      name: "OnePlus 12 5G Flagship",
      price: 64999,
      originalPrice: 69999,
      image: "https://pngimg.com/d/smartphone_PNG8528.png",
      sku: "PRD-106",
      defaultCat: "Electronics",
      colorTheme: "slate" as const,
    },
    {
      brand: "Nike",
      name: "Air Zoom Pegasus 40",
      price: 7495,
      originalPrice: 9995,
      image: "https://pngimg.com/d/running_shoes_PNG5816.png",
      sku: "PRD-104",
      defaultCat: "Footwear",
      colorTheme: "blue" as const,
    },
    {
      brand: "Keychron",
      name: "K2 Pro Mechanical Keyboard",
      price: 6499,
      originalPrice: 8999,
      image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
      sku: "PRD-103",
      defaultCat: "Accessories",
      colorTheme: "amber" as const,
    },
    {
      brand: "ShopEase",
      name: "Heavyweight 450GSM Hoodie",
      price: 1999,
      originalPrice: 3499,
      image: "https://pngimg.com/d/hoodie_PNG27.png",
      sku: "PRD-109",
      defaultCat: "Apparel",
      colorTheme: "rose" as const,
    },
    {
      brand: "Samsung",
      name: "Galaxy Watch6 Classic Bezel",
      price: 22999,
      originalPrice: 27999,
      image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&auto=format&fit=crop&q=80",
      sku: "PRD-102",
      defaultCat: "Wearables",
      colorTheme: "emerald" as const,
    },
  ];

  // 2. Latest Arrivals (Completely Distinct Luxury Flagships)
  const latestArrivals = [
    {
      brand: "Apple",
      name: "MacBook Air 13 M3",
      price: 104900,
      originalPrice: 114900,
      image: "https://pngimg.com/d/laptop_PNG5940.png",
      sku: "PRD-107",
      defaultCat: "Electronics",
      colorTheme: "blue" as const,
    },
    {
      brand: "ShopEase Sartorial",
      name: "Italian Wool Tailored Blazer",
      price: 4999,
      originalPrice: 8999,
      image: "https://pngimg.com/d/jacket_PNG8050.png",
      sku: "PRD-113",
      defaultCat: "Apparel",
      colorTheme: "amber" as const,
    },
    {
      brand: "Nike Street",
      name: "Nike Zoom Street Luxury",
      price: 11999,
      originalPrice: 14999,
      image: "https://pngimg.com/d/running_shoes_PNG5816.png",
      sku: "PRD-120",
      defaultCat: "Footwear",
      colorTheme: "slate" as const,
    },
    {
      brand: "ShopEase Winter",
      name: "Merino Wool Knit Sweater",
      price: 2799,
      originalPrice: 4999,
      image: "https://pngimg.com/d/dress_shirt_PNG8107.png",
      sku: "PRD-117",
      defaultCat: "Apparel",
      colorTheme: "rose" as const,
    },
    {
      brand: "Sony",
      name: "Sony WH-1000XM5 Flagship",
      price: 26990,
      originalPrice: 29990,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
      sku: "PRD-101",
      defaultCat: "Electronics",
      colorTheme: "emerald" as const,
    },
  ];

  // Curated Luxury Partner Brands
  const featuredBrands = [
    { name: "Apple", query: "Apple", tag: "M3 & iOS" },
    { name: "Sony", query: "Sony", tag: "Flagship ANC" },
    { name: "Samsung", query: "Samsung", tag: "Galaxy 5G" },
    { name: "Nike", query: "Nike", tag: "Air Zoom" },
    { name: "Keychron", query: "Keychron", tag: "Mechanicals" },
    { name: "Anker", query: "Anker", tag: "GaN Fast Charge" },
  ];

  const handleBrandSelect = (query: string) => {
    if (onSelectCategory) {
      onSelectCategory(query);
    }
    onNavigateToView("products");
  };

  return (
    <div className="w-full min-h-screen flex flex-col justify-between">
      <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-8 sm:space-y-12 flex-1">
        {/* ===================================================================
            1. LUXURY WELCOME BANNER WITH HIGH-CONTRAST ACCENTS
            =================================================================== */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-current/5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>PREMIUM STOREFRONT</span>
              </span>
              <span className="text-xs text-neutral-400">•</span>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Authentic Guaranteed</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-neutral-950 dark:text-white">
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 bg-clip-text text-transparent">
                {user?.name?.split(" ")[0] || "Harsh"}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-medium">
              Curated flagships, transparent delivery tracking, and intelligent AI concierge.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateToView("assistant")}
              className="px-5 py-2.5 rounded-full text-xs font-extrabold bg-neutral-950 hover:bg-neutral-900 text-white dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300 shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer border border-white/10 dark:border-amber-400/30"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-stone-950" />
              <span>Ask AI Concierge</span>
            </button>
          </div>
        </div>

        {/* ===================================================================
            2. TOP GLOSSY CATEGORY DEPARTMENT SELECTOR WITH HOVER MEGAMENUS
            =================================================================== */}
        <CategoryDepartmentSelector
          totalProductsCount={products.length}
          onSelectDepartmentOrSubcategory={handleBrandSelect}
        />

        {/* ===================================================================
            3. DEAL OF THE DAY MULTI-DEAL CAROUSEL (3S TIMER, HOVER-PAUSE, WINDOW ANIMATION)
            =================================================================== */}
        <DealOfTheDayCarousel
          products={products}
          cartProductIds={cartProductIds}
          onAddToCart={onAddToCart}
          onOpenProductDetails={onOpenProductDetails}
          onAskAi={onAskAi}
          onNavigateToCart={() => onNavigateToView("cart")}
        />

        {/* ===================================================================
            4. TRENDING ITEMS IN INDIA (High-Contrast Glossy Cards, Zero Duplicates)
            =================================================================== */}
        <div className="space-y-5">
          <div className="flex items-end justify-between border-b border-current/10 pb-3">
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 mb-0.5">
                CURATED SELECTION
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-950 dark:text-white">
                Trending Items in India
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToView("products")}
              className="text-xs font-black tracking-wider uppercase text-neutral-900 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 flex items-center gap-1.5 transition group cursor-pointer"
            >
              <span>Explore All Trending</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* High-Contrast Glossy 5-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {trendingItems.map((item, idx) => {
              const matchedProd: Product = products.find((p) => p.sku === item.sku) || {
                _id: `trending-fallback-${idx}`,
                sku: item.sku,
                name: item.name,
                category: item.defaultCat,
                price: item.price,
                description: "Verified luxury flagship product with 1-year brand warranty.",
                stock: 24,
                active: true,
              };

              const isAdded = cartProductIds.includes(matchedProd._id);

              return (
                <ScrollReveal key={item.sku}>
                  <BookMyCarStyleCard
                    brand={item.brand}
                    name={item.name}
                    price={item.price}
                    originalPrice={item.originalPrice}
                    image={item.image}
                    product={matchedProd}
                    onAddToCart={onAddToCart}
                    onOpenDetails={onOpenProductDetails}
                    isAdded={isAdded}
                    colorTheme={item.colorTheme}
                  />
                </ScrollReveal>
              );
            })}
          </div>
        </div>

        {/* ===================================================================
            5. CURATED LUXURY PARTNER BRANDS (High-Contrast Glass Marquee)
            =================================================================== */}
        <div className="rounded-2xl p-4 sm:p-5 border border-current/10 bg-gradient-to-r from-amber-500/5 via-amber-400/10 to-amber-500/5 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-black uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
              Official Authorized Brand Hub:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {featuredBrands.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => handleBrandSelect(b.query)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 active:scale-95 cursor-pointer flex items-center gap-1.5 bg-white/90 dark:bg-neutral-900/90 hover:bg-neutral-950 hover:text-white dark:hover:bg-amber-400 dark:hover:text-stone-950 border-neutral-200 dark:border-neutral-800 shadow-2xs"
              >
                <span>{b.name}</span>
                <span className="text-[10px] opacity-60">({b.tag})</span>
              </button>
            ))}
          </div>
        </div>

        {/* ===================================================================
            6. LATEST LUXURY ARRIVALS IN INDIA (All New Products, Zero Duplicates)
            =================================================================== */}
        <div className="space-y-5">
          <div className="flex items-end justify-between border-b border-current/10 pb-3">
            <div>
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 mb-0.5">
                NEW GENERATION RELEASES
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-950 dark:text-white">
                Latest Arrivals in India
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToView("products")}
              className="text-xs font-black tracking-wider uppercase text-neutral-900 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 flex items-center gap-1.5 transition group cursor-pointer"
            >
              <span>Explore All New</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* High-Contrast Glossy 5-Column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {latestArrivals.map((item, idx) => {
              const matchedProd: Product = products.find((p) => p.sku === item.sku) || {
                _id: `latest-fallback-${idx}`,
                sku: item.sku,
                name: item.name,
                category: item.defaultCat,
                price: item.price,
                description: "Brand new generation flagship release with manufacturer warranty.",
                stock: 15,
                active: true,
              };

              const isAdded = cartProductIds.includes(matchedProd._id);

              return (
                <ScrollReveal key={item.sku}>
                  <BookMyCarStyleCard
                    brand={item.brand}
                    name={item.name}
                    price={item.price}
                    originalPrice={item.originalPrice}
                    image={item.image}
                    product={matchedProd}
                    onAddToCart={onAddToCart}
                    onOpenDetails={onOpenProductDetails}
                    isAdded={isAdded}
                    colorTheme={item.colorTheme}
                  />
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================
          7. CLEAN RESPONSIVE FOOTER
          =================================================================== */}
      <CustomerFooter
        onNavigateToView={onNavigateToView}
        onOpenVoiceCall={onOpenVoiceCall}
        onOpenAiChat={() => onNavigateToView("assistant")}
      />
    </div>
  );
};
