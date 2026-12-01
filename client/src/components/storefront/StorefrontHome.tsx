import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, MessageSquare } from "lucide-react";
import {
  DEPARTMENTS,
  MOCK_PRODUCTS,
  formatINR,
  type DepartmentDefinition,
  type DepartmentId,
  type StorefrontProduct,
} from "../../data/mockStorefront";
import { Button } from "./Button";
import { CategoryTile } from "./CategoryTile";
import { ProductCard } from "./ProductCard";
import { ProductIllustration } from "./ProductIllustration";
import { Rail } from "./Rail";
import { SectionHeader } from "./SectionHeader";

export interface StorefrontHomeProps {
  cartProductIds: string[];
  onAddToCart: (product: StorefrontProduct, sourceRect?: DOMRect) => void;
  onGoToCart: () => void;
  onOpenProduct: (product: StorefrontProduct) => void;
  onSelectCategory: (query: string, deptId?: DepartmentId) => void;
  onOpenAllCategories: () => void;
  onOpenAssistant: () => void;
  onOpenDesignSystem: () => void;
}

export const StorefrontHome: React.FC<StorefrontHomeProps> = ({
  cartProductIds,
  onAddToCart,
  onGoToCart,
  onOpenProduct,
  onSelectCategory,
  onOpenAllCategories,
  onOpenAssistant,
  onOpenDesignSystem,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = (delayIndex: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.7,
            delay: delayIndex * 0.09,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  const denimProduct =
    MOCK_PRODUCTS.find((p) => p.id === "prd-denim-jacket") || MOCK_PRODUCTS[0];
  const sneakerProduct =
    MOCK_PRODUCTS.find((p) => p.id === "prd-cloud-sneakers") || MOCK_PRODUCTS[1];
  const watchProduct =
    MOCK_PRODUCTS.find((p) => p.id === "prd-chrono-watch") || MOCK_PRODUCTS[2];

  const bestSellers = MOCK_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = MOCK_PRODUCTS.filter((p) => p.isNewArrival);
  const dealsUnder1999 = MOCK_PRODUCTS.filter((p) => p.price < 1999);

  return (
    <div className="storefront-ivory-bg min-h-screen w-full relative">
      <div className="max-w-[1472px] mx-auto px-6 lg:px-16 pt-10 lg:pt-14 pb-20 space-y-16">
        {/* =================================================================
            1. HERO (Two columns: Copy left, 3-tile collage right)
            ================================================================= */}
        <section
          aria-label="Featured collection"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        >
          {/* Left Column */}
          <motion.div {...fadeUp(0)} className="lg:col-span-6 space-y-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6A3E]">
              The complete store
            </div>

            <h1 className="text-[44px] sm:text-[64px] xl:text-[86px] font-light tracking-[-0.04em] leading-[1.05] text-[#17181A]">
              <span className="block">Everything you</span>
              <span className="block text-[#8A6A3E]">love, in one place.</span>
            </h1>

            <p className="text-[15px] sm:text-[16px] leading-[1.6] text-[#6B6860] max-w-[490px]">
              Clothing, footwear, wearables, accessories and electronics. All
              verified, delivered fast and backed by a seven-day replacement
              promise.
            </p>

            {/* Primary & Secondary Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Button variant="primary" onClick={onOpenAllCategories}>
                Shop all categories
              </Button>
              <Button
                variant="secondary"
                onClick={() => onSelectCategory("deals", "deals")}
              >
                Today&apos;s deals
              </Button>
            </div>

            {/* Trust Row */}
            <div className="pt-2 flex flex-wrap items-center gap-x-8 gap-y-3">
              {[
                { title: "Free delivery", sub: "Above ₹999" },
                { title: "7-day returns", sub: "No questions asked" },
                { title: "Verified brands", sub: "100% authentic" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-[#8A6A3E] mt-0.5 shrink-0"
                    strokeWidth={1.5}
                  />
                  <div>
                    <div className="text-[13px] font-medium text-[#17181A] leading-tight">
                      {item.title}
                    </div>
                    <div className="text-[11.5px] text-[#6B6860] leading-tight mt-0.5 tabular-nums">
                      {item.sub}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: 3-Tile Collage */}
          <motion.div
            {...fadeUp(1)}
            className="lg:col-span-6 grid grid-cols-12 gap-4 sm:gap-5 h-auto sm:h-[430px]"
          >
            {/* Tall Left Tile */}
            <button
              type="button"
              onClick={() => onOpenProduct(denimProduct)}
              aria-label={`View ${denimProduct.name}, ${formatINR(denimProduct.price)}`}
              className="col-span-12 sm:col-span-7 h-[320px] sm:h-full rounded-[22px] bg-[#E7DAC3] p-5 flex flex-col justify-between relative overflow-hidden group cursor-pointer storefront-card-hover storefront-focus-ring text-left"
            >
              <div className="flex-1 flex items-center justify-center">
                <div className="w-[210px] h-[210px] sm:w-[240px] sm:h-[240px] rounded-full bg-white/85 flex items-center justify-center p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
                  <ProductIllustration
                    kind={denimProduct.visual}
                    className="w-full h-full"
                  />
                </div>
              </div>
              <div className="h-[44px] rounded-full bg-white/95 px-4 flex items-center justify-between gap-2 shadow-2xs">
                <span className="text-[13.5px] font-medium text-[#17181A] truncate">
                  {denimProduct.name}
                </span>
                <span className="text-[13.5px] font-medium text-[#8A6A3E] tabular-nums shrink-0">
                  {formatINR(denimProduct.price)}
                </span>
              </div>
            </button>

            {/* Stacked Right Tiles */}
            <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-4 sm:gap-5 h-full">
              {/* Top Right Tile */}
              <button
                type="button"
                onClick={() => onOpenProduct(sneakerProduct)}
                aria-label={`View ${sneakerProduct.name}, ${formatINR(sneakerProduct.price)}`}
                className="h-[205px] rounded-[22px] bg-[#DCE4F0] p-4 flex flex-col justify-between relative overflow-hidden group cursor-pointer storefront-card-hover storefront-focus-ring text-left"
              >
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-[116px] h-[116px] rounded-full bg-white/90 flex items-center justify-center p-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
                    <ProductIllustration
                      kind={sneakerProduct.visual}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                <div className="h-[38px] rounded-full bg-white/95 px-3.5 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#17181A] truncate">
                    {sneakerProduct.name}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#8A6A3E] tabular-nums shrink-0">
                    {formatINR(sneakerProduct.price)}
                  </span>
                </div>
              </button>

              {/* Bottom Right Tile */}
              <button
                type="button"
                onClick={() => onOpenProduct(watchProduct)}
                aria-label={`View ${watchProduct.name}, ${formatINR(watchProduct.price)}`}
                className="h-[205px] rounded-[22px] bg-[#EFDCCB] p-4 flex flex-col justify-between relative overflow-hidden group cursor-pointer storefront-card-hover storefront-focus-ring text-left"
              >
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-[116px] h-[116px] rounded-full bg-white/90 flex items-center justify-center p-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
                    <ProductIllustration
                      kind={watchProduct.visual}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                <div className="h-[38px] rounded-full bg-white/95 px-3.5 flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-[#17181A] truncate">
                    {watchProduct.name}
                  </span>
                  <span className="text-[12.5px] font-medium text-[#8A6A3E] tabular-nums shrink-0">
                    {formatINR(watchProduct.price)}
                  </span>
                </div>
              </button>
            </div>
          </motion.div>
        </section>

        {/* =================================================================
            2. SHOP BY CATEGORY (8 tiles in one row on desktop, snap scroll on mobile)
            ================================================================= */}
        <motion.section {...fadeUp(2)} aria-label="Shop by category">
          <SectionHeader
            title="Shop by category"
            actionLabel="View all"
            onAction={onOpenAllCategories}
          />

          <div className="flex xl:grid xl:grid-cols-8 gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
            {DEPARTMENTS.map((dept: DepartmentDefinition) => (
              <CategoryTile
                key={dept.id}
                department={dept}
                onSelect={(d) => onSelectCategory(d.label, d.id)}
              />
            ))}
          </div>
        </motion.section>

        {/* =================================================================
            3. BEST SELLERS (4 horizontal cards)
            ================================================================= */}
        <motion.section {...fadeUp(3)} aria-label="Best sellers">
          <SectionHeader
            title="Best sellers"
            actionLabel="View all"
            onAction={() => onSelectCategory("all")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {bestSellers.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                variant="horizontal"
                isInCart={cartProductIds.includes(prod.id)}
                onAddToCart={onAddToCart}
                onGoToCart={onGoToCart}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </div>
        </motion.section>

        {/* =================================================================
            4. NEW ARRIVALS (Horizontal snap-scroll rail)
            ================================================================= */}
        <Rail
          title="New arrivals"
          actionLabel="View all"
          onAction={() => onSelectCategory("all")}
        >
          {newArrivals.map((prod) => (
            <div
              key={prod.id}
              className="w-[260px] sm:w-[290px] shrink-0 snap-start"
            >
              <ProductCard
                product={prod}
                variant="vertical"
                isInCart={cartProductIds.includes(prod.id)}
                onAddToCart={onAddToCart}
                onGoToCart={onGoToCart}
                onOpenProduct={onOpenProduct}
              />
            </div>
          ))}
        </Rail>

        {/* =================================================================
            5. DEALS UNDER ₹1,999 (Horizontal snap-scroll rail)
            ================================================================= */}
        <Rail
          title="Deals under ₹1,999"
          actionLabel="View all"
          onAction={() => onSelectCategory("deals", "deals")}
        >
          {dealsUnder1999.map((prod) => (
            <div
              key={prod.id}
              className="w-[260px] sm:w-[290px] shrink-0 snap-start"
            >
              <ProductCard
                product={prod}
                variant="vertical"
                isInCart={cartProductIds.includes(prod.id)}
                onAddToCart={onAddToCart}
                onGoToCart={onGoToCart}
                onOpenProduct={onOpenProduct}
              />
            </div>
          ))}
        </Rail>

        {/* Quiet Editorial Footer with Design System link */}
        <footer className="pt-8 border-t border-[rgba(23,24,26,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[#6B6860]">
          <div className="flex items-center gap-4">
            <span className="font-semibold tracking-[0.32em] uppercase text-[#17181A]">
              SHOP<span className="text-[#8A6A3E]">EASE</span>
            </span>
            <span>Bengaluru, India</span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onOpenDesignSystem}
              className="text-[#8A6A3E] hover:text-[#755832] font-medium cursor-pointer storefront-focus-ring rounded"
            >
              Design system
            </button>
            <button
              type="button"
              onClick={onOpenAssistant}
              className="hover:text-[#17181A] transition-colors cursor-pointer storefront-focus-ring rounded"
            >
              Help and customer care
            </button>
          </div>
        </footer>
      </div>

      {/* Single Floating Assistant Button at Bottom Right */}
      <button
        type="button"
        onClick={onOpenAssistant}
        aria-label="Open ShopEase AI assistant"
        className="fixed bottom-6 right-6 z-[60] w-[52px] h-[52px] rounded-full bg-[#17181A] hover:bg-[#8A6A3E] text-white shadow-[0_12px_32px_-8px_rgba(23,24,26,0.35)] flex items-center justify-center transition-colors cursor-pointer storefront-focus-ring"
      >
        <MessageSquare className="w-5 h-5" strokeWidth={1.5} />
      </button>
    </div>
  );
};
