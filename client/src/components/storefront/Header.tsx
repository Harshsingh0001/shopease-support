import React, { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { motion, useReducedMotion } from "framer-motion";
import {
  MapPin,
  ChevronDown,
  Search,
  Heart,
  ShoppingBag,
  Menu,
  Tag,
  X,
} from "lucide-react";
import {
  DEPARTMENTS,
  MOCK_PRODUCTS,
  type DepartmentId,
  type MockUser,
  type StorefrontProduct,
} from "../../data/mockStorefront";
import { MegaMenu } from "./MegaMenu";
import { SearchDropdown } from "./SearchDropdown";
import { ProfileMenu } from "./ProfileMenu";

export interface HeaderProps {
  user: MockUser;
  isAuthenticated?: boolean;
  cartCount: number;
  wishlistCount?: number;
  cartBounceTrigger: number;
  activeNav: DepartmentId | "home";
  onSelectNav: (dept: DepartmentId | "home") => void;
  onSelectCategoryQuery: (query: string, deptId?: DepartmentId) => void;
  onSelectProduct: (product: StorefrontProduct) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onNavigateAccount: (
    target: "profile" | "orders" | "track" | "returns" | "assistant" | "login" | "design-system"
  ) => void;
  onSignOut: () => void;
}

const ROW2_NAV_ITEMS: { id: DepartmentId; label: string }[] = [
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "footwear", label: "Footwear" },
  { id: "wearables", label: "Wearables" },
  { id: "accessories", label: "Accessories" },
  { id: "electronics", label: "Electronics" },
  { id: "home", label: "Home and living" },
];

