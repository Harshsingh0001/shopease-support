import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingCart,
  Search,
  Sun,
  Moon,
  Sparkles,
  ChevronDown,
  Bell,
  PhoneCall,
  LogIn,
  Package,
  MapPin,
  RotateCcw,
  HelpCircle,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  Truck,
  Check,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useNotifications, type NotificationItem } from "../../context/NotificationContext";
import { NotificationDropdown } from "../common/NotificationDropdown";
import { HeaderProfileCard } from "../common/HeaderProfileCard";
import { ShopEaseLogo } from "../common/ShopEaseLogo";
import { getThemeStyles, getInitials } from "../../utils/themeStyles";

export type CustomerViewType =
  | "home"
  | "products"
  | "dashboard"
  | "orders"
  | "track"
  | "assistant"
  | "support"
  | "returns"
  | "knowledge"
  | "profile"
  | "cart"
  | "design-system";

interface CustomerNavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  activeView: CustomerViewType;
  setActiveView: (view: CustomerViewType) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  categories?: string[];
  onOpenAiChat: () => void;
  onOpenVoiceCall?: () => void;
  onOpenMobileSidebar?: () => void;
  onOpenTicketChat?: (ticketIdOrNumber: string) => void;
}

export const CustomerNavbar: React.FC<CustomerNavbarProps> = ({
  cartCount,
  onOpenCart,
  activeView,
  setActiveView,
  searchQuery,
  setSearchQuery,
  selectedCategory = "all",
  onSelectCategory,
  categories = [],
  onOpenAiChat,
  onOpenVoiceCall,
  onOpenTicketChat,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const t = getThemeStyles(theme);

  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isProfileCardOpen, setIsProfileCardOpen] = useState(false);
  const [isCartBouncing, setIsCartBouncing] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  // Cart bounce animation trigger
  useEffect(() => {
    const handleCartBounce = () => {
      setIsCartBouncing(true);
      const timer = setTimeout(() => setIsCartBouncing(false), 600);
      return () => clearTimeout(timer);
    };

    window.addEventListener("shopease:cart_badge_bounce", handleCartBounce);
    return () => {
      window.removeEventListener("shopease:cart_badge_bounce", handleCartBounce);
    };
  }, []);

  // Keyboard shortcut: Press "/" to focus search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current) {
        const target = e.target as HTMLElement;
        if (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA") {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside listener for Flipkart-style Account Dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };
    if (isAccountMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAccountMenuOpen]);

  const handleNotificationAction = (item: NotificationItem) => {
    setIsNotificationsOpen(false);
    if (!item.linkAction) return;

    if (item.linkAction.ticketId && onOpenTicketChat) {
      onOpenTicketChat(item.linkAction.ticketId);
    } else if (item.linkAction.view) {
      setActiveView(item.linkAction.view as CustomerViewType);
    }
  };

  const navigateTo = (view: CustomerViewType) => {
    setActiveView(view);
    setIsAccountMenuOpen(false);
    const isTest =
      window.location.pathname.startsWith("/test") ||
      window.location.pathname.toLowerCase().includes("/test");
    const target = !user
      ? (isTest ? "/ShopEase/test" : "/ShopEase")
      : (isTest ? "/ShopEase/test/customer" : "/ShopEase/customer");
    if (view === "home" && window.location.pathname !== target) {
      window.history.pushState({}, document.title, target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b overflow-visible transition-colors ${
        t.isDark
          ? "bg-[#0c0b08]/95 border-amber-500/20 text-[#f5f4ef]"
          : "bg-white/95 border-[#E5E1D8] text-[#18181B] shadow-xs"
      }`}
    >
      {/* Primary Top Bar (Full Width, Flipkart + PDF styled) */}
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-6">
        {/* Left: Brand Logo & Delivery Pincode */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo("home")}
            aria-label="ShopEase Home"
            className="flex items-center gap-2 cursor-pointer select-none shrink-0 text-left focus:outline-none hover:opacity-95 transition"
          >
            <ShopEaseLogo size="md" subtitle="Customer Storefront" />
          </button>

          {/* Delivery Location Pill (Flipkart-style) */}
          <div
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs border cursor-default select-none transition ${
              t.isDark
                ? "bg-[#181611]/80 border-amber-500/20 text-neutral-300"
                : "bg-neutral-50 border-neutral-200/90 text-neutral-700"
            }`}
            title="Standard express delivery to Bengaluru 560102"
          >
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <div className="text-[11px] leading-tight">
              <span className="opacity-60 block text-[9px] uppercase font-bold tracking-wider">Deliver to</span>
              <span className="font-bold">560102 Bengaluru</span>
            </div>
          </div>
        </div>

        {/* Center: Wide Flipkart-Style Search Bar */}
        <div className="flex-1 max-w-xl xl:max-w-2xl min-w-0 mx-1 sm:mx-2 hidden md:block">
          <div
            className={`flex items-center rounded-2xl border transition-all duration-200 overflow-hidden focus-within:ring-2 ${
              t.isDark
                ? "bg-[#151410] border-amber-500/30 focus-within:ring-amber-500/50 focus-within:border-amber-400"
                : "bg-neutral-50/90 border-[#E5E1D8] focus-within:bg-white focus-within:ring-amber-500/30 focus-within:border-amber-500 shadow-2xs"
            }`}
          >
            {/* Department Dropdown */}
            {categories.length > 0 && onSelectCategory && (
              <select
                aria-label="Filter products by department"
                value={selectedCategory}
                onChange={(e) => {
                  onSelectCategory(e.target.value);
                  if (activeView !== "products") {
                    setActiveView("products");
                  }
                }}
                className={`py-2 px-3 text-xs font-bold border-r focus:outline-none capitalize shrink-0 max-w-[140px] truncate ${
                  t.isDark
                    ? "bg-[#181611] text-amber-300 border-amber-500/20"
                    : "bg-neutral-100/80 text-stone-800 border-neutral-200"
                }`}
              >
                <option value="all">All Items</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}

            <div className="relative flex-1 min-w-0 flex items-center">
              <Search className="w-4 h-4 absolute left-3 opacity-50 shrink-0 pointer-events-none text-neutral-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                aria-label="Search store products"
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeView !== "products") {
                    setActiveView("products");
                  }
                }}
                placeholder="Search for Products, Brands and More..."
                className={`w-full pl-9 pr-10 py-2.5 text-xs focus:outline-none font-medium bg-transparent ${
                  t.isDark ? "text-neutral-100 placeholder-neutral-500" : "text-neutral-900 placeholder-neutral-400"
                }`}
              />
              <span className="absolute right-3 px-1.5 py-0.5 rounded text-[10px] font-mono border opacity-50 pointer-events-none">
                /
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Links, AI Help, Cart, Account Dropdown & Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className="md:hidden p-2 rounded-xl border opacity-80 hover:opacity-100"
            title="Search Products"
            aria-label="Search Products"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Quick Nav: Help (matching PDF 'Help' button) */}
          <button
            type="button"
            onClick={() => navigateTo("knowledge")}
            className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
              activeView === "knowledge" ? t.badgeHighlight : "opacity-80 hover:opacity-100 hover:bg-current/5 border-transparent"
            }`}
            title="24x7 Help Center, Return Policy & FAQs"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
            <span>Help</span>
          </button>

          {/* Quick Nav: My Orders (matching Flipkart quick link) */}
          <button
            type="button"
            onClick={() => navigateTo("orders")}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
              activeView === "orders" ? t.badgeHighlight : "opacity-80 hover:opacity-100 hover:bg-current/5 border-transparent"
            }`}
            title="View My Orders & Delivery Tracking"
          >
            <Package className="w-3.5 h-3.5 text-amber-500" />
            <span>Orders</span>
          </button>

          {/* Direct 1-Click Voice Call Button */}
          {onOpenVoiceCall && (
            <button
              type="button"
              onClick={onOpenVoiceCall}
              aria-label="Call Biraa AI Voice Support"
              title="Call Support (Biraa AI Voice Hotline)"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition border shadow-xs hover:scale-105 active:scale-95 shrink-0 ${
                t.isDark
                  ? "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40"
                  : "bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-800 border-emerald-600/30"
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span className="hidden xl:inline">Call Support</span>
              <span className="hidden sm:inline xl:hidden">Call</span>
            </button>
          )}

          {/* Quick AI Assistant Launcher */}
          <button
            type="button"
            onClick={onOpenAiChat}
            aria-label="Ask Biraa AI Assistant"
            title="Ask Biraa AI Assistant"
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition border shrink-0 ${
              activeView === "assistant"
                ? t.isDark
                  ? "bg-amber-500 text-stone-950 font-black border-amber-400 shadow-[0_0_15px_rgba(217,168,62,0.4)]"
                  : "bg-[#18181B] text-white border-[#18181B] shadow-xs"
                : t.isDark
                ? "bg-[#25221b] hover:bg-[#322c21] text-[#f5e7bf] border-amber-500/30"
                : "bg-neutral-100 hover:bg-neutral-200 text-[#18181B] border-neutral-300/80"
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${activeView === "assistant" ? "text-amber-400" : "text-amber-500"}`} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Cart Launcher (matching PDF top-right Cart with count badge & dynamic feedback) */}
          <div className="relative">
            <button
              id="navbar-cart-button"
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Cart (${cartCount} items)`}
              title="Open Shopping Cart"
              className={`relative p-2 sm:px-3 sm:py-1.5 rounded-full flex items-center gap-1.5 transition-all duration-300 shrink-0 border cursor-pointer ${
                activeView === "cart"
                  ? t.isDark
                    ? "bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(245,197,66,0.3)]"
                    : "bg-amber-100/90 border-amber-500 text-amber-900 shadow-xs"
                  : isCartBouncing
                  ? "scale-110 ring-2 ring-amber-400 shadow-[0_0_20px_rgba(245,197,66,0.6)]"
                  : ""
              } ${t.secondaryButton}`}
            >
              <ShoppingCart className={`w-4 h-4 ${isCartBouncing ? "text-amber-400 animate-spin" : ""}`} />
              <span className="hidden md:inline text-xs font-bold">Cart</span>
              {cartCount > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] rounded-full text-[10px] font-black flex items-center justify-center px-1 shadow-sm transition-transform duration-300 ${
                    isCartBouncing ? "scale-125 bg-amber-400 text-black animate-pulse" : ""
                  } ${
                    t.isDark ? "bg-[#d9a83e] text-[#17140d]" : "bg-[#F5C542] text-[#18181B]"
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Dynamic "Added to Cart!" Pill Popup */}
            {isCartBouncing && (
              <div className="absolute top-full mt-2 -right-2 px-2.5 py-1 rounded-full bg-emerald-500 text-stone-950 font-black text-[10px] shadow-lg flex items-center gap-1 animate-bounce z-50 whitespace-nowrap">
                <Check className="w-3 h-3 text-stone-950" />
                <span>Added!</span>
              </div>
            )}
          </div>

          {/* Real-time Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              aria-label={`Notifications (${unreadCount} unread)`}
              title="Open Notifications Center"
              className={`relative p-2 rounded-full flex items-center justify-center transition shrink-0 border ${
                isNotificationsOpen ? t.primaryButton : t.secondaryButton
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-[10px] font-black flex items-center justify-center px-1 bg-amber-500 text-stone-950 shadow-md animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <NotificationDropdown
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
              onActionClick={handleNotificationAction}
            />
          </div>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch theme (Current: ${t.isDark ? "Premium Gold" : "Crextio Honey"})`}
            title={`Switch theme (Current: ${t.isDark ? "Premium Gold" : "Crextio Honey"})`}
            className={`p-2 rounded-full border flex items-center justify-center transition shrink-0 ${t.secondaryButton}`}
          >
            {theme === "dark" ? (
              <Moon className="w-4 h-4 text-[#d9a83e]" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>

          {/* Flipkart-Style Account Button & Dropdown */}
          {!user ? (
            <button
              type="button"
              onClick={() => {
                const isTest =
                  window.location.pathname.startsWith("/test") ||
                  window.location.pathname.toLowerCase().includes("/test");
                const target = isTest ? "/ShopEase/test/login" : "/ShopEase/login";
                window.history.pushState({}, document.title, target);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
              className="px-4 py-1.5 rounded-xl font-black text-xs bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 shadow-[0_0_15px_rgba(217,168,62,0.4)] hover:shadow-[0_0_20px_rgba(217,168,62,0.6)] transition-all duration-200 active:scale-95 flex items-center gap-1.5 shrink-0"
              title="Sign in to your account"
            >
              <LogIn className="w-3.5 h-3.5 text-stone-950" />
              <span>Login</span>
            </button>
          ) : (
            <div ref={accountMenuRef} className="relative">
              {/* User Trigger Button (Flipkart style with Avatar + First Name + Chevron) */}
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-label={`Account menu for ${user.name}`}
                title="Account, Orders & Settings"
                className={`px-2 sm:px-2.5 py-1 rounded-full border transition flex items-center gap-1.5 shrink-0 ${
                  isAccountMenuOpen ? "ring-2 ring-amber-400 border-amber-400" : ""
                } ${t.secondaryButton}`}
              >
                <div
                  className={`w-7 h-7 rounded-full font-black text-[11px] flex items-center justify-center shadow-xs transition ${
                    t.isDark
                      ? "bg-[#23221e] text-[#f5e7bf]"
                      : "bg-[#18181B] text-[#F5C542]"
                  }`}
                >
                  {getInitials(user?.name, "HA")}
                </div>
                <span className="hidden sm:inline text-xs font-bold max-w-[80px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                    isAccountMenuOpen ? "rotate-180 opacity-100" : ""
                  }`}
                />
              </button>

              {/* Flipkart-Style Account Dropdown Menu */}
              {isAccountMenuOpen && (
                <div
                  className={`absolute right-0 top-full mt-2 w-72 rounded-2xl border shadow-2xl p-2 z-[90] animate-in fade-in slide-in-from-top-2 duration-150 ${
                    t.isDark
                      ? "bg-[#14130f] border-amber-500/30 text-[#f5f4ef] shadow-[0_20px_50px_rgba(0,0,0,0.9)]"
                      : "bg-white border-[#E5E1D8] text-[#18181B] shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
                  }`}
                >
                  {/* Account Header */}
                  <div
                    className={`p-3 rounded-xl border-b mb-1 flex items-center gap-2.5 ${
                      t.isDark ? "bg-[#1c1a14] border-amber-500/20" : "bg-neutral-50 border-neutral-100"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                        t.isDark ? "bg-[#2c2a23] text-amber-300" : "bg-stone-900 text-amber-400"
                      }`}
                    >
                      {getInitials(user.name, "HA")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black truncate">{user.name}</div>
                      <div className="text-[10px] opacity-60 truncate">{user.email}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>Verified Customer</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Flipkart-Style Action Items */}
                  <div className="space-y-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => navigateTo("profile")}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left ${
                        t.isDark ? "hover:bg-[#25221b] text-[#f5e7bf]" : "hover:bg-neutral-100 text-stone-800"
                      }`}
                    >
                      <UserIcon className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div>My Profile & Settings</div>
                        <div className="text-[10px] opacity-50 font-normal">KYC, addresses & preferences</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("orders")}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left ${
                        t.isDark ? "hover:bg-[#25221b] text-[#f5e7bf]" : "hover:bg-neutral-100 text-stone-800"
                      }`}
                    >
                      <Package className="w-4 h-4 text-amber-500 shrink-0" />
                      <div>
                        <div>My Orders</div>
                        <div className="text-[10px] opacity-50 font-normal">Active & completed purchases</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("track")}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left ${
                        t.isDark ? "hover:bg-[#25221b] text-[#f5e7bf]" : "hover:bg-neutral-100 text-stone-800"
                      }`}
                    >
                      <Truck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <div>Track Shipments</div>
                        <div className="text-[10px] opacity-50 font-normal">Live carrier GPS & delivery ETA</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("returns")}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left ${
                        t.isDark ? "hover:bg-[#25221b] text-[#f5e7bf]" : "hover:bg-neutral-100 text-stone-800"
                      }`}
                    >
                      <RotateCcw className="w-4 h-4 text-orange-500 shrink-0" />
                      <div>
                        <div>Returns & Refunds</div>
                        <div className="text-[10px] opacity-50 font-normal">Doorstep pickup & bank credits</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigateTo("knowledge")}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition text-left ${
                        t.isDark ? "hover:bg-[#25221b] text-[#f5e7bf]" : "hover:bg-neutral-100 text-stone-800"
                      }`}
                    >
                      <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
                      <div>
                        <div>24x7 Customer Care & FAQs</div>
                        <div className="text-[10px] opacity-50 font-normal">Policy RAG & human agent help</div>
                      </div>
                    </button>
                  </div>

                  {/* Sign Out Button */}
                  <div className="mt-2 pt-2 border-t border-current/10">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsAccountMenuOpen(false);
                        await logout();
                        const isTest =
                          window.location.pathname.startsWith("/test") ||
                          window.location.pathname.toLowerCase().includes("/test");
                        const target = isTest ? "/ShopEase/test/login" : "/ShopEase/login";
                        window.history.pushState({}, document.title, target);
                        window.dispatchEvent(new PopStateEvent("popstate"));
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 transition"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Sign Out of Session</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Crextio Profile Card for Full Screen Modal if user clicks 'Open Full Profile' */}
              <HeaderProfileCard
                isOpen={isProfileCardOpen}
                onClose={() => setIsProfileCardOpen(false)}
                onNavigateToProfile={() => navigateTo("profile")}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Dropdown */}
      {showMobileSearch && (
        <div className={`p-3 border-t md:hidden ${t.divider} ${t.cardMuted}`}>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
            <input
              type="text"
              autoFocus
              aria-label="Search products, headphones, smartwatches"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands, gadgets..."
              className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none ${t.input}`}
            />
          </div>
        </div>
      )}
    </header>
  );
};
