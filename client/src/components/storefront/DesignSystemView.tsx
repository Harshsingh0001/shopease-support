import React from "react";
import { ArrowLeft, Heart, ShoppingBag, ArrowRight } from "lucide-react";
import { DEPARTMENTS, MOCK_PRODUCTS, formatINR } from "../../data/mockStorefront";
import { Button } from "./Button";
import { CategoryTile } from "./CategoryTile";
import { ProductCard } from "./ProductCard";
import { SectionHeader } from "./SectionHeader";

interface DesignSystemViewProps {
  onBackHome: () => void;
}

const COLOR_TOKENS = [
  { name: "Ivory", hex: "#F5F1E9", role: "Page background" },
  { name: "Surface", hex: "#FFFFFF", role: "Cards & menus" },
  { name: "Surface Rail", hex: "#FAF7F0", role: "MegaMenu left rail" },
  { name: "Image Well", hex: "#F3EEE3", role: "Product photo well" },
  { name: "Ink", hex: "#17181A", role: "Primary text & CTA" },
  { name: "Muted", hex: "#6B6860", role: "Secondary descriptions" },
  { name: "Bronze", hex: "#8A6A3E", role: "Single accent" },
  { name: "Success", hex: "#0B6B4F", role: "Discount tag text" },
  { name: "Danger", hex: "#B42318", role: "Sign out only" },
];

export const DesignSystemView: React.FC<DesignSystemViewProps> = ({
  onBackHome,
}) => {
  return (
    <div className="storefront-ivory-bg min-h-screen w-full">
      <div className="max-w-[1472px] mx-auto px-6 lg:px-16 py-12 space-y-16">
        <div className="flex items-center justify-between border-b border-[rgba(23,24,26,0.08)] pb-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6A3E] mb-1">
              SHOPEASE DESIGN SYSTEM
            </div>
            <h1 className="text-[32px] sm:text-[44px] font-light tracking-[-0.03em] text-[#17181A]">
              Tokens, typography and components
            </h1>
          </div>
          <Button variant="secondary" size="md" onClick={onBackHome}>
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Back to store</span>
          </Button>
        </div>

        {/* 1. Colors */}
        <section>
          <SectionHeader title="Color palette" eyebrow="TOKENS" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {COLOR_TOKENS.map((c) => (
              <div
                key={c.name}
                className="rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-3"
              >
                <div
                  style={{ backgroundColor: c.hex }}
                  className="h-20 rounded-[14px] border border-[rgba(23,24,26,0.08)] mb-3"
                />
                <div className="text-[14px] font-medium text-[#17181A]">
                  {c.name}
                </div>
                <div className="text-[12px] text-[#6B6860] tabular-nums">
                  {c.hex} &middot; {c.role}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Type scale */}
        <section>
          <SectionHeader title="Type scale" eyebrow="INTER 300–600" />
          <div className="rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-1">
                Hero H1 &middot; 86px / 300 / -0.04em
              </div>
              <div className="text-[44px] sm:text-[64px] font-light tracking-[-0.04em] leading-[1.05] text-[#17181A]">
                Everything you <span className="text-[#8A6A3E]">love</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-1">
                Section Title &middot; 32px / 300 / -0.02em
              </div>
              <div className="text-[32px] font-light tracking-[-0.02em] text-[#17181A]">
                Shop by category
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-1">
                Body &middot; 15px / 400 / 1.6
              </div>
              <p className="text-[15px] leading-[1.6] text-[#6B6860] max-w-xl">
                Clothing, footwear, wearables, accessories and electronics. All
                verified, delivered fast and backed by a seven-day replacement
                promise.
              </p>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-1">
                Tabular INR Pricing
              </div>
              <div className="text-[22px] font-normal text-[#17181A] tabular-nums">
                {formatINR(2799)} &nbsp; {formatINR(104900)}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Buttons */}
        <section>
          <SectionHeader title="Buttons" eyebrow="INTERACTION" />
          <div className="rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-6 sm:p-8 flex flex-wrap items-center gap-4">
            <Button variant="primary">Shop all categories</Button>
            <Button variant="secondary">Today&apos;s deals</Button>
            <Button variant="tertiary">
              <span>View all</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Button>
            <Button variant="icon" aria-label="Wishlist icon button">
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </Button>
            <Button variant="icon" aria-label="Cart icon button">
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </Button>
          </div>
        </section>

        {/* 4. Cards */}
        <section>
          <SectionHeader title="Cards &amp; tiles" eyebrow="SURFACES" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-3">
              <CategoryTile department={DEPARTMENTS[0]} onSelect={() => {}} />
            </div>
            <div className="lg:col-span-4">
              <ProductCard
                product={MOCK_PRODUCTS[0]}
                variant="vertical"
                onAddToCart={() => {}}
              />
            </div>
            <div className="lg:col-span-5">
              <ProductCard
                product={MOCK_PRODUCTS[4]}
                variant="horizontal"
                onAddToCart={() => {}}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
