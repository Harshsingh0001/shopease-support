import React, { useState, useRef, useEffect } from "react";
import {
  Home,
  Package,
  ShoppingBag,
  RotateCcw,
  LayoutDashboard,
  Sparkles,
  MessageCircle,
  BookOpen,
  User,
  Sun,
  Moon,
  Pin,
  X,
  ChevronRight,
  LogIn,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ShopEaseLogo } from "../common/ShopEaseLogo";
import { getThemeStyles, getInitials } from "../../utils/themeStyles";
import type { CustomerViewType } from "./CustomerNavbar";

interface CustomerSidebarProps {
  activeView: CustomerViewType;
  setActiveView: (view: CustomerViewType) => void;
  cartCount: number;
  orderCount: number;
  onOpenAiChat: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const CustomerSidebar: React.FC<CustomerSidebarProps> = ({
  activeView,
  setActiveView,
  cartCount: _cartCount,
  orderCount,
  onOpenAiChat: _onOpenAiChat,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const t = getThemeStyles(theme);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileMenuOpen]);

  // Pin State (persisted in localStorage, default: true)
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("shopease_customer_sidebar_pinned");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  // Hover expansion state (only active when unpinned)
  const [isHovered, setIsHovered] = useState(false);

  const togglePin = () => {
    setIsPinned((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shopease_customer_sidebar_pinned", String(next));
      } catch (err) {
        console.error("Failed to save customer sidebar pin state", err);
      }
      return next;
    });
  };

  const isExpanded = isPinned || isHovered || isProfileMenuOpen;

  // Merged Clean Navigation Structure
  const navSections = [
    {
      heading: "Shopping",
      items: [
        { id: "home" as CustomerViewType, label: "Home", icon: Home, badge: null },
        { id: "products" as CustomerViewType, label: "Store Catalogue", icon: Package, badge: null },
      ],
    },
    {
      heading: "Orders & Logistics",
      items: [
        {
          id: "orders" as CustomerViewType,
          label: "My Orders",
          icon: ShoppingBag,
          badge: orderCount > 0 ? String(orderCount) : null,
        },
        { id: "returns" as CustomerViewType, label: "Returns & Refunds", icon: RotateCcw, badge: null },
      ],
    },
    {
      heading: "Support & AI",
      items: [
        { id: "dashboard" as CustomerViewType, label: "My Dashboard", icon: LayoutDashboard, badge: null },
        { id: "assistant" as CustomerViewType, label: "AI Assistant", icon: Sparkles, badge: "AI" },
        { id: "support" as CustomerViewType, label: "My Support", icon: MessageCircle, badge: null },
        { id: "knowledge" as CustomerViewType, label: "Policies & FAQs", icon: BookOpen, badge: null },
      ],
    },
    {
      heading: "Account",
      items: [
        { id: "profile" as CustomerViewType, label: "My Profile", icon: User, badge: null },
      ],
    },
  ];

  const renderSidebarContent = (isMobile = false) => {
    const showFull = isMobile || isExpanded;

    return (
      <div
        className={`flex flex-col justify-between shrink-0 h-full select-none transition-all duration-300 ease-in-out ${
          t.sidebar
        } ${showFull ? "w-64" : "w-20 items-center"}`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden w-full scrollbar-none">
          {/* Brand Header */}
          <div
            className={`p-3.5 border-b flex items-center justify-between transition-all ${
              t.sidebarFooter
            } ${showFull ? "px-4" : "px-2 justify-center"}`}
          >
            {showFull ? (
              <>
                <div
                  onClick={() => {
                    setActiveView("home");
                    const isTest =
                      window.location.pathname.startsWith("/test") ||
                      window.location.pathname.toLowerCase().includes("/test");
                    const target = !user
                      ? (isTest ? "/ShopEase/test" : "/ShopEase")
                      : (isTest ? "/ShopEase/test/customer" : "/ShopEase/customer");
                    if (window.location.pathname !== target) {
                      window.history.pushState({}, document.title, target);
                      window.dispatchEvent(new PopStateEvent("popstate"));
                    }
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <ShopEaseLogo size="md" subtitle="Customer Portal" />
                </div>

                <div className="flex items-center gap-1">
                  {/* Pin Toggle Button */}
                  {!isMobile && (
                    <button
                      type="button"
                      onClick={togglePin}
                      aria-label={
                        isPinned
                          ? "Unpin sidebar"
                          : "Pin sidebar open"
                      }
                      title={
                        isPinned
                          ? "Unpin sidebar (auto-collapses on hover out)"
                          : "Pin sidebar permanently open"
                      }
                      className={`p-1.5 rounded-lg border transition ${
                        isPinned
                          ? `${t.primaryButton} shadow-sm`
                          : t.isDark
                          ? "opacity-60 hover:opacity-100 hover:bg-current/10 border-white/10"
                          : "bg-white/80 hover:bg-white text-[#18181B] border-[#EADFC7] shadow-xs"
                      }`}
                    >
                      <Pin className={`w-3.5 h-3.5 ${isPinned ? "rotate-45" : ""}`} />
                    </button>
                  )}

                  {/* Mobile Close Button */}
                  {onCloseMobile && isMobile && (
                    <button
                      type="button"
                      onClick={onCloseMobile}
                      aria-label="Close navigation sidebar"
                      className="p-1 rounded-lg opacity-70 hover:opacity-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveView("home");
                    const isTest =
                      window.location.pathname.startsWith("/test") ||
                      window.location.pathname.toLowerCase().includes("/test");
                    const target = !user
                      ? (isTest ? "/ShopEase/test" : "/ShopEase")
                      : (isTest ? "/ShopEase/test/customer" : "/ShopEase/customer");
                    if (window.location.pathname !== target) {
                      window.history.pushState({}, document.title, target);
                      window.dispatchEvent(new PopStateEvent("popstate"));
                    }
                  }}
                  className="p-1 rounded-xl cursor-pointer hover:opacity-90 transition active:scale-95"
                  aria-label="ShopEase Customer Portal Home"
                  title="ShopEase Customer Portal"
                >
                  <ShopEaseLogo size="sm" iconOnly={true} />
                </button>
                <button
                  type="button"
                  onClick={togglePin}
                  aria-label="Pin sidebar open"
                  title="Pin sidebar open"
                  className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-current/10 border"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Navigation Sections with Merged Clean Headings */}
          <nav className={`space-y-4 py-2 ${showFull ? "px-3" : "px-2"}`}>
            {navSections.map((sec, idx) => (
              <div key={idx} className="space-y-1">
                {showFull ? (
                  <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                    {sec.heading}
                  </div>
                ) : (
                  <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
                )}

                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      title={item.label}
                      aria-label={item.label}
                      className={`flex items-center rounded-xl text-xs font-semibold transition relative ${
                        showFull
                          ? `w-full justify-between px-3 py-2 ${
                              isActive ? t.sidebarTabActive : t.sidebarTabInactive
                            }`
                          : `w-10 h-10 mx-auto justify-center ${
                              isActive ? t.sidebarTabActive : t.sidebarTabInactive
                            }`
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        {showFull && <span className="truncate">{item.label}</span>}
                      </div>

                      {item.badge &&
                        (showFull ? (
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                              isActive
                                ? "bg-white/20 text-white"
                                : t.badgeHighlight
                            }`}
                          >
                            {item.badge}
                          </span>
                        ) : (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500" />
                        ))}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer: Theme Toggle & User Account */}
        <div className={`p-2.5 space-y-2 shrink-0 ${t.sidebarFooter} ${showFull ? "px-3" : "px-2"}`}>
          {/* Theme Mode Toggle Button */}
          {showFull ? (
            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Crextio Honey" : "Premium Gold"}`}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                t.isDark
                  ? "bg-[#23221e] hover:bg-[#2c2a23] border border-[#353229] text-[#f5e7bf]"
                  : "bg-white/90 hover:bg-white border border-[#EADFC7] text-[#18181B] shadow-2xs"
              }`}
            >
              <div className="flex items-center gap-2">
                {theme === "dark" ? (
                  <Moon className="w-3.5 h-3.5 text-[#d9a83e] shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                )}
                <span>Theme Mode</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${t.badgeHighlight}`}>
                {theme === "dark" ? "Gold 🌙" : "Honey ☀️"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch theme to ${theme === "dark" ? "Crextio Honey" : "Premium Gold"}`}
              title={`Switch to ${theme === "dark" ? "Crextio Honey" : "Premium Gold"}`}
              className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition border ${
                t.isDark
                  ? "bg-[#23221e] hover:bg-[#2c2a23] border-[#353229] text-[#f5e7bf]"
                  : "bg-white/90 hover:bg-white border border-[#EADFC7] text-[#18181B] shadow-2xs"
              }`}
            >
              {theme === "dark" ? (
                <Moon className="w-4 h-4 text-[#d9a83e]" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
            </button>
          )}

          {/* User Profile Card with Sign Out & Navigation Popover OR Login Button for Guests */}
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
              title="Sign In / Login"
              className={`w-full py-2.5 px-3 rounded-2xl flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs shadow-md transition-all active:scale-95`}
            >
              <LogIn className="w-4 h-4 text-stone-950" />
              {showFull && <span>Sign In / Login</span>}
            </button>
          ) : (
            <div ref={profileMenuRef} className="relative">
              {/* Upward Popover Menu when isProfileMenuOpen is true */}
              {isProfileMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  className={`absolute bottom-full left-0 mb-2 w-64 rounded-2xl border shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150 backdrop-blur-md ${
                    t.isDark
                      ? "bg-[#1f1e1a]/95 border-[#3d382b] text-[#f5e7bf]"
                      : "bg-white/95 border-amber-200 text-stone-900 shadow-amber-900/10"
                  }`}
                >
                  {/* User Info Header */}
                  <div
                    className={`p-2.5 rounded-xl border-b mb-1.5 flex items-center gap-2.5 ${
                      t.isDark ? "border-[#353229] bg-[#171613]/50" : "border-stone-100 bg-amber-50/50"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                        t.isDark ? "bg-[#2c2a23] text-amber-300 border border-amber-500/30" : "bg-stone-900 text-amber-400"
                      }`}
                    >
                      {getInitials(user?.name, "CU")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black truncate">{user.name}</div>
                      <div className="text-[10px] opacity-60 truncate">{user.email}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          Verified {user.role === "customer" ? "Customer" : user.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Menu Actions */}
                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView("profile");
                        setIsProfileMenuOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        t.isDark
                          ? "hover:bg-[#2c2a23] text-[#f5e7bf]"
                          : "hover:bg-amber-100/70 text-stone-800"
                      }`}
                    >
                      <User className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="text-left">
                        <div>My Profile & Settings</div>
                        <div className="text-[10px] opacity-50">KYC, address & preferences</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveView("orders");
                        setIsProfileMenuOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        t.isDark
                          ? "hover:bg-[#2c2a23] text-[#f5e7bf]"
                          : "hover:bg-amber-100/70 text-stone-800"
                      }`}
                    >
                      <Package className="w-4 h-4 text-blue-500 shrink-0" />
                      <div className="text-left">
                        <div>My Orders & Invoices</div>
                        <div className="text-[10px] opacity-50">View all orders & tracking</div>
                      </div>
                    </button>

                    <div className={`my-1 border-t ${t.isDark ? "border-[#353229]" : "border-stone-100"}`} />

                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        logout();
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10 transition"
                    >
                      <LogOut className="w-4 h-4 text-red-500 shrink-0" />
                      <span>Sign Out of Session</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Profile Card Trigger */}
              {showFull ? (
                <div
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  title="Click for Profile, Settings & Sign Out options"
                  className={`p-2 rounded-2xl flex items-center justify-between border cursor-pointer group transition-all duration-150 ${
                    isProfileMenuOpen || activeView === "profile"
                      ? t.isDark
                        ? "bg-amber-500/15 border-amber-500/40 text-[#f5e7bf]"
                        : "bg-[#FEF3C7] border-amber-400 text-[#18181B]"
                      : t.isDark
                      ? "bg-[#1c1b18] hover:bg-[#23221e] border-[#353229]"
                      : "bg-white/95 hover:bg-white border-[#EADFC7] text-[#18181B] shadow-2xs"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${
                        isProfileMenuOpen || activeView === "profile"
                          ? "bg-amber-500 text-stone-950 font-black"
                          : t.isDark
                          ? "bg-[#23221e] text-[#f5e7bf] border border-amber-500/30"
                          : "bg-[#18181B] text-[#F5C542]"
                      }`}
                    >
                      {getInitials(user?.name, "CU")}
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold truncate group-hover:text-amber-600 transition">
                        {user?.name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                            user?.role === "customer"
                              ? t.isDark
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : "bg-[#FEF3C7] text-[#18181B] font-bold border border-[#FDE68A]"
                              : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {user?.role === "customer" ? "Customer" : user?.role}
                        </span>
                        <span className="text-[10px] opacity-60 uppercase font-mono">
                          {user?.preferredLanguage || "EN"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <ChevronRight
                      className={`w-4 h-4 opacity-40 group-hover:opacity-100 transition ${
                        isProfileMenuOpen ? "-rotate-90 opacity-100" : "group-hover:translate-x-0.5"
                      }`}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                    title={`${user?.name} (${user?.role}) - Click for Profile, Settings & Sign Out`}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs uppercase border transition ${
                      isProfileMenuOpen || activeView === "profile"
                        ? "bg-amber-500 text-stone-950 border-amber-400"
                        : t.isDark
                        ? "bg-[#23221e] text-[#f5e7bf] border-amber-500/40"
                        : "bg-[#18181B] text-[#F5C542] border-[#EADFC7]"
                    }`}
                  >
                    {getInitials(user?.name, "CU")}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible & Pinnable Sidebar Container */}
      <aside
        className={`hidden md:block h-full shrink-0 relative transition-all duration-300 ease-in-out ${
          isPinned ? "w-64" : "w-20"
        }`}
        onMouseEnter={() => {
          if (!isPinned) setIsHovered(true);
        }}
        onMouseLeave={() => {
          if (!isPinned && !isProfileMenuOpen) setIsHovered(false);
        }}
      >
        <div
          className={`h-full transition-all duration-300 ease-in-out ${
            isPinned
              ? "w-64 relative z-20"
              : isHovered || isProfileMenuOpen
              ? "w-64 absolute inset-y-0 left-0 z-50 shadow-2xl border-r"
              : "w-20 relative z-20"
          }`}
        >
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Slide-Over Scrim Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