export const Header: React.FC<HeaderProps> = ({
  user,
  isAuthenticated = true,
  cartCount,
  wishlistCount = 0,
  cartBounceTrigger,
  activeNav,
  onSelectNav,
  onSelectCategoryQuery,
  onSelectProduct,
  onOpenCart,
  onOpenWishlist,
  onNavigateAccount,
  onSignOut,
}) => {
  const shouldReduceMotion = useReducedMotion();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchDeptFilter, setSearchDeptFilter] = useState<string>("all");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Denim jacket",
    "Studio ANC",
  ]);
  const searchWrapperRef = useRef<HTMLDivElement>(null);

  // Delivery pincode popover
  const [deliveryPin, setDeliveryPin] = useState(user.deliveryPin);
  const [deliveryCity, setDeliveryCity] = useState(user.deliveryCity);
  const [pinInput, setPinInput] = useState(user.deliveryPin);
  const [pinPopoverOpen, setPinPopoverOpen] = useState(false);

  // MegaMenu state + 120ms hover intent delay
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [megaMenuDept, setMegaMenuDept] = useState<DepartmentId>("men");
  const [hoveredNav, setHoveredNav] = useState<DepartmentId | null>(null);
  const intentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cart badge bounce
  const [badgeBouncing, setBadgeBouncing] = useState(false);
  useEffect(() => {
    if (cartBounceTrigger === 0) return;
    setBadgeBouncing(true);
    const t = setTimeout(() => setBadgeBouncing(false), 500);
    return () => clearTimeout(t);
  }, [cartBounceTrigger]);

  // Outside click closes search dropdown
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const clearMegaTimers = () => {
    if (intentTimerRef.current) clearTimeout(intentTimerRef.current);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  };

  const handleNavHoverStart = (deptId: DepartmentId) => {
    clearMegaTimers();
    setHoveredNav(deptId);
    intentTimerRef.current = setTimeout(() => {
      setMegaMenuDept(deptId);
      setMegaMenuOpen(true);
    }, 120);
  };

  const handleNavHoverEnd = () => {
    clearMegaTimers();
    setHoveredNav(null);
    closeTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 160);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const trimmed = searchQuery.trim().toLowerCase();
    const matches = trimmed
      ? MOCK_PRODUCTS.filter((p) => {
          const matchesDept =
            searchDeptFilter === "all" || p.department === searchDeptFilter;
          const matchesText =
            p.name.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed);
          return matchesDept && matchesText;
        }).slice(0, 4)
      : [];

    if (e.key === "ArrowDown" && matches.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === "ArrowUp" && matches.length > 0) {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === "Escape") {
      setSearchFocused(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (matches.length > 0 && matches[highlightedIndex]) {
        const chosen = matches[highlightedIndex];
        setSearchFocused(false);
        onSelectProduct(chosen);
      } else if (searchQuery.trim()) {
        const term = searchQuery.trim();
        setRecentSearches((prev) =>
          [term, ...prev.filter((item) => item !== term)].slice(0, 5)
        );
        setSearchFocused(false);
        onSelectCategoryQuery(term);
      }
    }
  };

  const underlineTarget = hoveredNav || (activeNav !== "home" ? activeNav : null);

  return (
    <header className="sticky top-0 z-[70] bg-[#F5F1E9]/92 backdrop-blur-[12px] border-b border-[rgba(23,24,26,0.08)]">
      <div className="max-w-[1472px] mx-auto px-6 lg:px-16 relative">
        {/* =================================================================
            ROW 1 (Height 84px on desktop, 72px on mobile)
            ================================================================= */}
        <div className="h-[72px] lg:h-[84px] flex items-center justify-between gap-4">
          {/* Left: Wordmark + Delivery Chip */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => {
                onSelectNav("home");
                setMegaMenuOpen(false);
              }}
              aria-label="ShopEase home"
              className="text-[16px] font-semibold tracking-[0.4em] uppercase text-[#17181A] cursor-pointer storefront-focus-ring rounded py-1"
            >
              SHOP<span className="text-[#8A6A3E]">EASE</span>
            </button>

            {/* Delivery Chip (Desktop) */}
            <Popover.Root open={pinPopoverOpen} onOpenChange={setPinPopoverOpen}>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label={`Delivery location: ${deliveryPin} ${deliveryCity}`}
                  className="hidden md:flex items-center gap-2.5 h-[42px] px-4 rounded-full bg-white border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] transition-colors cursor-pointer storefront-focus-ring text-left"
                >
                  <MapPin className="w-4 h-4 text-[#8A6A3E] shrink-0" strokeWidth={1.5} />
                  <span className="leading-tight">
                    <span className="block text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#6B6860]">
                      Deliver to
                    </span>
                    <span className="block text-[12.5px] font-medium text-[#17181A] tabular-nums">
                      {deliveryPin} {deliveryCity}
                    </span>
                  </span>
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="start"
                  sideOffset={8}
                  className="w-[280px] rounded-[22px] bg-white border border-[rgba(23,24,26,0.14)] storefront-menu-shadow p-4 z-[90] outline-none"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6A3E] mb-2">
                    Delivery Pincode
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = pinInput.trim();
                      if (cleaned.length >= 4) {
                        setDeliveryPin(cleaned);
                        setDeliveryCity(cleaned === "560102" ? "Bengaluru" : "India Express");
                        setPinPopoverOpen(false);
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      maxLength={6}
                      aria-label="Enter delivery pincode"
                      className="flex-1 h-10 px-3 rounded-full border border-[rgba(23,24,26,0.14)] text-[13.5px] tabular-nums text-[#17181A] focus:outline-none focus:border-[#8A6A3E]"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-full bg-[#17181A] text-white text-[13px] font-medium hover:bg-[#8A6A3E] transition-colors cursor-pointer"
                    >
                      Save
                    </button>
                  </form>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </div>

          {/* Center: 680px Pill Search Bar (Desktop) */}
          <div
            ref={searchWrapperRef}
            className="hidden lg:block flex-1 max-w-[680px] relative mx-4"
          >
            <div
              className={`h-[52px] rounded-full bg-white flex items-center pl-4 pr-1.5 transition-all ${
                searchFocused
                  ? "border-[1.6px] border-[#8A6A3E]"
                  : "border border-[rgba(23,24,26,0.08)]"
              }`}
            >
              {/* All categories select */}
              <div className="relative flex items-center shrink-0">
                <select
                  aria-label="Filter search by category"
                  value={searchDeptFilter}
                  onChange={(e) => setSearchDeptFilter(e.target.value)}
                  className="appearance-none bg-transparent pr-6 pl-1 py-1.5 text-[13.5px] font-medium text-[#17181A] focus:outline-none focus-visible:outline-none cursor-pointer"
                >
                  <option value="all">All categories</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-[#6B6860] pointer-events-none absolute right-1"
                  strokeWidth={1.5}
                />
              </div>

              {/* Vertical Divider */}
              <div className="h-5 w-[1px] bg-[rgba(23,24,26,0.12)] mx-3 shrink-0" />

              {/* Search Input */}
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search clothes, shoes, watches, accessories"
                aria-label="Search clothes, shoes, watches, accessories"
                className="flex-1 min-w-0 bg-transparent text-[14.5px] text-[#17181A] placeholder:text-[#6B6860] focus:outline-none focus-visible:outline-none"
              />

              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="p-1.5 text-[#6B6860] hover:text-[#17181A] cursor-pointer mr-1"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}

              {/* 40px round bronze search button */}
              <button
                type="button"
                aria-label="Search"
                onClick={() => {
                  if (searchQuery.trim()) {
                    const term = searchQuery.trim();
                    setRecentSearches((prev) =>
                      [term, ...prev.filter((i) => i !== term)].slice(0, 5)
                    );
                    setSearchFocused(false);
                    onSelectCategoryQuery(term);
                  } else {
                    setSearchFocused(true);
                  }
                }}
                className="w-[40px] h-[40px] rounded-full bg-[#8A6A3E] hover:bg-[#755832] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer storefront-focus-ring"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </button>
            </div>

            <SearchDropdown
              isOpen={searchFocused}
              query={searchQuery}
              selectedDepartmentFilter={searchDeptFilter}
              recentSearches={recentSearches}
              onClearRecent={() => setRecentSearches([])}
              onSelectRecentOrTrending={(term) => {
                setSearchQuery(term);
                setHighlightedIndex(0);
              }}
              onSelectCategoryChip={(q) => {
                setSearchFocused(false);
                onSelectCategoryQuery(q);
              }}
              onSelectProduct={(prod) => {
                setSearchFocused(false);
                onSelectProduct(prod);
              }}
              onSeeAllResults={(q) => {
                setRecentSearches((prev) =>
                  [q, ...prev.filter((i) => i !== q)].slice(0, 5)
                );
                setSearchFocused(false);
                onSelectCategoryQuery(q);
              }}
              onClose={() => setSearchFocused(false)}
              highlightedIndex={highlightedIndex}
              setHighlightedIndex={setHighlightedIndex}
            />
          </div>

          {/* Right: Wishlist, Cart, Account Avatar (Desktop) + Mobile Search & Menu */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              aria-label="Open search"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              className="lg:hidden w-[42px] h-[42px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] flex items-center justify-center text-[#17181A] storefront-focus-ring"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            {/* Wishlist (Desktop) */}
            <button
              type="button"
              aria-label={`Wishlist (${wishlistCount} items)`}
              onClick={onOpenWishlist}
              className="hidden lg:flex relative w-[42px] h-[42px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] items-center justify-center text-[#17181A] transition-colors cursor-pointer storefront-focus-ring"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8A6A3E] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button with Bronze Count Badge */}
            <motion.button
              id="navbar-cart-button"
              type="button"
              aria-label={`Shopping bag (${cartCount} items)`}
              onClick={onOpenCart}
              animate={
                badgeBouncing && !shouldReduceMotion
                  ? { scale: [1, 1.12, 0.96, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.38 }}
              className="relative w-[42px] h-[42px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] flex items-center justify-center text-[#17181A] transition-colors cursor-pointer storefront-focus-ring"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={shouldReduceMotion ? false : { scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8A6A3E] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums"
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>

            {/* Desktop Account Profile Menu */}
            <div className="hidden lg:block">
              <ProfileMenu
                user={user}
                isAuthenticated={isAuthenticated}
                onNavigate={(target) => onNavigateAccount(target)}
                onSignOut={onSignOut}
              />
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Open categories menu"
              onClick={() => {
                setMegaMenuDept("men");
                setMegaMenuOpen(true);
              }}
              className="lg:hidden w-[42px] h-[42px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] flex items-center justify-center text-[#17181A] storefront-focus-ring"
            >
              <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Bar */}
        {mobileSearchOpen && (
          <div className="lg:hidden pb-4">
            <div className="h-[48px] rounded-full bg-white border-[1.6px] border-[#8A6A3E] flex items-center pl-4 pr-1.5">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search clothes, shoes, watches..."
                aria-label="Search products"
                className="flex-1 bg-transparent text-[14px] text-[#17181A] placeholder:text-[#6B6860] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Submit search"
                onClick={() => {
                  if (searchQuery.trim()) {
                    setMobileSearchOpen(false);
                    onSelectCategoryQuery(searchQuery.trim());
                  }
                }}
                className="w-[36px] h-[36px] rounded-full bg-[#8A6A3E] text-white flex items-center justify-center shrink-0"
              >
                <Search className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* =================================================================
            ROW 2 (Height 52px on desktop)
            ================================================================= */}
        <div
          className="hidden lg:flex h-[52px] items-center justify-between gap-6"
          onMouseLeave={handleNavHoverEnd}
        >
          <div className="flex items-center gap-7">
            {/* Dark pill "All categories" button */}
            <button
              type="button"
              aria-expanded={megaMenuOpen}
              onClick={() => {
                clearMegaTimers();
                setMegaMenuOpen((prev) => !prev);
              }}
              className="h-[38px] px-4.5 rounded-full bg-[#17181A] text-white text-[13.5px] font-medium flex items-center gap-2 hover:bg-[#2a2b2e] transition-colors cursor-pointer storefront-focus-ring shrink-0"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
              <span>All categories</span>
            </button>

            {/* Department Links with Sliding 2px Bronze Underline */}
            <nav aria-label="Primary departments" className="flex items-center gap-6">
              {ROW2_NAV_ITEMS.map((item) => {
                const isUnderlined = underlineTarget === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => handleNavHoverStart(item.id)}
                    onClick={() => {
                      clearMegaTimers();
                      setMegaMenuOpen(false);
                      onSelectNav(item.id);
                      onSelectCategoryQuery(item.label, item.id);
                    }}
                    className={`relative py-2 text-[14px] transition-colors cursor-pointer storefront-focus-ring rounded-sm ${
                      isUnderlined
                        ? "text-[#17181A] font-medium"
                        : "text-[#6B6860] hover:text-[#17181A] font-normal"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isUnderlined && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{
                          duration: shouldReduceMotion ? 0 : 0.22,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#8A6A3E] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Far right: Today's deals in bronze with Tag icon */}
          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              onSelectNav("deals");
              onSelectCategoryQuery("deals", "deals");
            }}
            className="flex items-center gap-1.5 text-[14px] font-medium text-[#8A6A3E] hover:text-[#755832] transition-colors cursor-pointer storefront-focus-ring rounded-sm py-1"
          >
            <Tag className="w-4 h-4" strokeWidth={1.5} />
            <span>Today&apos;s deals</span>
          </button>
        </div>

        {/* Mega Menu */}
        <MegaMenu
          isOpen={megaMenuOpen}
          activeDepartmentId={megaMenuDept}
          onChangeDepartment={setMegaMenuDept}
          onSelectCategoryQuery={onSelectCategoryQuery}
          onClose={() => {
            clearMegaTimers();
            setMegaMenuOpen(false);
          }}
          onMouseEnterPanel={clearMegaTimers}
          onMouseLeavePanel={handleNavHoverEnd}
        />
      </div>
    </header>
  );
};
