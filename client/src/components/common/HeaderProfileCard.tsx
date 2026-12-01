import React, { useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Globe,
  ShieldCheck,
  LogOut,
  ExternalLink,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles, getInitials } from "../../utils/themeStyles";
import { useSmoothModal } from "../../utils/useSmoothModal";

interface HeaderProfileCardProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToProfile?: () => void;
}

export const HeaderProfileCard: React.FC<HeaderProfileCardProps> = ({
  isOpen,
  onClose,
  onNavigateToProfile,
}) => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const cardRef = useRef<HTMLDivElement>(null);

  // Smooth Apple-Style Pop Up Lifecycle (Top-In, Top-Out)
  const { isRendered, triggerClose, modalClass, backdropClass } = useSmoothModal(isOpen, onClose, 440);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, triggerClose]);

  if (!isOpen && !isRendered) return null;

  const initials = getInitials(user?.name, "US");

  const handleFullProfileClick = () => {
    triggerClose();
    if (onNavigateToProfile) {
      onNavigateToProfile();
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-start justify-end p-4 sm:p-6 sm:top-14 pointer-events-none">
      {/* Click-outside backdrop barrier with smooth fade (no background blur) */}
      <div
        onClick={triggerClose}
        className={`fixed inset-0 bg-black/10 pointer-events-auto ${backdropClass}`}
      />

      {/* Pop Up Container: Smooth Top-In & Top-Out */}
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`pointer-events-auto w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border transition-all relative z-10 ${modalClass} ${
          t.isDark
            ? "bg-[#13120f] border-amber-500/30 text-[#f5f4ef] shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
            : "bg-white border-neutral-200 text-[#18181B] shadow-[0_16px_40px_rgba(0,0,0,0.12)]"
        }`}
      >
        {/* Artistic Crextio Header Banner */}
        <div className="relative h-28 w-full overflow-hidden bg-[#18181B]">
          {/* Subtle Ambient Golden Energy Curves (Crextio Aesthetic) */}
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600/90 via-yellow-500/80 to-amber-700/90 mix-blend-screen opacity-85" />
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

          {/* Close X Button */}
          <button
            type="button"
            onClick={triggerClose}
            aria-label="Close Profile Card"
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition z-10 hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Body with solid background */}
        <div className={`px-5 pt-0 pb-5 relative -mt-10 ${t.isDark ? "bg-[#13120f]" : "bg-white"}`}>
          {/* Overlapping Avatar */}
          <div className="flex items-end justify-between mb-3">
            <div className="relative">
              <div
                className={`w-20 h-20 rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl border-4 ${
                  t.isDark
                    ? "bg-[#23221e] text-[#f5e7bf] border-[#11100e]"
                    : "bg-[#18181B] text-[#F5C542] border-white"
                }`}
              >
                {initials}
              </div>
              <span
                title="Active Session"
                className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-400"
              />
            </div>

            <div className="text-right">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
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
          </div>

          {/* User Name & Role Subtitle */}
          <div className="mb-4">
            <h3 className="font-extrabold text-lg tracking-tight leading-tight">
              {user?.name || "Shopper"}
            </h3>
            <p className="text-xs opacity-60 font-medium">
              {user?.role === "customer" ? "Prime Member • Storefront Shopper" : "Omnichannel Support Specialist"}
            </p>
          </div>

          {/* Basic Information Section with Dotted Rows (Crextio Signature Style) */}
          <div className="space-y-2 mb-4 pt-2 border-t border-current/10">
            <div className="text-[11px] font-black uppercase tracking-wider opacity-60 mb-2">
              Basic Information
            </div>

            {/* Dotted Row: Birthday / Account Date */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Birthday</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">26 September 1998</span>
            </div>

            {/* Dotted Row: Phone number */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <Phone className="w-3.5 h-3.5 text-amber-500" />
                <span>Phone number</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 font-mono">+91 98765 43210</span>
            </div>

            {/* Dotted Row: E-Mail */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <Mail className="w-3.5 h-3.5 text-amber-500" />
                <span>E-Mail</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 truncate max-w-[140px]" title={user?.email}>
                {user?.email}
              </span>
            </div>

            {/* Dotted Row: Citizenship / Country */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <Globe className="w-3.5 h-3.5 text-amber-500" />
                <span>Citizenship</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">India (IN)</span>
            </div>

            {/* Dotted Row: City */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>City</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0">Bengaluru, KA</span>
            </div>

            {/* Dotted Row: Address */}
            <div className="flex items-center text-xs justify-between group">
              <span className="flex items-center gap-1.5 opacity-70 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>Address</span>
              </span>
              <span className="flex-1 mx-2 border-b border-dotted border-current/30 shrink" />
              <span className="font-semibold text-right shrink-0 truncate max-w-[140px]">
                HSR Layout, Sector 4
              </span>
            </div>
          </div>

          {/* Quick Stats Pill Strip */}
          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-2xl border mb-4 text-xs font-semibold bg-neutral-500/5">
            <div className="text-center border-r border-current/10 pr-2">
              <div className="text-[10px] opacity-60">Status</div>
              <div className="font-extrabold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Active</span>
              </div>
            </div>
            <div className="text-center pl-2">
              <div className="text-[10px] opacity-60">Language</div>
              <div className="font-extrabold uppercase font-mono mt-0.5">
                {user?.preferredLanguage || "EN"}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            {onNavigateToProfile && (
              <button
                type="button"
                onClick={handleFullProfileClick}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition active:scale-98 ${
                  t.isDark
                    ? "bg-[#23221e] hover:bg-[#2d2b24] text-[#f5e7bf] border-amber-500/30"
                    : "bg-[#18181B] hover:bg-[#27272A] text-white border-[#18181B]"
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Open Full Profile & Settings</span>
                <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className="w-full py-2 px-4 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out of Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
