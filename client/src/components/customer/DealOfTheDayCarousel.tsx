import React, { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
  Clock,
  Flame,
  ShoppingBag,
} from "lucide-react";
import type { Product } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { TiltHeroCard } from "./TiltHeroCard";

export interface DealItem {
  id: string;
  sku: string;
  badge: string;
  title: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  claimedPercent: number;
  leftCount: number;
  image: string;
  ratingText: string;
  badgeBottomRight: string;
  accentColor: string;
}

interface DealOfTheDayCarouselProps {
  products: Product[];
  cartProductIds: string[];
  onAddToCart: (product: Product) => void;
  onOpenProductDetails: (product: Product) => void;
  onAskAi: (query: string) => void;
  onNavigateToCart?: () => void;
}

export const DealOfTheDayCarousel: React.FC<DealOfTheDayCarouselProps> = ({
  products,
  cartProductIds,
  onAddToCart,
  onOpenProductDetails,
  onAskAi,
  onNavigateToCart,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  // Multi-deal catalog with pure transparent cutouts
  const deals: DealItem[] = [
    {
      id: "deal-1",
      sku: "PRD-001",
      badge: "DEAL OF THE DAY",
      title: "Studio Wireless ANC Headphones",
      category: "Audio & ANC",
      description:
        "Over-ear hybrid noise-cancelling wireless Bluetooth headphones with 30-hour battery life, titanium drivers, and 10-minute fast charge.",
      price: 2499,
      originalPrice: 4999,
      discountPercent: 50,
      claimedPercent: 78,
      leftCount: 6,
      image: "https://pngimg.com/d/headphones_PNG7645.png",
      ratingText: "4.9 ★ 2,300+ reviews",
      badgeBottomRight: "#1 In Audio Deals",
      accentColor: "amber",
    },
    {
      id: "deal-2",
      sku: "PRD-002",
      badge: "LIGHTNING DEAL",
      title: "Everyday AMOLED Smartwatch",
      category: "Wearables & Health",
      description:
        "Sleek aerospace aluminum fitness tracker with 1.96-inch curved AMOLED display, Bluetooth calling, SpO2 sensor, and 7-day battery life.",
      price: 3999,
      originalPrice: 6999,
      discountPercent: 43,
      claimedPercent: 64,
      leftCount: 11,
      image: "https://pngimg.com/d/watches_PNG9882.png",
      ratingText: "4.8 ★ 1,450+ reviews",
      badgeBottomRight: "#1 In Smartwatches",
      accentColor: "blue",
    },
    {
      id: "deal-3",
      sku: "PRD-003",
      badge: "TRENDING SNEAKER",
      title: "Ergonomic CloudFoam Running Shoes",
      category: "Athletic Footwear",
      description:
        "Engineered breathable mesh upper with responsive dual-density CloudFoam cushioning for marathon comfort and joint impact absorption.",
      price: 2199,
      originalPrice: 3499,
      discountPercent: 37,
      claimedPercent: 86,
      leftCount: 4,
      image: "https://pngimg.com/d/running_shoes_PNG5816.png",
      ratingText: "4.9 ★ 3,100+ reviews",
      badgeBottomRight: "#1 In Streetwear",
      accentColor: "amber",
    },
    {
      id: "deal-4",
      sku: "PRD-004",
      badge: "APPAREL SPECIAL",
      title: "Vintage Washed Cotton Denim Jacket",
      category: "Clothes & Jackets",
      description:
        "Classic 13.5oz ring-spun durable cotton denim with authentic vintage stone-washing, heavy brass hardware, and dual welt chest pockets.",
      price: 1899,
      originalPrice: 3999,
      discountPercent: 52,
      claimedPercent: 91,
      leftCount: 3,
      image: "https://pngimg.com/d/jacket_PNG8050.png",
      ratingText: "4.7 ★ 920+ reviews",
      badgeBottomRight: "#1 In Outerwear",
      accentColor: "blue",
    },
    {
      id: "deal-5",
      sku: "PRD-005",
      badge: "COMMUTER PICK",
      title: "Weatherproof 900D Commuter Backpack",
      category: "Bags & Gear",
      description:
        "Rain-shield ballistic nylon daily commuter pack with dedicated 16-inch padded laptop sleeve, luggage trolley pass, and hidden anti-theft pocket.",
      price: 1499,
      originalPrice: 2999,
      discountPercent: 50,
      claimedPercent: 72,
      leftCount: 9,
      image: "https://pngimg.com/d/backpack_PNG6354.png",
      ratingText: "4.9 ★ 1,180+ reviews",
      badgeBottomRight: "#1 In Travel Gear",
      accentColor: "amber",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [shutterState, setShutterState] = useState<"idle" | "closing" | "opening">("idle");
  const [justAddedDealId, setJustAddedDealId] = useState<string | null>(null);

  // Live Countdown Timer
  const [timeLeft, setTimeLeft] = useState({
    hours: 3,
    minutes: 40,
    seconds: 58,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 3, minutes: 40, seconds: 58 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Window shutter transition function
  const transitionToDeal = useCallback(
    (targetIndex: number) => {
      if (shutterState !== "idle") return;
      setShutterState("closing");

      // Phase 1: Window closing smoothly (180ms)
      setTimeout(() => {
        setCurrentIndex(targetIndex);
        setShutterState("opening");

        // Phase 2: Window opening smoothly (220ms)
        setTimeout(() => {
          setShutterState("idle");
        }, 220);
      }, 180);
    },
    [shutterState]
  );

  const handleNext = useCallback(() => {
    const nextIdx = (currentIndex + 1) % deals.length;
    transitionToDeal(nextIdx);
  }, [currentIndex, deals.length, transitionToDeal]);

  const handlePrev = useCallback(() => {
    const prevIdx = (currentIndex - 1 + deals.length) % deals.length;
    transitionToDeal(prevIdx);
  }, [currentIndex, deals.length, transitionToDeal]);

  // Auto-scroll every 3 seconds, pauses on cursor hover, restarts immediately on mouse leave
  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      handleNext();
    }, 3000); // Exactly 3 seconds as requested!

    return () => clearInterval(interval);
  }, [isHovered, handleNext]);

  const currentDeal = deals[currentIndex];

  const matchedProduct: Product =
    products.find((p) => p.sku === currentDeal.sku) || {
      _id: `deal-product-${currentDeal.sku}`,
      sku: currentDeal.sku,
      name: currentDeal.title,
      category: currentDeal.category,
      price: currentDeal.price,
      originalPrice: currentDeal.originalPrice,
      description: currentDeal.description,
      stock: currentDeal.leftCount,
      active: true,
    };

  const isDealInCart = cartProductIds.includes(matchedProduct._id);

  const handleAddToCartWithFeedback = (product: Product) => {
    onAddToCart(product);
    setJustAddedDealId(product._id);
    window.dispatchEvent(new CustomEvent("shopease:cart_badge_bounce"));
    setTimeout(() => {
      setJustAddedDealId(null);
    }, 2000);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`rounded-3xl p-6 sm:p-8 lg:p-10 border relative overflow-hidden transition-all duration-300 backdrop-blur-md ${
        t.isDark
          ? "bg-gradient-to-b from-[#181612]/95 via-[#13110e]/95 to-[#0e0c09]/95 border-amber-500/30 text-neutral-100 shadow-[inset_0_1px_2px_rgba(245,197,66,0.35),0_20px_50px_rgba(0,0,0,0.6)]"
          : "bg-gradient-to-b from-white via-[#FCFBF8] to-[#F8F6F0] border-neutral-200/90 text-neutral-950 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_15px_35px_rgba(0,0,0,0.06)]"
      }`}
    >
      {/* Specular Top Rim Light */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent pointer-events-none" />
      {/* Visual Window Shutter Blinds / Double Door Overlay during transition */}
      <div
        className={`pointer-events-none absolute inset-0 z-40 transition-all duration-200 ease-in-out ${
          shutterState === "closing"
            ? "opacity-100 backdrop-blur-xs scale-98"
            : shutterState === "opening"
            ? "opacity-30 backdrop-blur-none scale-100"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Dual Window Shutters closing inwards */}
        <div
          className={`absolute top-0 left-0 bottom-0 w-1/2 transition-transform duration-200 ease-out origin-left ${
            shutterState === "closing"
              ? "translate-x-0 bg-neutral-900/10 dark:bg-black/30"
              : "-translate-x-full"
          }`}
        />
        <div
          className={`absolute top-0 right-0 bottom-0 w-1/2 transition-transform duration-200 ease-out origin-right ${
            shutterState === "closing"
              ? "translate-x-0 bg-neutral-900/10 dark:bg-black/30"
              : "translate-x-full"
          }`}
        />
      </div>

      {/* Top Bar: Live Timer, Deal Counter, Pause indicator & Controls */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-current/10 mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#E74C3C] text-white shadow-xs flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5" />
            <span>{currentDeal.badge}</span>
          </span>
          <span className="text-xs font-mono font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Ends in {String(timeLeft.hours).padStart(2, "0")}:
              {String(timeLeft.minutes).padStart(2, "0")}:
              {String(timeLeft.seconds).padStart(2, "0")}
            </span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
            <span>Deal {currentIndex + 1} of {deals.length}</span>
            {isHovered && (
              <span className="text-[10px] font-semibold text-amber-500 animate-pulse">
                • Paused on hover
              </span>
            )}
          </span>
        </div>

        {/* Carousel Prev / Next Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous deal"
            className="w-9 h-9 rounded-full border border-current/20 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition active:scale-90 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-1">
            {deals.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => transitionToDeal(idx)}
                aria-label={`Jump to deal ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  currentIndex === idx
                    ? "w-6 h-2 bg-neutral-900 dark:bg-amber-400"
                    : "w-2 h-2 bg-neutral-300 dark:bg-neutral-700 hover:bg-neutral-400"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next deal"
            className="w-9 h-9 rounded-full border border-current/20 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-center transition active:scale-90 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Deal Content with Smooth Window Aperture Close & Open Transitions */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center transition-all duration-200 ease-out transform ${
          shutterState === "closing"
            ? "scale-95 opacity-0 -translate-y-1 filter blur-[1px]"
            : shutterState === "opening"
            ? "scale-100 opacity-100 translate-y-0 filter blur-0"
            : "scale-100 opacity-100 translate-y-0"
        }`}
      >
        {/* Left Column (7 cols): Title, Price, Progress Bar, 3 Action Pills */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
              {currentDeal.category}
            </span>
            <h2
              role="button"
              tabIndex={0}
              onClick={() => onOpenProductDetails(matchedProduct)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenProductDetails(matchedProduct);
                }
              }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight cursor-pointer hover:text-amber-500 transition-colors"
            >
              {currentDeal.title}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl">
              {currentDeal.description}
            </p>
          </div>

          {/* Price Row: Selling Price, MRP Strike-through & Save Badge */}
          <div className="flex flex-wrap items-baseline gap-3 pt-1">
            <span className="text-3xl sm:text-4xl font-black tracking-tight">
              ₹{currentDeal.price.toLocaleString("en-IN")}
            </span>
            <span className="text-base text-neutral-400 line-through font-medium">
              ₹{currentDeal.originalPrice.toLocaleString("en-IN")}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E8F8F5] text-[#16A085] dark:bg-emerald-950/40 dark:text-emerald-400">
              Save {currentDeal.discountPercent}%
            </span>
          </div>

          {/* Claimed Progress Bar */}
          <div className="space-y-1.5 max-w-md">
            <div className="flex justify-between text-xs font-bold text-neutral-700 dark:text-neutral-300">
              <span className="text-[#E74C3C] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#E74C3C] animate-pulse" />
                <span>{currentDeal.claimedPercent}% claimed</span>
              </span>
              <span className="opacity-75">Only {currentDeal.leftCount} left in stock</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#E74C3C] to-[#F39C12] rounded-full transition-all duration-700"
                style={{ width: `${currentDeal.claimedPercent}%` }}
              />
            </div>
          </div>

          {/* 3 Action Buttons with Dynamic Cart Feedback */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {/* 1. Add / Go to Cart Button */}
            <button
              type="button"
              onClick={() => {
                if (isDealInCart && onNavigateToCart) {
                  onNavigateToCart();
                } else {
                  handleAddToCartWithFeedback(matchedProduct);
                }
              }}
              className={`px-6 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 cursor-pointer ${
                justAddedDealId === matchedProduct._id
                  ? "bg-emerald-600 text-white animate-bounce"
                  : isDealInCart
                  ? "bg-[#0e5c3e] text-white hover:bg-[#09432d]"
                  : "bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
              }`}
            >
              {justAddedDealId === matchedProduct._id ? (
                <>
                  <Check className="w-4 h-4 animate-scaleUp" />
                  <span>Added to Cart!</span>
                </>
              ) : isDealInCart ? (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>In Cart · View Cart</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            {/* 2. View details and specs */}
            <button
              type="button"
              onClick={() => onOpenProductDetails(matchedProduct)}
              className="px-5 py-2.5 rounded-full text-xs font-bold border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition active:scale-95 cursor-pointer"
            >
              View details and specs
            </button>

            {/* 3. Ask AI about this deal */}
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Tell me about today's deal: ${currentDeal.title}. What are its main specs, warranty, customer rating, and delivery options?`
                )
              }
              className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#FFF3E0] hover:bg-[#FFE0B2] text-[#E65100] dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/50 transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI about this deal</span>
            </button>
          </div>
        </div>

        {/* Right Column (5 cols): 3D Mouse Tilt Card */}
        <div className="lg:col-span-5 flex justify-center">
          <TiltHeroCard
            product={matchedProduct}
            discountBadge={`${currentDeal.discountPercent}% OFF`}
            ratingText={currentDeal.ratingText}
            badgeBottomLeft="100% Authentic"
            badgeBottomRight={currentDeal.badgeBottomRight}
            image={currentDeal.image}
            onOpenDetails={onOpenProductDetails}
            onAddToCart={handleAddToCartWithFeedback}
            accentColor={currentDeal.accentColor}
            className="w-full max-w-[420px]"
          />
        </div>
      </div>
    </div>
  );
};
