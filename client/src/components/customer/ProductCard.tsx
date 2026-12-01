import React, { useState } from "react";
import { Star, ShoppingCart, Sparkles, Check, Eye, Truck, TrendingDown } from "lucide-react";
import type { Product } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { getProductEnhancement } from "../../utils/productData";
import { triggerFlyToCart } from "../common/FlyToCartAnimation";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenDetails: (product: Product) => void;
  onAskAiAboutProduct: (product: Product) => void;
  isAdded?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onOpenDetails,
  onAskAiAboutProduct,
  isAdded = false,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const [imageLoaded, setImageLoaded] = useState(false);

  const enhancement = getProductEnhancement(product.sku);
  const imageUrl = product.image || enhancement.image;
  const originalPrice = product.originalPrice || enhancement.originalPrice;
  const discountPercent = Math.round(
    ((originalPrice - product.price) / originalPrice) * 100
  );
  const reviewsCount = enhancement.reviewsCount;
  const badge = enhancement.badge;

  return (
    <div
      className={`group rounded-3xl p-4 flex flex-col justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-2xl hover:-translate-y-1.5 hover:scale-[1.01] border relative overflow-hidden backdrop-blur-sm ${
        t.isDark
          ? "bg-gradient-to-b from-[#181612]/95 via-[#13110e]/95 to-[#0e0d0a]/95 border-amber-500/25 shadow-[inset_0_1px_1px_rgba(245,197,66,0.25),0_10px_25px_rgba(0,0,0,0.5)] hover:border-amber-400/60 hover:shadow-[0_20px_45px_rgba(245,197,66,0.18)]"
          : "bg-gradient-to-b from-white via-[#FCFBF8] to-[#F8F6F0] border-neutral-200/90 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_8px_20px_rgba(0,0,0,0.06)] hover:border-neutral-900 hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)]"
      }`}
    >
      {/* Glossy Sheen Sweep on Hover */}
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 dark:via-amber-400/10 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none z-20" />
      {/* Specular Top Rim */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none z-20" />
      <div>
        {/* Product Image Frame */}
        <div
          role="button"
          tabIndex={0}
          aria-label={`View ${product.name} details`}
          onClick={() => onOpenDetails(product)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenDetails(product);
            }
          }}
          className="relative h-56 rounded-2xl flex items-center justify-center cursor-pointer overflow-hidden mb-4 bg-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-[#F5C542]"
        >
          {/* Skeleton placeholder while image loads */}
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center opacity-30 animate-pulse">
              <span className="text-4xl">📦</span>
            </div>
          )}

          {/* Real Studio Image with Lazy Loading & Fixed Dimensions */}
          <img
            src={imageUrl.replace("w=800", "w=480").replace("q=80", "q=75")}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width="320"
            height="224"
            onLoad={() => setImageLoaded(true)}
            className={`w-full h-full object-contain p-3 transition-transform duration-700 ease-out group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Dark gradient overlay on bottom of image */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Quick View Hover Pill */}
          <button
            type="button"
            aria-label={`Quick view specifications for ${product.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(product);
            }}
            className="absolute bottom-3 inset-x-4 py-2 rounded-xl text-xs font-bold text-white bg-black/80 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-1.5 shadow-lg hover:bg-black"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View & Specs</span>
          </button>

          {/* Top Left: Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {badge && (
              <span
                className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-md shadow-sm ${
                  t.isDark
                    ? "bg-[#d9a83e] text-[#17140d]"
                    : "bg-[#059669] text-white"
                }`}
              >
                {badge}
              </span>
            )}
            <span
              className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-md border ${
                t.isDark
                  ? "bg-[#1c1b18]/90 text-[#f5e7bf] border-[#d9a83e]/30"
                  : "bg-white/95 text-[#18181B] border-[#E4E4E7] shadow-xs"
              }`}
            >
              {product.category}
            </span>
          </div>

          {/* Top Right: Stock Indicator */}
          <div className="absolute top-2.5 right-2.5 z-10">
            {product.stock <= 5 ? (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-500/90 text-white backdrop-blur-md flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                <span>Only {product.stock} left</span>
              </span>
            ) : (
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-md flex items-center gap-1 ${
                  t.isDark
                    ? "bg-[#1e3324]/90 text-[#86efac] border border-emerald-500/30"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>In Stock</span>
              </span>
            )}
          </div>
        </div>

        {/* Rating & SKU Meta */}
        <div className="flex items-center justify-between mb-1.5 text-xs">
          <div className="flex items-center gap-1 font-semibold text-amber-500">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.floor(product.rating || 4.8)
                      ? "fill-amber-400 text-amber-400"
                      : "text-neutral-300"
                  }`}
                />
              ))}
            </div>
            <span className="font-bold text-[11px] ml-0.5">
              {product.rating || "4.8"}
            </span>
            <span className="text-[10px] opacity-60">({reviewsCount})</span>
          </div>

          <span className="font-mono text-[10px] opacity-50 uppercase">
            {product.sku}
          </span>
        </div>

        {/* Title */}
        <h3 className="mb-1.5">
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            aria-label={`View details for ${product.name}`}
            className="font-black text-sm sm:text-base leading-snug line-clamp-1 cursor-pointer hover:underline transition-colors text-left w-full"
          >
            {product.name}
          </button>
        </h3>

        {/* Description snippet */}
        <p className="text-xs opacity-75 line-clamp-2 mb-3 leading-relaxed">
          {product.description}
        </p>

        {/* Express Delivery Badge */}
        <div className="flex items-center gap-1.5 text-[10px] font-semibold opacity-85 mb-3">
          <Truck className={`w-3 h-3 shrink-0 ${t.isDark ? "text-amber-400" : "text-[#B45309]"}`} />
          <span>{enhancement.deliveryEstimate}</span>
        </div>
      </div>

      {/* Pricing & Footer Actions */}
      <div className="pt-3 border-t border-current/10">
        <div className="flex items-baseline justify-between mb-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg sm:text-xl font-black text-[#18181B] dark:text-[#f5f4ef]">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {originalPrice > product.price && (
              <span className="text-xs line-through opacity-70">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {discountPercent > 0 && (
            <span
              className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                t.isDark
                  ? "bg-[#d9a83e]/20 text-[#f5e7bf]"
                  : "bg-[#FEF3C7] text-[#18181B] font-black border border-[#FDE68A]"
              }`}
            >
              -{discountPercent}% OFF
            </span>
          )}
        </div>

        {/* 30-Day Price Trend Link */}
        <div className="flex items-center justify-between mb-2 text-[10px]">
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            className="flex items-center gap-1 font-bold text-emerald-500 hover:text-emerald-400 transition"
          >
            <TrendingDown className="w-3 h-3" />
            <span>Price Trend & History Graph</span>
          </button>
          <span className="opacity-50 font-mono text-[9px]">30d Low</span>
        </div>

        {/* Action Buttons Row */}
        <div className="grid grid-cols-5 gap-2">
          {/* Ask AI Contextual Pill */}
          <button
            type="button"
            onClick={() => onAskAiAboutProduct(product)}
            title={`Ask AI: Is ${product.name} eligible for 7-day return & warranty?`}
            aria-label={`Ask AI about ${product.name}`}
            className={`col-span-2 px-2.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition active:scale-95 ${
              t.isDark
                ? "bg-[#23221e] hover:bg-[#2d2b24] text-[#f5e7bf] border-[#d9a83e]/30"
                : "bg-neutral-100 hover:bg-neutral-200 text-[#18181B] border-neutral-300"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-500" />
            <span className="truncate">Ask AI</span>
          </button>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              triggerFlyToCart(rect.left + rect.width / 2, rect.top + rect.height / 2, imageUrl);
              onAddToCart(product);
              window.dispatchEvent(new CustomEvent("shopease:cart_badge_bounce"));
            }}
            disabled={product.stock <= 0}
            aria-label={isAdded ? `${product.name} added to cart` : `Add ${product.name} to cart`}
            className={`col-span-3 px-3 py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-40 ${
              isAdded
                ? "bg-[#242e35] text-white shadow-md shadow-[#242e35]/30"
                : t.primaryButton
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span className="truncate">Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
