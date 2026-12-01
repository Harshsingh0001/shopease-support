import React, { useState } from "react";
import { ShoppingCart, Check } from "lucide-react";
import type { Product } from "../../types";
import { useTheme } from "../../context/ThemeContext";

export interface BookMyCarStyleCardProps {
  name: string;
  brand?: string;
  watermark?: string;
  price: number;
  originalPrice?: number;
  image: string;
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenDetails: (product: Product) => void;
  isAdded?: boolean;
  colorTheme?: "blue" | "amber" | "slate" | "rose" | "emerald";
}

export const BookMyCarStyleCard: React.FC<BookMyCarStyleCardProps> = ({
  name,
  brand,
  price,
  originalPrice,
  image,
  product,
  onAddToCart,
  onOpenDetails,
  isAdded = false,
  colorTheme = "slate",
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [justAdded, setJustAdded] = useState(false);

  const handleCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    window.dispatchEvent(new CustomEvent("shopease:cart_badge_bounce"));
    setTimeout(() => setJustAdded(false), 1800);
  };

  // Luxury High-Contrast Glossy Theme Palettes
  const themeHighlights = {
    amber: isDark
      ? "from-[#1c1811] via-[#14120e] to-[#0d0b08] border-amber-500/30 hover:border-amber-400 hover:shadow-[0_16px_36px_rgba(245,197,66,0.22)]"
      : "from-white via-[#FCFBF8] to-[#FBF8EE] border-[#E8E2D2] hover:border-amber-400 hover:shadow-[0_16px_36px_rgba(217,168,62,0.18)]",
    blue: isDark
      ? "from-[#131722] via-[#0f121b] to-[#0a0c12] border-blue-500/25 hover:border-blue-400 hover:shadow-[0_16px_36px_rgba(59,130,246,0.2)]"
      : "from-white via-[#F8FAFD] to-[#EFF4FA] border-[#DCE4EE] hover:border-blue-400 hover:shadow-[0_16px_36px_rgba(59,130,246,0.15)]",
    slate: isDark
      ? "from-[#161619] via-[#111113] to-[#0c0c0e] border-neutral-700/40 hover:border-amber-400/60 hover:shadow-[0_16px_36px_rgba(245,197,66,0.16)]"
      : "from-white via-[#FAFAFA] to-[#F2F2F5] border-neutral-200 hover:border-neutral-900 hover:shadow-[0_16px_36px_rgba(0,0,0,0.1)]",
    rose: isDark
      ? "from-[#1d1216] via-[#140c0f] to-[#0d080a] border-rose-500/25 hover:border-rose-400 hover:shadow-[0_16px_36px_rgba(244,63,94,0.2)]"
      : "from-white via-[#FDF8F9] to-[#FCEEF1] border-[#EED7DC] hover:border-rose-400 hover:shadow-[0_16px_36px_rgba(244,63,94,0.14)]",
    emerald: isDark
      ? "from-[#111c16] via-[#0c1410] to-[#080d0a] border-emerald-500/25 hover:border-emerald-400 hover:shadow-[0_16px_36px_rgba(16,185,129,0.2)]"
      : "from-white via-[#F8FCFA] to-[#EDF7F2] border-[#D5EADB] hover:border-emerald-400 hover:shadow-[0_16px_36px_rgba(16,185,129,0.15)]",
  };

  const cardStyle = themeHighlights[colorTheme] || themeHighlights.slate;
  const discountPercent = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetails(product)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenDetails(product);
        }
      }}
      aria-label={`View details for ${name}`}
      className={`group rounded-2xl p-4 sm:p-4.5 border bg-gradient-to-b ${cardStyle} transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:scale-[1.01] flex flex-col justify-between relative cursor-pointer select-none overflow-hidden backdrop-blur-sm ${
        isDark
          ? "shadow-[inset_0_1px_1px_rgba(245,197,66,0.25),0_10px_25px_rgba(0,0,0,0.5)] text-neutral-100"
          : "shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_8px_20px_rgba(0,0,0,0.06)] text-neutral-900"
      }`}
    >
      {/* Glossy Sheen Sweep Animation on Hover */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 dark:via-amber-400/10 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none z-20" />

      {/* 1. TOP: High-Contrast Brand Tag & Title */}
      <div className="relative z-10 space-y-1">
        <div className="flex items-center justify-between gap-2">
          {brand ? (
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400 truncate">
              {brand}
            </span>
          ) : (
            <span className="text-[10px] font-black uppercase tracking-[0.16em] text-neutral-400">
              SHOPEASE EXCLUSIVE
            </span>
          )}

          {discountPercent > 0 && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shrink-0">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-neutral-950 dark:text-white line-clamp-1 group-hover:text-amber-500 transition-colors">
          {name}
        </h3>
      </div>

      {/* 2. CENTER: Pure Transparent Product Cutout with Floating Specular Spotlight */}
      <div className="relative my-3 sm:my-4 flex flex-col items-center justify-center min-h-[120px] sm:min-h-[135px]">
        {/* Soft Ambient Spotlight Halo */}
        <div className="w-28 h-28 rounded-full bg-amber-400/10 dark:bg-amber-400/15 blur-xl absolute -z-1 group-hover:scale-125 transition-transform duration-500" />

        {/* Product Cutout Image with 3D Float */}
        <img
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="relative z-10 max-h-24 sm:max-h-28 max-w-[88%] object-contain filter drop-shadow-md transition-all duration-400 ease-out group-hover:scale-110 group-hover:-translate-y-2"
        />

        {/* Soft Realistic Contact Shadow */}
        <div className="w-1/2 h-2 bg-black/15 dark:bg-black/40 blur-xs rounded-full mt-1 transition-all duration-400 group-hover:scale-90 group-hover:opacity-70" />
      </div>

      {/* 3. BOTTOM: High-Contrast Price & Metallic Cart Launcher */}
      <div className="pt-2.5 flex items-center justify-between gap-2 border-t border-current/10 relative z-10">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-base sm:text-lg font-black tracking-tight text-neutral-950 dark:text-neutral-50 whitespace-nowrap">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-xs text-neutral-400 line-through font-medium whitespace-nowrap">
              ₹{originalPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        {/* Luxury Micro-Interactive Cart Button */}
        <button
          type="button"
          onClick={handleCartClick}
          aria-label={`Add ${name} to cart`}
          title={justAdded || isAdded ? "Added to Cart" : "Add to Cart"}
          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm active:scale-85 cursor-pointer relative ${
            justAdded || isAdded
              ? "bg-emerald-600 text-white scale-110 shadow-lg shadow-emerald-500/30"
              : isDark
              ? "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 hover:from-amber-300 hover:to-amber-400 shadow-[0_2px_10px_rgba(245,197,66,0.3)]"
              : "bg-neutral-950 text-white hover:bg-neutral-800 shadow-[0_2px_10px_rgba(0,0,0,0.2)]"
          }`}
        >
          {justAdded || isAdded ? (
            <Check className="w-4 h-4 stroke-[2.5] animate-scaleUp" />
          ) : (
            <ShoppingCart className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};
