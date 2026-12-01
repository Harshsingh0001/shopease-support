import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  ShieldCheck,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToFullProfile?: () => void;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToFullProfile,
}) => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const [isClosing, setIsClosing] = useState(false);
  const isClosingRef = useRef(false);

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      isClosingRef.current = false;
      onClose();
    }, 320);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      isClosingRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, triggerClose]);

  if (!isOpen) return null;

  const initials = (user?.name || "User")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={triggerClose}
        className={`fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ${
          isClosing ? "opacity-0" : "animate-in fade-in"
        }`}
      />

      {/* Slide-Over Drawer Container with Smooth Exit */}
      <div
        className={`relative z-10 w-full max-w-md h-full flex flex-col shadow-2xl overflow-y-auto transition-all duration-300 ease-out ${
          isClosing
            ? "translate-x-full opacity-0"
            : "animate-in slide-in-from-right duration-300"
        } ${
          t.isDark
            ? "bg-[#11100e]/98 text-[#f5f4ef] border-l border-amber-500/20 backdrop-blur-2xl"
            : "bg-white/98 text-[#18181B] border-l border-neutral-200 backdrop-blur-xl"
        }`}
      >
        {/* Artistic Crextio Banner */}
        <div className="relative h-36 w-full shrink-0 overflow-hidden bg-[#18181B]">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600/90 via-yellow-500/80 to-amber-700/90 mix-blend-screen opacity-90" />
          <svg
            className="absolute inset-0 w-full h-full opacity-40 mix-blend-overlay"
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
          >
            <path
              d="M-50,80 C100,10 250,110 450,20 L450,120 L-50,120 Z"
              fill="rgba(255,255,255,0.25)"
            />
            <path
              d="M-20,40 C120,100 280,0 420,90"
              fill="none"
              stroke="rgba(254, 240, 138, 0.6)"
              strokeWidth="3"
            />
          </svg>

          {/* Close Button */}
          <button
            type="button"
            onClick={triggerClose}
            aria-label="Close Profile Drawer"
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white/90 hover:text-white hover:bg-black/60 transition hover:scale-105 active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="px-6 pt-0 pb-8 relative -mt-12 flex-1">
          {/* Overlapping Avatar */}
          <div className="flex items-end justify-between mb-4">
            <div className="relative">
              <div
                className={`w-24 h-24 rounded-3xl flex items-center justify-center font-black text-3xl shadow-2xl border-4 ${
                  t.isDark
                    ? "bg-[#23221e] text-[#f5e7bf] border-[#11100e]"
                    : "bg-[#18181B] text-[#F5C542] border-white"
                }`}
              >
                {initials}
              </div>
              <span
                title="Active Session"
                className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-400"
              />
            </div>

            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${
                user?.role === "customer"
                  ? t.isDark
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                  : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              }`}
            >
              {user?.role === "customer" ? "Verified Customer" : `${user?.role} Staff`}
            </span>
          </div>

          {/* Name & Role */}
          <div className="mb-6">
            <h2 className="font-extrabold text-2xl tracking-tight leading-tight">
              {user?.name || "Customer"}
            </h2>
            <p className="text-xs opacity-60 font-medium mt-0.5">
              {user?.role === "customer"
                ? "Prime Member • Storefront Shopper"
                : "Omnichannel Support Specialist"}
            </p>
          </div>

          {/* Crextio Basic Information Section with Dotted Leaders */}
          <div className={`p-4 rounded-2xl border mb-6 space-y-3 ${t.cardMuted} ${t.divider}`}>
            <div className="text-xs font-black uppercase tracking-wider opacity-70 mb-1 flex items-center justify-between">
              <span>Basic Information</span>
              <span className="text-[10px] text-amber-600 font-bold uppercase font-mono">
                Verified KYC
              </span>
            </div>

            {/* Dotted Row: Birthday */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Birthday</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">26 September 1998</span>
            </div>

            {/* Dotted Row: Phone number */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <Phone className="w-3.5 h-3.5 text-amber-500" />
                <span>Phone number</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 font-mono">+91 98765 43210</span>
            </div>

            {/* Dotted Row: E-Mail */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <Mail className="w-3.5 h-3.5 text-amber-500" />
                <span>E-Mail</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 truncate max-w-[170px]" title={user?.email}>
                {user?.email}
              </span>
            </div>

            {/* Dotted Row: Citizenship */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <Globe className="w-3.5 h-3.5 text-amber-500" />
                <span>Citizenship</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">India (IN)</span>
            </div>

            {/* Dotted Row: City */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>City</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">Bengaluru, KA</span>
            </div>

            {/* Dotted Row: Address */}
            <div className="flex items-center text-xs justify-between">
              <span className="flex items-center gap-2 opacity-70 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>Address</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 truncate max-w-[170px]">
                42, Palm Grove, HSR
              </span>
            </div>
          </div>

          {/* Account Security & Telemetry Card */}
          <div className={`p-4 rounded-2xl border mb-6 space-y-3 ${t.cardMuted} ${t.divider}`}>
            <div className="text-xs font-black uppercase tracking-wider opacity-70 mb-1">
              Account Security & Logistics
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl border bg-white/5 space-y-1">
                <span className="opacity-60 text-[10px]">Security Tier</span>
                <div className="font-bold text-emerald-600 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>2FA Enabled</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl border bg-white/5 space-y-1">
                <span className="opacity-60 text-[10px]">Language Preference</span>
                <div className="font-bold uppercase font-mono">
                  {user?.preferredLanguage || "EN"}
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Actions */}
          <div className="space-y-2.5 pt-2">
            {onNavigateToFullProfile && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToFullProfile();
                }}
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition active:scale-98 ${
                  t.isDark
                    ? "bg-[#23221e] hover:bg-[#2d2b24] text-[#f5e7bf] border border-amber-500/30"
                    : "bg-[#18181B] hover:bg-[#27272A] text-white"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Open Full Profile & Address Manager</span>
                <ExternalLink className="w-3.5 h-3.5 ml-auto opacity-70" />
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out of Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
