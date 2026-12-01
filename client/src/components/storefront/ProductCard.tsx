import React, { useState } from "react";
import { Plus, Check, ArrowRight } from "lucide-react";
import { formatINR, type StorefrontProduct } from "../../data/mockStorefront";
import { ProductIllustration } from "./ProductIllustration";

export interface ProductCardProps {
  product: StorefrontProduct;
  variant?: "vertical" | "horizontal";
  isInCart?: boolean;
  onAddToCart: (product: StorefrontProduct, sourceRect?: DOMRect) => void;
  onGoToCart?: () => void;
  onOpenProduct?: (product: StorefrontProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  variant = "vertical",
  isInCart = false,
  onAddToCart,
  onGoToCart,
  onOpenProduct,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if ((justAdded || isInCart) && onGoToCart) {
      onGoToCart();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    onAddToCart(product, rect);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2200);
  };

  if (variant === "horizontal") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenProduct?.(product)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenProduct?.(product);
          }
        }}
        aria-label={`View ${product.name}`}
        className="group rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-[12px] flex items-center gap-3.5 cursor-pointer storefront-card-hover storefront-focus-ring"
      >
        {/* Left Image Well */}
        <div className="w-[76px] h-[76px] 2xl:w-[88px] 2xl:h-[88px] rounded-[16px] bg-[#F3EEE3] p-2.5 flex items-center justify-center shrink-0 overflow-hidden">
          <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
            <ProductIllustration kind={product.visual} className="w-full h-full" />
          </div>
        </div>

        {/* Middle Info */}
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6A3E] truncate">
            {product.category}
          </div>
          <div className="text-[15px] 2xl:text-[16px] font-medium text-[#17181A] leading-snug mt-0.5 truncate">
            {product.name}
          </div>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-[18px] font-medium text-[#17181A] tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-[13px] text-[#6B6860] line-through tabular-nums">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Right Bronze + Add Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={
            justAdded || isInCart
              ? `${product.name} in bag, go to cart`
              : `Add ${product.name} to bag`
          }
          className={`w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer storefront-focus-ring ${
            justAdded || isInCart
              ? "bg-[#17181A] text-white"
              : "bg-[#8A6A3E] hover:bg-[#755832] text-white"
          }`}
        >
          {justAdded || isInCart ? (
            <Check className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Plus className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenProduct?.(product)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenProduct?.(product);
        }
      }}
      aria-label={`View ${product.name}`}
      className="group rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-[12px] flex flex-col justify-between cursor-pointer storefront-card-hover storefront-focus-ring"
    >
      {/* 4:3 Image Well with Faint 6% Watermark Behind Product + Quick Add Slide-up */}
      <div className="relative aspect-[4/3] rounded-[16px] bg-[#F3EEE3] overflow-hidden flex items-center justify-center p-5">
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-[34px] sm:text-[40px] font-semibold tracking-[0.14em] uppercase text-[#17181A]/[0.06] select-none pointer-events-none"
        >
          {product.watermark}
        </span>

        <div className="relative z-10 w-[72%] h-[78%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
          <ProductIllustration kind={product.visual} className="w-full h-full" />
        </div>

        {/* Slide-up Quick Add Button on Hover */}
        <div className="absolute left-3 right-3 bottom-3 z-20 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
          <button
            type="button"
            onClick={handleQuickAdd}
            className={`w-full h-[38px] rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer storefront-focus-ring ${
              justAdded
                ? "bg-[#0B6B4F] text-white"
                : isInCart
                ? "bg-[#17181A] text-white"
                : "bg-white/95 hover:bg-[#17181A] text-[#17181A] hover:text-white border border-[rgba(23,24,26,0.12)]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Added</span>
              </>
            ) : isInCart ? (
              <>
                <span>Go to cart</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Quick add</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-1.5 pt-3.5 pb-1.5 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6A3E]">
          {product.category}
        </div>
        <h3 className="text-[18px] font-medium text-[#17181A] leading-snug truncate">
          {product.name}
        </h3>

        <div className="flex items-center flex-wrap gap-2 pt-0.5">
          <span className="text-[22px] font-normal text-[#17181A] tabular-nums leading-none">
            {formatINR(product.price)}
          </span>
          {product.originalPrice > product.price && (
            <span className="text-[14px] text-[#6B6860] line-through tabular-nums">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#E3F3EC] text-[#0B6B4F] text-[11px] font-semibold tabular-nums">
              {discountPercent}% off
            </span>
          )}
        </div>

        <div className="text-[13px] text-[#6B6860] pt-0.5 truncate">
          {product.deliveryMeta}
        </div>
      </div>
    </div>
  );
};
