import React, { useEffect } from "react";
import {
  ShoppingBag,
  Sparkles,
  Lock,
  ArrowRight,
  UserPlus,
  LogIn,
  X,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { ShopEaseLogo } from "./ShopEaseLogo";
import { useSmoothModal } from "../../utils/useSmoothModal";

export interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "checkout" | "ai";
  cartCount?: number;
  cartTotal?: number;
  onNavigateToLogin?: (tab?: "login" | "signup") => void;
}

export const AuthPromptModal: React.FC<AuthPromptModalProps> = ({
  isOpen,
  onClose,
  mode,
  cartCount = 0,
  cartTotal = 0,
  onNavigateToLogin,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const { isRendered, triggerClose, modalClass, backdropClass } = useSmoothModal(isOpen, onClose, 440);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, triggerClose]);

  if (!isOpen && !isRendered) return null;

  const handleRedirect = (tab: "login" | "signup" = "login") => {
    triggerClose();
    if (onNavigateToLogin) {
      onNavigateToLogin(tab);
      return;
    }
    const isTest =
      typeof window !== "undefined" &&
      (window.location.pathname.startsWith("/test") ||
        window.location.pathname.toLowerCase().includes("/test"));
    const base = isTest ? "/ShopEase/test/login" : "/ShopEase/login";
    const targetUrl = tab === "signup" ? `${base}?tab=signup` : base;
    if (typeof window !== "undefined") {
      window.history.pushState({}, document.title, targetUrl);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const isCheckout = mode === "checkout";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={triggerClose}
        className={`absolute inset-0 bg-black/80 backdrop-blur-md ${backdropClass}`}
      />

      {/* Modal Dialog with Top-In and Down-Out Transitions */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className={`relative w-full max-w-md rounded-3xl border p-6 sm:p-7 shadow-[0_25px_60px_rgba(0,0,0,0.85)] z-10 glossy-specular overflow-hidden ${modalClass} ${t.card}`}
      >
        {/* Glow accent */}
        <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

        {/* Close button */}
        <button
          type="button"
          onClick={triggerClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-2 rounded-xl opacity-60 hover:opacity-100 hover:bg-current/10 transition hover:scale-105 active:scale-95"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Logo / Brand Header */}
        <div className="flex items-center justify-between mb-5 pr-8">
          <ShopEaseLogo size="sm" />
          <span
            className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
              isCheckout
                ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                : "bg-purple-500/10 text-purple-400 border-purple-500/30"
            }`}
          >
            {isCheckout ? "ORDER GATEWAY" : "MEMBER ACCESS"}
          </span>
        </div>

        {/* Dynamic Icon */}
        <div className="flex items-center gap-4 mb-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border shadow-inner ${
              isCheckout
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-purple-500/15 text-purple-400 border-purple-500/30"
            }`}
          >
            {isCheckout ? (
              <ShoppingBag className="w-7 h-7" />
            ) : (
              <Sparkles className="w-7 h-7 text-amber-400 animate-pulse" />
            )}
          </div>

          <div>
            <h3
              id="auth-modal-title"
              className="text-lg font-black tracking-tight leading-tight"
            >
              {isCheckout
                ? "Sign In to Place Your Order"
                : "Sign In to Access Biraa AI"}
            </h3>
            <p className="text-xs opacity-70 mt-1">
              {isCheckout
                ? "Your shopping cart is safe & saved!"
                : "Autonomous AI intelligence for members"}
            </p>
          </div>
        </div>

        {/* Subtitle / Details */}
        <p className="text-xs leading-relaxed opacity-85 mb-4">
          {isCheckout ? (
            <>
              Guests can freely browse and add items to cart. To confirm your delivery
              address, apply verified coupon discounts, and securely place your order,
              please log in or create an account.
            </>
          ) : (
            <>
              Biraa AI provides 24/7 grounded order tracking, instant return
              orchestration, and voice assistance. Please sign in to verify your customer
              profile.
            </>
          )}
        </p>

        {/* Cart Item Preserved Notice Box (For checkout mode) */}
        {isCheckout && cartCount > 0 && (
          <div
            className={`p-3.5 rounded-2xl border mb-5 flex items-center justify-between text-xs font-semibold ${
              t.isDark
                ? "bg-[#181611] border-amber-500/30 text-[#f5e7bf]"
                : "bg-amber-50/70 border-amber-200 text-amber-950"
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {cartCount} item{cartCount > 1 ? "s" : ""} saved in your cart
              </span>
            </div>
            {cartTotal > 0 && (
              <span className="font-black text-sm">
                ₹{cartTotal.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        )}

        {/* Feature Badges */}
        <div className="space-y-1.5 mb-6 text-[11px] opacity-80">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>
              {isCheckout
                ? "Cart items are preserved automatically upon sign-in"
                : "Personalized order resolution & instant returns"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              {isCheckout
                ? "Encrypted payments & grounded GST invoices"
                : "Voice consultations & intelligent order tracking"}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => handleRedirect("login")}
            className={`w-full py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-xl active:scale-95 transition ${t.primaryButton}`}
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Your Account</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleRedirect("signup")}
            className={`w-full py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border transition active:scale-95 ${t.secondaryButton}`}
          >
            <UserPlus className="w-4 h-4" />
            <span>New customer? Create Free Account</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-center text-xs opacity-60 hover:opacity-100 transition pt-1"
          >
            Continue Browsing Catalog
          </button>
        </div>
      </div>
    </div>
  );
};
