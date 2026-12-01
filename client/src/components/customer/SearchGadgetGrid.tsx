import React, { useState } from "react";
import {
  Headphones,
  Watch,
  Footprints,
  Shirt,
  Briefcase,
  Layers,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

interface SearchGadgetGridProps {
  onSelectBrandOrCategory: (query: string) => void;
  onAskAi: (query: string) => void;
}

type TabType = "brand" | "category" | "budget" | "feature";

export const SearchGadgetGrid: React.FC<SearchGadgetGridProps> = ({
  onSelectBrandOrCategory,
  onAskAi,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const [activeTab, setActiveTab] = useState<TabType>("brand");

  // 1. Brand Tiles (Matching Screenshot 2 Grid Layout)
  const brandsList = [
    { name: "Apple", icon: "🍎", tag: "Premium iOS & M-Series" },
    { name: "Sony", icon: "🎧", tag: "Industry-leading ANC" },
    { name: "Samsung", icon: "📱", tag: "AMOLED & Galaxy Ecosystem" },
    { name: "boAt", icon: "⚡", tag: "Signature Sound & Bass" },
    { name: "Noise", icon: "⌚", tag: "Smartwatches & Wearables" },
    { name: "Realme", icon: "🟡", tag: "Value Tech Innovations" },
    { name: "Nike", icon: "👟", tag: "Dynamic Athletic Footwear" },
    { name: "Adidas", icon: "⚡", tag: "CloudFoam & Boost Gear" },
    { name: "Levi's", icon: "👖", tag: "Authentic Vintage Denim" },
    { name: "JBL", icon: "🔊", tag: "Pro Sound & Bass Boost" },
    { name: "Logitech", icon: "⌨️", tag: "Gaming & Productivity" },
    { name: "OnePlus", icon: "🔴", tag: "Fast Charge & Flagship Tech" },
    { name: "Puma", icon: "🐆", tag: "Performance Running" },
    { name: "Zebronics", icon: "🎵", tag: "Affordable Audio" },
    { name: "Dell", icon: "💻", tag: "Laptops & Monitors" },
    { name: "Fastrack", icon: "⏱️", tag: "Youth Trends & Watches" },
    { name: "Sennheiser", icon: "🎼", tag: "Audiophile Sound" },
    { name: "Bose", icon: "🔇", tag: "QuietComfort Silence" },
    { name: "Anker", icon: "🔋", tag: "GaN Fast Chargers" },
    { name: "Amazfit", icon: "📊", tag: "GPS Sports Trackers" },
    { name: "Casio", icon: "⌚", tag: "G-Shock Rugged Time" },
    { name: "Keychron", icon: "🕹️", tag: "Custom Mechanicals" },
    { name: "Under Armour", icon: "🏃", tag: "HeatGear Fitness" },
    { name: "Fire-Boltt", icon: "🔥", tag: "BT Calling Watches" },
  ];

  // 2. Category Tiles
  const categoriesList = [
    { name: "Audio and ANC", icon: Headphones, tag: "Over-ear, TWS & Neckbands" },
    { name: "Smartwatches", icon: Watch, tag: "AMOLED & Calling Watches" },
    { name: "Running Footwear", icon: Footprints, tag: "Lightweight Marathon Trainers" },
    { name: "Denim & Jackets", icon: Shirt, tag: "Heavyweight Cotton Apparel" },
    { name: "Travel Backpacks", icon: Briefcase, tag: "Weatherproof Laptop Packs" },
    { name: "Mechanical Keyboards", icon: Layers, tag: "RGB & Hot-swappable" },
    { name: "Active Earbuds", icon: Headphones, tag: "IPX7 Sweatproof Sports" },
    { name: "Wireless Chargers", icon: Sparkles, tag: "Qi2 15W Fast Magnetic" },
  ];

  // 3. Budget Filter Tiles
  const budgetList = [
    { label: "Under ₹1,499", query: "budget under 1499", icon: "🏷️", tag: "Pocket-friendly Gear" },
    { label: "₹1,500 - ₹2,999", query: "budget 1500 to 2999", icon: "💎", tag: "Popular Mid-Tier" },
    { label: "₹3,000 - ₹4,999", query: "budget 3000 to 4999", icon: "⭐", tag: "Pro Features" },
    { label: "₹5,000 - ₹9,999", query: "budget 5000 to 9999", icon: "👑", tag: "Flagship Audio & Tech" },
    { label: "₹10,000 & Above", query: "premium flagship gear", icon: "🏆", tag: "Audiophile & Executive" },
    { label: "Special Offers & Deals", query: "discount deals up to 40% off", icon: "🔥", tag: "Max Savings Today" },
  ];

  // 4. Key Feature Filter Tiles
  const featureList = [
    { label: "Active Noise Cancellation", query: "Active Noise Cancellation ANC", icon: "🔇", tag: "Silence Ambient Noise" },
    { label: "AMOLED Always-On", query: "AMOLED Display", icon: "✨", tag: "Ultra Crisp Colors" },
    { label: "IP68 Water Resistance", query: "Waterproof IP68", icon: "💧", tag: "Rain & Swim Proof" },
    { label: "30+ Hours Battery", query: "Long battery life 30 hours", icon: "🔋", tag: "Multi-Day Power" },
    { label: "Fast USB-C Charging", query: "Fast USB-C Charging", icon: "⚡", tag: "10m Charge = 5h Play" },
    { label: "Tactile Mechanical Keys", query: "Mechanical Keyboard Switches", icon: "⌨️", tag: "Satisfying Typing" },
    { label: "Ergonomic CloudFoam", query: "Running Shoes Cushioning", icon: "☁️", tag: "Joint Impact Protection" },
    { label: "Anti-Theft Ballistic Nylon", query: "Waterproof Laptop Backpack", icon: "🛡️", tag: "Luggage Pass & 900D" },
  ];

  const handleTileClick = (itemQuery: string) => {
    onSelectBrandOrCategory(itemQuery);
  };

  return (
    <div
      className={`rounded-3xl p-6 sm:p-8 border shadow-xs transition-all ${
        t.isDark
          ? "bg-[#141310] border-amber-500/20 text-neutral-100"
          : "bg-white border-neutral-200/90 text-neutral-900 shadow-sm"
      }`}
    >
      {/* Header & Tabs (Matching Screenshot 2 Layout) */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-900 dark:text-neutral-50">
              Search Your Dream Gadget
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Filter verified ecosystem products by top brands, categories, budget tiers, or engineering features.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAskAi("Recommend the best gadgets across brands for my needs.")}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Brand Advisor</span>
          </button>
        </div>

        {/* Filter Tabs (Screenshot 2 style with outline pill) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("brand")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === "brand"
                ? "bg-[#C05621] text-white shadow-xs border border-[#9C4221]"
                : "border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300"
            }`}
          >
            Brand
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("category")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === "category"
                ? "bg-[#C05621] text-white shadow-xs border border-[#9C4221]"
                : "border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300"
            }`}
          >
            Category
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("budget")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === "budget"
                ? "bg-[#C05621] text-white shadow-xs border border-[#9C4221]"
                : "border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300"
            }`}
          >
            Budget / Price
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feature")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === "feature"
                ? "bg-[#C05621] text-white shadow-xs border border-[#9C4221]"
                : "border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 text-neutral-700 dark:text-neutral-300"
            }`}
          >
            Key Features
          </button>
        </div>
      </div>

      {/* Grid Content Area (Matching Screenshot 2 Grid Matrix) */}
      <div>
        {/* Tab A: Brand Matrix */}
        {activeTab === "brand" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
            {brandsList.map((brand) => (
              <button
                key={brand.name}
                type="button"
                onClick={() => handleTileClick(brand.name)}
                title={`Explore ${brand.name} gadgets`}
                className={`p-3 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-1.5 hover:-translate-y-0.5 hover:shadow-xs group cursor-pointer text-center ${
                  t.isDark
                    ? "bg-[#181612] border-neutral-800 hover:border-amber-500/40"
                    : "bg-neutral-50/80 border-neutral-200/80 hover:bg-white hover:border-neutral-300"
                }`}
              >
                <span className="text-xl group-hover:scale-115 transition-transform duration-200">
                  {brand.icon}
                </span>
                <span className="text-xs font-bold tracking-tight text-neutral-800 dark:text-neutral-200 group-hover:text-amber-500 transition line-clamp-1">
                  {brand.name}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Tab B: Category Matrix */}
        {activeTab === "category" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
            {categoriesList.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleTileClick(cat.name)}
                  className={`p-4 rounded-2xl border transition-all duration-200 flex items-center gap-3.5 hover:-translate-y-0.5 hover:shadow-xs group cursor-pointer text-left ${
                    t.isDark
                      ? "bg-[#181612] border-neutral-800 hover:border-amber-500/40"
                      : "bg-neutral-50/80 border-neutral-200/80 hover:bg-white hover:border-neutral-300"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-amber-500 transition truncate">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                      {cat.tag}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Tab C: Budget Tiers */}
        {activeTab === "budget" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {budgetList.map((tier) => (
              <button
                key={tier.label}
                type="button"
                onClick={() => handleTileClick(tier.query)}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center gap-1.5 hover:-translate-y-0.5 hover:shadow-xs group cursor-pointer text-center ${
                  t.isDark
                    ? "bg-[#181612] border-neutral-800 hover:border-amber-500/40"
                    : "bg-neutral-50/80 border-neutral-200/80 hover:bg-white hover:border-neutral-300"
                }`}
              >
                <span className="text-xl group-hover:scale-115 transition-transform duration-200">
                  {tier.icon}
                </span>
                <span className="text-xs font-bold tracking-tight text-neutral-900 dark:text-neutral-100 group-hover:text-amber-500 transition">
                  {tier.label}
                </span>
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                  {tier.tag}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Tab D: Key Features */}
        {activeTab === "feature" && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featureList.map((feat) => (
              <button
                key={feat.label}
                type="button"
                onClick={() => handleTileClick(feat.query)}
                className={`p-4 rounded-2xl border transition-all duration-200 flex items-center gap-3.5 hover:-translate-y-0.5 hover:shadow-xs group cursor-pointer text-left ${
                  t.isDark
                    ? "bg-[#181612] border-neutral-800 hover:border-amber-500/40"
                    : "bg-neutral-50/80 border-neutral-200/80 hover:bg-white hover:border-neutral-300"
                }`}
              >
                <span className="text-2xl group-hover:scale-115 transition-transform shrink-0">
                  {feat.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-amber-500 transition line-clamp-1">
                    {feat.label}
                  </div>
                  <div className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                    {feat.tag}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
