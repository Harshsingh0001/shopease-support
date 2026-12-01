import type { ThemeMode } from "../context/ThemeContext";

export interface ThemeStyles {
  isDark: boolean;
  // Shell & Backgrounds
  shell: string;
  pageBg: string;
  card: string;
  cardMuted: string;
  cardHover: string;
  divider: string;

  // Sidebar (Clean White in Modern SaaS Light, Deep Charcoal/Black in Dark)
  sidebar: string;
  sidebarBrand: string;
  sidebarTabActive: string;
  sidebarTabInactive: string;
  sidebarFooter: string;

  // Buttons & Interactive
  primaryButton: string;
  secondaryButton: string;
  input: string;

  // Accents & Badges
  accentText: string;
  highlightText: string;
  badgeHighlight: string;
  badgeSuccess: string;
  badgeWarning: string;
  badgeInfo: string;

  // Floating Chat Widget Specific
  chatBubbleCustomer: string;
  chatBubbleStaff: string;
  chatBubbleAi: string;
}

export const getThemeStyles = (theme: ThemeMode): ThemeStyles => {
  const isDark = theme === "dark";

  return {
    isDark,
    // Shell & Backgrounds: Deep obsidian in Dark (100% UNTOUCHED), Crextio Warm Oyster & Ambient Sun Glow in Light
    shell: isDark
      ? "bg-[#070705] text-[#f5f4ef]"
      : "bg-[#F7F5EE] text-[#18181B] crextio-ambient-bg",
    pageBg: isDark ? "bg-[#070705]" : "bg-[#F7F5EE]",

    // Cards: 1. Light: Smooth milky-white cards, fine zinc border, soft shadow / 2. Dark: Glassy obsidian with gold trim (UNTOUCHED)
    card: isDark
      ? "bg-[#0c0b08]/92 border border-amber-500/25 text-[#f5f4ef] shadow-[0_12px_40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl glossy-specular"
      : "bg-white/95 border border-[#E5E1D8] text-[#18181B] shadow-[0_8px_30px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md glossy-specular",
    cardMuted: isDark
      ? "bg-[#11100c]/85 border border-amber-500/15"
      : "bg-[#FAF8F4] border border-[#E5E1D8]",
    cardHover: isDark
      ? "hover:border-amber-400/50 hover:shadow-[0_0_30px_rgba(217,168,62,0.25)] hover:-translate-y-1 transition-all duration-300 ease-out"
      : "hover:border-[#F5C542] hover:shadow-lg hover:-translate-y-1 transition-all duration-200 ease-out",
    divider: isDark ? "border-amber-500/20" : "border-[#E5E1D8]",

    // Sidebar: 1. Light: Smooth Crextio Honey light yellow tint with high-contrast details / 2. Dark: Pitch Black with gold trim (UNTOUCHED)
    sidebar: isDark
      ? "bg-[#090807] border-r border-amber-500/20 text-[#f5e7bf]"
      : "bg-[#FAF5E6] border-r border-[#EADFC7] text-[#18181B] shadow-[2px_0_16px_rgba(217,168,62,0.06)]",
    sidebarBrand: isDark
      ? "bg-gradient-to-br from-amber-500/25 via-yellow-600/15 to-amber-900/30 text-amber-300 border border-amber-500/40 shadow-[0_0_20px_rgba(217,168,62,0.3)]"
      : "bg-[#18181B] text-white shadow-xs",
    sidebarTabActive: isDark
      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-black shadow-lg shadow-amber-500/25"
      : "bg-[#18181B] text-white font-bold shadow-sm",
    sidebarTabInactive: isDark
      ? "text-[#a39c8c] hover:bg-[#16140e] hover:text-[#f5e7bf] transition-all duration-200"
      : "text-[#27272A] hover:bg-[#F2E8CE] hover:text-[#18181B] transition-all duration-150",
    sidebarFooter: isDark
      ? "border-t border-amber-500/20"
      : "border-t border-[#EADFC7]",

    // Buttons: 1. Light: Sleek Crextio Carbon & Honey capsules / 2. Dark: Glossy Liquid Gold (UNTOUCHED)
    primaryButton: isDark
      ? "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black shadow-[0_0_25px_rgba(217,168,62,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_0_35px_rgba(217,168,62,0.65)] hover:scale-[1.02] active:scale-95 transition-all duration-300 glossy-button-shimmer"
      : "bg-[#18181B] hover:bg-[#27272A] text-white font-semibold shadow-xs hover:shadow-sm active:scale-98 transition-all duration-150 glossy-button-shimmer",
    secondaryButton: isDark
      ? "bg-[#12110e]/90 hover:bg-[#1c1913] text-amber-200 border border-amber-500/30 hover:border-amber-400/60 shadow-[0_4px_16px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_0_20px_rgba(217,168,62,0.25)] hover:scale-[1.02] active:scale-95 transition-all duration-300 smooth-spring"
      : "bg-white/95 hover:bg-[#F4F1EA] text-[#27272A] border border-[#E5E1D8] hover:border-[#D4D0C5] shadow-xs hover:shadow-md active:scale-98 transition-all duration-150 smooth-spring",
    input: isDark
      ? "bg-[#0a0907] border border-amber-500/25 text-[#f5f4ef] placeholder-[#857f72] focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-all duration-200"
      : "bg-[#FAF8F4] border border-[#E5E1D8] text-[#18181B] placeholder-[#A1A1AA] focus:bg-white focus:border-[#F5C542] focus:ring-2 focus:ring-[#F5C542]/20 transition-all duration-150",

    // Accents & Highlights: 1. Light: Deep Amber & Carbon (High contrast, crystal clear, never washed out) / 2. Dark: Premium Gold & Champagne (UNTOUCHED)
    accentText: isDark ? "text-amber-400" : "text-[#92400E]",
    highlightText: isDark ? "text-amber-200" : "text-[#78350F]",
    badgeHighlight: isDark
      ? "bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-[0_0_12px_rgba(217,168,62,0.2)]"
      : "bg-[#FEF3C7] text-[#18181B] font-bold border border-[#FDE68A]",
    badgeSuccess: isDark
      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
      : "bg-emerald-50 text-emerald-800 border border-emerald-200",
    badgeWarning: isDark
      ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
      : "bg-[#FEF3C7] text-[#18181B] font-bold border border-[#FDE68A]",
    badgeInfo: isDark
      ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
      : "bg-[#E0F2FE] text-[#0369A1] font-bold border border-[#BAE6FD]",

    // Floating Chat bubbles:
    chatBubbleCustomer: isDark
      ? "bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-stone-950 font-bold shadow-[0_6px_25px_rgba(217,168,62,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] border border-amber-300/40 rounded-tl-sm transition-all duration-200"
      : "bg-white border border-[#E5E1D8] text-[#18181B] rounded-tl-sm shadow-xs",
    chatBubbleStaff: isDark
      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 font-bold rounded-tr-sm shadow-md"
      : "bg-[#18181B] text-white rounded-tr-sm shadow-xs",
    chatBubbleAi: isDark
      ? "bg-gradient-to-b from-[#11100d] via-[#090807] to-[#040404] border border-amber-500/25 text-neutral-100 shadow-[0_12px_40px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.1)] rounded-tl-sm backdrop-blur-xl transition-all duration-200"
      : "bg-white border border-[#E5E1D8] text-[#18181B] rounded-tl-sm shadow-sm",
  };
};

export const getInitials = (name?: string, fallback = "US"): string => {
  if (!name || !name.trim()) return fallback;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

