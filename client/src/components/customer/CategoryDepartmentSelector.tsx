import React, { useState, useRef } from "react";
import {
  Layers,
  Headphones,
  Watch,
  Footprints,
  Shirt,
  Briefcase,
  ChevronDown,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export interface SubCategoryItem {
  id: string;
  label: string;
  query: string;
  icon?: string;
  desc?: string;
}

export interface DepartmentItem {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  subcategories?: SubCategoryItem[];
}

interface CategoryDepartmentSelectorProps {
  totalProductsCount: number;
  onSelectDepartmentOrSubcategory: (category: string) => void;
}

export const CategoryDepartmentSelector: React.FC<CategoryDepartmentSelectorProps> = ({
  totalProductsCount,
  onSelectDepartmentOrSubcategory,
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [activeDeptId, setActiveDeptId] = useState<string>("clothes");
  const [hoveredDeptId, setHoveredDeptId] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Curated Luxury Departments
  const departments: DepartmentItem[] = [
    {
      id: "all",
      label: "All Items",
      subtitle: `${totalProductsCount} Curated`,
      icon: Layers,
      accentColor: "amber",
    },
    {
      id: "clothes",
      label: "Clothes & Fashion",
      subtitle: "Formals, Casuals & Winter",
      icon: Shirt,
      accentColor: "sky",
      subcategories: [
        { id: "all-clothes", label: "All Clothes & Fashion", query: "Apparel", icon: "✨", desc: "Complete luxury wardrobe" },
        { id: "formals", label: "Formals (Suits, Blazers & Shirts)", query: "Formals", icon: "👔", desc: "Italian blazers, Oxford shirts & trousers" },
        { id: "casuals", label: "Casuals (T-Shirts & Polos)", query: "Casuals", icon: "👕", desc: "Supima tees, Cuban linen & polos" },
        { id: "winter", label: "Winter Wear (Jackets & Sweaters)", query: "Winter", icon: "❄️", desc: "Goose-down puffers, trench & merino wool" },
        { id: "hoodies", label: "Heavyweight Hoodies", query: "Hoodie", icon: "🧥", desc: "450 GSM French Terry streetwear" },
        { id: "jeans", label: "Denim & Raw Selvedge", query: "Denim", icon: "👖", desc: "Vintage stone-washed & selvedge denim" },
        { id: "athleisure", label: "Athleisure & Joggers", query: "Joggers", icon: "🏃", desc: "Tech fleece & breathable performance" },
      ],
    },
    {
      id: "smartwatches",
      label: "Smartwatches & Wearables",
      subtitle: "AMOLED, GPS & Chrono",
      icon: Watch,
      accentColor: "emerald",
      subcategories: [
        { id: "all-watches", label: "All Smartwatches", query: "Wearables", icon: "⌚", desc: "Complete wearables collection" },
        { id: "amoled", label: "AMOLED Calling Watches", query: "AMOLED", icon: "✨", desc: "Bluetooth calling & retina displays" },
        { id: "sports-gps", label: "GPS Sports Trackers", query: "Sports", icon: "🏃", desc: "Rugged running, cycling & swim tracking" },
        { id: "classic-chrono", label: "Classic Chrono Watches", query: "Classic", icon: "⏱️", desc: "Stainless steel bezel & leather straps" },
        { id: "health-bands", label: "Health & SpO2 Bands", query: "Band", icon: "❤️", desc: "Sleep, heart rate & fitness tracking" },
      ],
    },
    {
      id: "electronics",
      label: "Electronics & Tech",
      subtitle: "Phones, Audio & Laptops",
      icon: Headphones,
      accentColor: "indigo",
      subcategories: [
        { id: "all-electronics", label: "All Electronics", query: "Electronics", icon: "⚡", desc: "Complete electronics catalog" },
        { id: "phones", label: "Smartphones & 5G", query: "Phones", icon: "📱", desc: "Snapdragon 8 Gen 3 & Flagship 5G" },
        { id: "laptops", label: "Laptops & MacBooks", query: "Laptops", icon: "💻", desc: "Apple M3, Ultrabooks & Workstations" },
        { id: "audio", label: "Audio & ANC Headphones", query: "Audio", icon: "🎧", desc: "Sony XM5, studio monitors & wireless" },
        { id: "gadgets", label: "Keyboards & Gaming Gear", query: "Gadgets", icon: "⌨️", desc: "Mechanical keyboards & wireless mice" },
        { id: "chargers", label: "Fast GaN Chargers", query: "Chargers", icon: "🔋", desc: "65W-100W GaN chargers & cables" },
      ],
    },
    {
      id: "footwear",
      label: "Footwear & Sneakers",
      subtitle: "Running & Streetwear",
      icon: Footprints,
      accentColor: "rose",
      subcategories: [
        { id: "all-footwear", label: "All Footwear", query: "Footwear", icon: "👟", desc: "Complete shoe catalog" },
        { id: "running", label: "Running & Marathon Shoes", query: "Running", icon: "🏃", desc: "CloudFoam & Zoom Air cushioning" },
        { id: "streetwear", label: "Street Sneakers & Dunks", query: "Sneakers", icon: "🛹", desc: "High-top & low-profile street kicks" },
        { id: "loafers", label: "Casual Loafers & Slip-ons", query: "Casual", icon: "👞", desc: "Suede, breathable leather & slip-ons" },
      ],
    },
    {
      id: "accessories",
      label: "Bags & Gear",
      subtitle: "Waterproof & Commuter",
      icon: Briefcase,
      accentColor: "yellow",
      subcategories: [
        { id: "all-bags", label: "All Bags", query: "Accessories", icon: "🎒", desc: "Commuter & travel luggage" },
        { id: "laptop-packs", label: "Waterproof Laptop Packs", query: "Laptop Backpack", icon: "💻", desc: "16-inch padded sleeves & 900D nylon" },
        { id: "commuter-duffels", label: "Travel Duffels & Slings", query: "Duffel", icon: "🧳", desc: "Gym, flight carry-on & crossbody slings" },
      ],
    },
  ];

  const handleMouseEnter = (deptId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setHoveredDeptId(deptId);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredDeptId(null);
    }, 180);
  };

  const handleDepartmentClick = (dept: DepartmentItem) => {
    setActiveDeptId(dept.id);
    setSelectedSubcategory(null);
    if (dept.id === "all" || !dept.subcategories || dept.subcategories.length === 0) {
      onSelectDepartmentOrSubcategory("all");
    } else {
      onSelectDepartmentOrSubcategory(dept.subcategories[0].query);
    }
  };

  const handleSubcategoryClick = (sub: SubCategoryItem) => {
    setSelectedSubcategory(sub.id);
    setHoveredDeptId(null);
    onSelectDepartmentOrSubcategory(sub.query);
  };

  return (
    <div className="relative z-30">
      {/* 6 High-Contrast Glossy Department Cards with Hover Megamenus */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 relative">
        {departments.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeDeptId === cat.id;
          const isHovered = hoveredDeptId === cat.id;
          const hasSubcategories = cat.subcategories && cat.subcategories.length > 0;

          return (
            <div
              key={cat.id}
              className="relative"
              onMouseEnter={() => handleMouseEnter(cat.id)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Glossy Department Card Button */}
              <button
                type="button"
                onClick={() => handleDepartmentClick(cat)}
                aria-label={`Explore department: ${cat.label}`}
                className={`w-full p-4 sm:p-4.5 rounded-2xl border transition-all duration-300 text-left flex flex-col justify-between gap-3 cursor-pointer select-none relative overflow-hidden backdrop-blur-md ${
                  isActive || isHovered
                    ? isDark
                      ? "border-amber-400/80 bg-gradient-to-b from-[#251f15] via-[#1a160f] to-[#12100b] text-amber-200 shadow-[0_12px_30px_rgba(245,197,66,0.2),inset_0_1px_1px_rgba(245,197,66,0.35)] -translate-y-1"
                      : "border-amber-500 bg-gradient-to-b from-amber-50/90 via-white to-amber-50/50 text-neutral-950 shadow-[0_10px_25px_rgba(217,168,62,0.18),inset_0_1px_2px_rgba(255,255,255,0.95)] -translate-y-1"
                    : isDark
                    ? "border-neutral-800/80 bg-gradient-to-b from-[#181612]/90 via-[#12110e]/90 to-[#0e0d0a]/90 text-neutral-100 hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]"
                    : "border-neutral-200/90 bg-gradient-to-b from-white via-[#FCFBF8] to-[#F8F6F0] text-neutral-950 hover:border-neutral-900 hover:-translate-y-1 hover:shadow-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]"
                }`}
              >
                {/* Glossy Top Sheen Line */}
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 dark:via-amber-400/30 to-transparent" />

                <div className="flex items-center justify-between relative z-10">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isActive || isHovered ? "scale-105" : ""
                    } ${
                      isDark
                        ? "bg-amber-400/15 text-amber-400 border border-amber-400/25 shadow-inner"
                        : "bg-neutral-900 text-amber-400 shadow-sm"
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[2.2]" />
                  </div>

                  {hasSubcategories && (
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-0.5 transition-colors ${
                        isHovered ? "text-amber-500 dark:text-amber-400" : "opacity-50"
                      }`}
                    >
                      <span>Explore</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform duration-200 ${
                          isHovered ? "rotate-180 text-amber-500" : ""
                        }`}
                      />
                    </span>
                  )}
                </div>

                <div className="relative z-10">
                  <div className="font-black text-xs sm:text-sm tracking-tight leading-snug line-clamp-1 text-neutral-950 dark:text-white">
                    {cat.label}
                  </div>
                  <div className="text-[11px] opacity-60 mt-0.5 font-medium line-clamp-1">
                    {cat.subtitle}
                  </div>
                </div>
              </button>

              {/* Hover Scroll-Down Dropdown Megamenu */}
              {isHovered && hasSubcategories && (
                <div
                  onMouseEnter={() => handleMouseEnter(cat.id)}
                  onMouseLeave={handleMouseLeave}
                  className={`absolute left-0 right-0 sm:left-auto sm:w-80 top-full mt-2 rounded-2xl border shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 backdrop-blur-xl ${
                    isDark
                      ? "bg-[#14120e]/98 border-amber-500/35 text-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
                      : "bg-white/98 border-neutral-200 text-neutral-900 shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
                  }`}
                >
                  {/* Dropdown Header */}
                  <div className="px-3 py-2 border-b border-current/10 flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>{cat.label}</span>
                    </span>
                    <span className="text-[10px] opacity-60 font-mono">
                      {cat.subcategories?.length} categories
                    </span>
                  </div>

                  {/* Scrollable Subcategories List */}
                  <div className="max-h-64 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {cat.subcategories?.map((sub) => {
                      const isSubSelected = selectedSubcategory === sub.id;

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => handleSubcategoryClick(sub)}
                          className={`w-full p-2.5 rounded-xl transition text-left flex items-start gap-2.5 cursor-pointer group ${
                            isSubSelected
                              ? "bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30"
                              : isDark
                              ? "hover:bg-neutral-800/80 text-neutral-200 hover:text-amber-300"
                              : "hover:bg-neutral-100 text-neutral-800 hover:text-neutral-950"
                          }`}
                        >
                          <span className="text-base shrink-0 mt-0.5">{sub.icon || "•"}</span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold leading-tight group-hover:translate-x-0.5 transition-transform flex items-center justify-between">
                              <span className="truncate">{sub.label}</span>
                              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-amber-500 shrink-0 ml-1 transition-opacity" />
                            </div>
                            {sub.desc && (
                              <div className="text-[10px] opacity-60 mt-0.5 truncate font-normal">
                                {sub.desc}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
