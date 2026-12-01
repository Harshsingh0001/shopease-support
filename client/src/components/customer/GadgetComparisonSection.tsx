import React, { useState } from "react";
import { ArrowRight, Sparkles, Check, Scale, ChevronRight } from "lucide-react";
import type { Product } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

interface GadgetComparisonSectionProps {
  onAskAi: (query: string) => void;
  onOpenProductDetails?: (product: Product) => void;
  products: Product[];
}

interface ComparisonPair {
  id: string;
  category: string;
  itemA: {
    sku: string;
    brand: string;
    name: string;
    price: string;
    image: string;
    specs: string[];
    watermark: string;
  };
  itemB: {
    brand: string;
    name: string;
    price: string;
    image: string;
    specs: string[];
    watermark: string;
  };
  keyAdvantage: string;
}

export const GadgetComparisonSection: React.FC<GadgetComparisonSectionProps> = ({
  onAskAi,
  onOpenProductDetails,
  products,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);

  const comparisonPairs: ComparisonPair[] = [
    {
      id: "comp-audio",
      category: "Audio & ANC",
      itemA: {
        sku: "PRD-001",
        brand: "ShopEase Studio",
        name: "Wireless ANC Headphones",
        price: "₹2,499",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
        specs: ["Active Hybrid 35dB ANC", "30h Battery Life", "Fast USB-C 10m = 5h", "210g Ergonomic"],
        watermark: "STUDIO",
      },
      itemB: {
        brand: "boAt",
        name: "Rockerz 550 ANC Edition",
        price: "₹2,999",
        image: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&auto=format&fit=crop&q=60",
        specs: ["Standard Passive ANC", "20h Battery Life", "Standard Micro-USB", "245g Over-ear"],
        watermark: "ROCKERZ",
      },
      keyAdvantage: "ShopEase Studio delivers 50% longer battery life and hybrid 35dB noise cancellation at ₹500 less.",
    },
    {
      id: "comp-watch",
      category: "Smartwatches",
      itemA: {
        sku: "PRD-002",
        brand: "ShopEase Chrono",
        name: "Everyday AMOLED Smartwatch",
        price: "₹3,999",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
        specs: ["1.43\" Ultra AMOLED 60Hz", "BT 5.3 HD Dual-mic Calling", "IP68 Swim-proof 5ATM", "7-Day Active Battery"],
        watermark: "CHRONO",
      },
      itemB: {
        brand: "Noise",
        name: "ColorFit Ultra 3",
        price: "₹3,499",
        image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&auto=format&fit=crop&q=60",
        specs: ["1.78\" TFT Standard Display", "BT 5.1 Single-mic Calling", "IP67 Splash Resistant", "4-Day Battery Life"],
        watermark: "COLORFIT",
      },
      keyAdvantage: "Everyday AMOLED features true 60Hz smooth refresh rate and full IP68 water submersion.",
    },
    {
      id: "comp-shoes",
      category: "Athletic Footwear",
      itemA: {
        sku: "PRD-003",
        brand: "ShopEase Runner",
        name: "Ergonomic CloudFoam Shoes",
        price: "₹2,199",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60",
        specs: ["Dual-density CloudFoam", "220g Marathon Ultralight", "Breathable Engineered Knit", "Ortholite Anti-microbial Insole"],
        watermark: "RUNNER",
      },
      itemB: {
        brand: "Nike",
        name: "Revolution 6 Next Nature",
        price: "₹2,695",
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&auto=format&fit=crop&q=60",
        specs: ["Standard Phylon Foam", "275g Street Weight", "Recycled Mesh Fabric", "Basic Molded Insole"],
        watermark: "NIKE",
      },
      keyAdvantage: "Ergonomic CloudFoam saves ₹496 while offering superior impact shock absorption for daily running.",
    },
  ];

  const currentPair = comparisonPairs[selectedPairIndex];

  const handleOpenProduct = (sku: string) => {
    const matched = products.find((p) => p.sku === sku);
    if (matched && onOpenProductDetails) {
      onOpenProductDetails(matched);
    }
  };

  return (
    <div className="space-y-4 pt-2">
      {/* Header Matching Screenshot 2: "Popular Comparison" and "START NEW GADGET COMPARISON →" */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-50">
              Popular Comparison
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Scale className="w-3 h-3" />
              <span>Side-by-side</span>
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Compare head-to-head verified specs, real lab testing, and value for money
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskAi(
              "Compare ShopEase products with leading market alternatives. Show a table of specs, prices, and pros/cons."
            )
          }
          className="text-xs font-black tracking-wider uppercase text-neutral-700 dark:text-amber-400 hover:text-black dark:hover:text-amber-300 flex items-center gap-1.5 transition group"
        >
          <span>START NEW GADGET COMPARISON</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Selector Pills for 3 Comparisons */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {comparisonPairs.map((pair, idx) => (
          <button
            key={pair.id}
            type="button"
            onClick={() => setSelectedPairIndex(idx)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
              selectedPairIndex === idx
                ? "bg-black text-white dark:bg-amber-400 dark:text-black shadow-xs"
                : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            }`}
          >
            {pair.category}: {pair.itemA.brand.replace("ShopEase ", "")} vs {pair.itemB.brand}
          </button>
        ))}
      </div>

      {/* Main Comparison Card Layout */}
      <div
        className={`rounded-3xl p-5 sm:p-7 border transition-all ${
          t.isDark
            ? "bg-[#141310] border-amber-500/20 text-neutral-100 shadow-xl"
            : "bg-white border-neutral-200/90 text-neutral-900 shadow-sm"
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 lg:gap-6 items-center">
          {/* Left Gadget (Item A - ShopEase Featured) */}
          <div className="md:col-span-5 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/60 dark:border-neutral-800/60 flex flex-col justify-between h-full relative overflow-hidden group">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
                  {currentPair.itemA.brand}
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  VERIFIED CHOICE
                </span>
              </div>
              <h3
                onClick={() => handleOpenProduct(currentPair.itemA.sku)}
                className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 mt-1 cursor-pointer hover:text-amber-500 transition line-clamp-1"
              >
                {currentPair.itemA.name}
              </h3>
              <div className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-neutral-50 mt-1">
                {currentPair.itemA.price}
              </div>

              {/* Image with background watermark */}
              <div
                onClick={() => handleOpenProduct(currentPair.itemA.sku)}
                className="relative h-36 sm:h-44 flex items-center justify-center my-3 cursor-pointer overflow-hidden rounded-xl bg-neutral-100/60 dark:bg-neutral-800/40"
              >
                <div className="absolute inset-0 flex items-center justify-center font-black text-4xl sm:text-5xl tracking-widest text-neutral-400/50 dark:text-neutral-600/40 uppercase select-none pointer-events-none whitespace-nowrap z-0">
                  {currentPair.itemA.watermark}
                </div>

                <img
                  src={currentPair.itemA.image}
                  alt={currentPair.itemA.name}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 max-h-32 sm:max-h-40 max-w-[85%] object-contain drop-shadow-md mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Spec Bullet List */}
              <div className="space-y-1.5 pt-2 border-t border-current/10">
                {currentPair.itemA.specs.map((spec, sIdx) => (
                  <div key={sIdx} className="text-xs flex items-center gap-2 font-medium">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleOpenProduct(currentPair.itemA.sku)}
              className="mt-4 w-full py-2 px-3 rounded-xl text-xs font-bold bg-neutral-900 hover:bg-black text-white dark:bg-amber-400 dark:text-black dark:hover:bg-amber-300 transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View Verified Product</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* VS Divider (Center Column) */}
          <div className="md:col-span-1 flex flex-col items-center justify-center py-2 md:py-0">
            <div className="w-11 h-11 rounded-full bg-neutral-900 text-white dark:bg-amber-400 dark:text-black font-black text-xs flex items-center justify-center shadow-lg ring-4 ring-neutral-100 dark:ring-neutral-800">
              VS
            </div>
            <div className="text-[11px] font-bold text-neutral-400 mt-2 uppercase tracking-widest hidden md:block">
              COMPARE
            </div>
          </div>

          {/* Right Gadget (Item B - Market Competitor) */}
          <div className="md:col-span-5 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/60 dark:border-neutral-800/60 flex flex-col justify-between h-full relative overflow-hidden group">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400">
                  {currentPair.itemB.brand}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400">
                  MARKET BENCHMARK
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-neutral-100 mt-1 line-clamp-1">
                {currentPair.itemB.name}
              </h3>
              <div className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-neutral-50 mt-1">
                {currentPair.itemB.price}
              </div>

              {/* Image with background watermark */}
              <div className="relative h-36 sm:h-44 flex items-center justify-center my-3 overflow-hidden rounded-xl bg-neutral-100/60 dark:bg-neutral-800/40">
                <div className="absolute inset-0 flex items-center justify-center font-black text-4xl sm:text-5xl tracking-widest text-neutral-400/50 dark:text-neutral-600/40 uppercase select-none pointer-events-none whitespace-nowrap z-0">
                  {currentPair.itemB.watermark}
                </div>

                <img
                  src={currentPair.itemB.image}
                  alt={currentPair.itemB.name}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 max-h-32 sm:max-h-40 max-w-[85%] object-contain drop-shadow-md mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Spec Bullet List */}
              <div className="space-y-1.5 pt-2 border-t border-current/10">
                {currentPair.itemB.specs.map((spec, sIdx) => (
                  <div key={sIdx} className="text-xs flex items-center gap-2 font-medium opacity-80">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 shrink-0" />
                    <span>{spec}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Compare ${currentPair.itemA.brand} ${currentPair.itemA.name} with ${currentPair.itemB.brand} ${currentPair.itemB.name}. Which one has better build quality, warranty, and customer reviews?`
                )
              }
              className="mt-4 w-full py-2 px-3 rounded-xl text-xs font-bold border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition flex items-center justify-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Ask AI Verdict</span>
            </button>
          </div>
        </div>

        {/* Bottom AI Advantage Pill */}
        <div className="mt-4 pt-4 border-t border-current/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-500/5 dark:bg-amber-400/5 p-3.5 rounded-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-black font-black text-[10px] uppercase">
              AI VERDICT
            </span>
            <span>{currentPair.keyAdvantage}</span>
          </div>

          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Deep dive comparison: ${currentPair.itemA.brand} ${currentPair.itemA.name} vs ${currentPair.itemB.brand} ${currentPair.itemB.name}. Give me 3 reasons to buy each.`
              )
            }
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Ask Deep Dive Analysis</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
