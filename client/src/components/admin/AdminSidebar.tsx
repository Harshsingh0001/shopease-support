import React, { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Inbox,
  MessageCircle,
  Users,
  Bot,
  Truck,
  RotateCcw,
  Package,
  BookOpen,
  BarChart3,
  PhoneCall,
  Settings,
  Sun,
  Moon,
  X,
  Pin,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles, getInitials } from "../../utils/themeStyles";

export type AdminTab =
  | "dashboard"
  | "inbox"
  | "tickets"
  | "customers"
  | "ai_conversations"
  | "orders"
  | "returns"
  | "products"
  | "knowledge"
  | "analytics"
  | "calls"
  | "settings";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  ticketCount: number;
  orderCount: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  ticketCount,
  orderCount,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const t = getThemeStyles(theme);

  // Profile Popover State
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  // Pin State (persisted in localStorage, default: true)
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("shopease_admin_sidebar_pinned");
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
        localStorage.setItem("shopease_admin_sidebar_pinned", String(next));
      } catch (err) {
        console.error("Failed to save sidebar pin state", err);
      }
      return next;
    });
  };

  const isExpanded = isPinned || isHovered || isProfileMenuOpen;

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
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold shrink-0 ${t.sidebarBrand}`}
                  >
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="font-extrabold text-sm tracking-tight truncate">
                      ShopEase CRM
                    </div>
                    <div className={`text-[10px] font-medium truncate ${t.isDark ? "opacity-75" : "text-[#52525B]"}`}>
                      Omnichannel Support Ops
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Pin Toggle Button on Desktop */}
                  {!isMobile && (
                    <button
                      type="button"
                      onClick={togglePin}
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
                      className="p-1 rounded-lg opacity-70 hover:opacity-100"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold shrink-0 ${t.sidebarBrand}`}
                  title="ShopEase CRM"
                >
                  <Bot className="w-5 h-5" />
                </div>
                <button
                  type="button"
                  onClick={togglePin}
                  title="Pin sidebar open"
                  className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-current/10 border"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Navigation Sections */}
          <nav className={`space-y-4 py-2 ${showFull ? "px-3" : "px-2"}`}>
            {/* 1. SECTION: MAIN OVERVIEW */}
            <div className="space-y-1">
              {showFull ? (
                <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                  Main Overview
                </div>
              ) : (
                <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveTab("dashboard");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Dashboard"
                aria-label="Dashboard"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "dashboard"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "dashboard"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">Dashboard</span>}
              </button>
            </div>

            {/* 2. SECTION: CUSTOMER SUPPORT */}
            <div className="space-y-1">
              {showFull ? (
                <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                  Customer Support
                </div>
              ) : (
                <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
              )}

              {/* Inbox */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("inbox");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Inbox (3-Column Live Chat)"
                aria-label="Inbox (3-Column Live Chat)"
                className={`flex items-center rounded-xl text-xs font-semibold transition relative ${
                  showFull
                    ? `w-full justify-between px-3 py-2 ${
                        activeTab === "inbox"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "inbox"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Inbox className="w-4 h-4 shrink-0" />
                  {showFull && <span className="truncate">Inbox (3-Column)</span>}
                </div>
                {showFull ? (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-emerald-500 text-white">
                    Live
                  </span>
                ) : (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>

              {/* Ticket Queue */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("tickets");
                  if (onCloseMobile) onCloseMobile();
                }}
                title={`Ticket Queue (${ticketCount} open)`}
                aria-label={`Ticket Queue (${ticketCount} open)`}
                className={`flex items-center rounded-xl text-xs font-semibold transition relative ${
                  showFull
                    ? `w-full justify-between px-3 py-2 ${
                        activeTab === "tickets"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "tickets"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  {showFull && <span className="truncate">Ticket Queue</span>}
                </div>
                {ticketCount > 0 &&
                  (showFull ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-amber-500 text-white">
                      {ticketCount}
                    </span>
                  ) : (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
                  ))}
              </button>

              {/* Customer 360 */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("customers");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Customer 360"
                aria-label="Customer 360"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "customers"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "customers"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">Customer 360</span>}
              </button>

              {/* AI Supervision */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("ai_conversations");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="AI Supervision"
                aria-label="AI Supervision"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "ai_conversations"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "ai_conversations"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <Bot className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">AI Supervision</span>}
              </button>
            </div>

            {/* 3. SECTION: ECOMMERCE MANAGEMENT */}
            <div className="space-y-1">
              {showFull ? (
                <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                  Ecommerce Management
                </div>
              ) : (
                <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
              )}

              {/* Orders Registry */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("orders");
                  if (onCloseMobile) onCloseMobile();
                }}
                title={`Orders Registry (${orderCount} orders)`}
                aria-label={`Orders Registry (${orderCount} orders)`}
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full justify-between px-3 py-2 ${
                        activeTab === "orders"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "orders"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 shrink-0" />
                  {showFull && <span className="truncate">Orders Registry</span>}
                </div>
                {orderCount > 0 &&
                  (showFull ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-current/20">
                      {orderCount}
                    </span>
                  ) : null)}
              </button>

              {/* Returns & Refunds */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("returns");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Returns & Refunds"
                aria-label="Returns & Refunds"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "returns"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "returns"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">Returns & Refunds</span>}
              </button>

              {/* Product Catalogue */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("products");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Product Catalogue"
                aria-label="Product Catalogue"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "products"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "products"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <Package className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">Product Catalogue</span>}
              </button>
            </div>

            {/* 4. SECTION: KNOWLEDGE & ANALYTICS */}
            <div className="space-y-1">
              {showFull ? (
                <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                  Knowledge & Analytics
                </div>
              ) : (
                <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
              )}

              {/* Knowledge Base (RAG) */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("knowledge");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Knowledge Base (RAG Policy Articles)"
                aria-label="Knowledge Base (RAG Policy Articles)"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full justify-between px-3 py-2 ${
                        activeTab === "knowledge"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "knowledge"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  {showFull && <span className="truncate">Knowledge Base (RAG)</span>}
                </div>
                {showFull && (
                  <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${t.badgeHighlight}`}>
                    RAG
                  </span>
                )}
              </button>

              {/* Analytics & Reports (Supervisor & Admin) */}
              {(user?.role === "supervisor" || user?.role === "admin") && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("analytics");
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title="Analytics & Intelligence Reports"
                  aria-label="Analytics & Intelligence Reports"
                  className={`flex items-center rounded-xl text-xs font-semibold transition ${
                    showFull
                      ? `w-full gap-2.5 px-3 py-2 ${
                          activeTab === "analytics"
                            ? t.sidebarTabActive
                            : t.sidebarTabInactive
                        }`
                      : `w-10 h-10 mx-auto justify-center ${
                          activeTab === "analytics"
                            ? t.sidebarTabActive
                            : t.sidebarTabInactive
                        }`
                  }`}
                >
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  {showFull && <span className="truncate">Analytics & Reports</span>}
                </button>
              )}

              {/* Telephony Voice AI */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("calls");
                  if (onCloseMobile) onCloseMobile();
                }}
                title="Telephony Voice AI (Twilio IVR)"
                aria-label="Telephony Voice AI (Twilio IVR)"
                className={`flex items-center rounded-xl text-xs font-semibold transition ${
                  showFull
                    ? `w-full gap-2.5 px-3 py-2 ${
                        activeTab === "calls"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                    : `w-10 h-10 mx-auto justify-center ${
                        activeTab === "calls"
                          ? t.sidebarTabActive
                          : t.sidebarTabInactive
                      }`
                }`}
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                {showFull && <span className="truncate">Telephony Voice AI</span>}
              </button>
            </div>

            {/* 5. SECTION: SYSTEM ADMINISTRATION */}
            {user?.role === "admin" && (
              <div className="space-y-1">
                {showFull ? (
                  <div className={`px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider ${t.isDark ? "text-[#a39c8c]" : "text-[#52525B]"}`}>
                    System Administration
                  </div>
                ) : (
                  <div className="my-1.5 border-t border-current/10 w-8 mx-auto" />
                )}

                {/* System Administration Group */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("settings");
                    if (onCloseMobile) onCloseMobile();
                  }}
                  title="Settings & Role Access"
                  aria-label="Settings & Role Access"
                  className={`flex items-center rounded-xl text-xs font-semibold transition ${
                    showFull
                      ? `w-full gap-2.5 px-3 py-2 ${
                          activeTab === "settings"
                            ? t.sidebarTabActive
                            : t.sidebarTabInactive
                        }`
                      : `w-10 h-10 mx-auto justify-center ${
                          activeTab === "settings"
                            ? t.sidebarTabActive
                            : t.sidebarTabInactive
                        }`
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  {showFull && (
                    <span className="truncate">Settings & Role Access</span>
                  )}
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* User Card, Theme Toggle & Logout */}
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

          {/* User Profile Card with Upward Sign Out Popover */}
          <div ref={profileMenuRef} className="relative">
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
                      t.isDark
                        ? "bg-[#2c2a23] text-amber-300 border border-amber-500/30"
                        : "bg-stone-900 text-amber-400"
                    }`}
                  >
                    {getInitials(user?.name, "ST")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black truncate">{user?.name}</div>
                    <div className="text-[10px] opacity-60 truncate">{user?.email}</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                          user?.role === "admin"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : user?.role === "supervisor"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {user?.role === "admin"
                          ? "Administrator"
                          : user?.role === "supervisor"
                          ? "Supervisor"
                          : "Support Agent"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Desk Assignment Info */}
                <div className="px-2.5 py-1.5 text-[10px] opacity-75 border-b border-current/10 mb-1">
                  <strong>Assigned Queue:</strong>{" "}
                  {user?.role === "admin"
                    ? "Root System Operations & Team RBAC"
                    : user?.role === "supervisor"
                    ? "Escalations, Team Lead & SLAs"
                    : "Order Delivery & Returns Desk"}
                </div>

                {/* Role-Specific Actions */}
                <div className="space-y-0.5">
                  {user?.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("settings");
                        setIsProfileMenuOpen(false);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        t.isDark
                          ? "hover:bg-[#2c2a23] text-[#f5e7bf]"
                          : "hover:bg-amber-100/70 text-stone-800"
                      }`}
                    >
                      <Settings className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="text-left">
                        <div>System Settings & Roles</div>
                        <div className="text-[10px] opacity-50">Enterprise config & staff management</div>
                      </div>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("tickets");
                      setIsProfileMenuOpen(false);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      t.isDark
                        ? "hover:bg-[#2c2a23] text-[#f5e7bf]"
                        : "hover:bg-amber-100/70 text-stone-800"
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 text-blue-500 shrink-0" />
                    <div className="text-left">
                      <div>Active Support Queue</div>
                      <div className="text-[10px] opacity-50">Assigned customer conversations</div>
                    </div>
                  </button>

                  <div className={`my-1 border-t ${t.isDark ? "border-[#353229]" : "border-stone-100"}`} />

                  {/* Prominent Red Sign Out Button */}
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
                title="Click for Profile & Sign Out options"
                className={`p-2 rounded-2xl flex items-center justify-between border cursor-pointer group transition-all duration-150 ${
                  isProfileMenuOpen
                    ? t.isDark
                      ? "bg-amber-500/15 border-amber-500/40 text-[#f5e7bf]"
                      : "bg-[#FEF3C7] border-amber-400 text-[#18181B]"
                    : t.isDark
                    ? "bg-[#1c1b18] hover:bg-[#23221e] border-[#353229]"
                    : "bg-white/95 hover:bg-white border border-[#EADFC7] text-[#18181B] shadow-2xs"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-xs ${
                      t.isDark
                        ? "bg-[#23221e] text-[#f5e7bf] border border-amber-500/30"
                        : "bg-[#18181B] text-[#F5C542]"
                    }`}
                  >
                    {getInitials(user?.name, "ST")}
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-bold truncate group-hover:text-amber-600 transition">
                      {user?.name}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                          user?.role === "admin"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : user?.role === "supervisor"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {user?.role === "admin"
                          ? "Admin"
                          : user?.role === "supervisor"
                          ? "Supervisor"
                          : "Agent"}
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
                      isProfileMenuOpen ? "-rotate-90" : "group-hover:translate-x-0.5"
                    }`}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  title={`${user?.name} (${user?.role}) - Click for Profile & Sign Out`}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs uppercase border transition ${
                    isProfileMenuOpen
                      ? "bg-amber-500 text-stone-950 border-amber-400"
                      : t.isDark
                      ? "bg-[#23221e] text-[#f5e7bf] border-amber-500/40"
                      : "bg-[#18181B] text-[#F5C542] border-[#EADFC7]"
                  }`}
                >
                  {getInitials(user?.name, "ST")}
                </button>
              </div>
            )}
          </div>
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
