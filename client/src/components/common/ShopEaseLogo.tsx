import React from "react";
import logoImg from "../../assets/logo.png";
import logoSmImg from "../../assets/logo-sm.png";
import logoIconImg from "../../assets/logo-icon.png";
import { useTheme } from "../../context/ThemeContext";

interface ShopEaseLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  subtitle?: string;
  className?: string;
  iconOnly?: boolean;
}

export const ShopEaseLogo: React.FC<ShopEaseLogoProps> = ({
  size = "md",
  subtitle,
  className = "",
  iconOnly = false,
}) => {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // Height mappings for the full official logo
  const fullHeights = {
    sm: "h-6 sm:h-7",
    md: "h-7 sm:h-8",
    lg: "h-9 sm:h-10",
    xl: "h-11 sm:h-13",
  }[size];

  // Square icon dimensions for collapsed / icon-only modes
  const iconDimensions = {
    sm: "w-7 h-7",
    md: "w-8 h-8 sm:w-9 sm:h-9",
    lg: "w-11 h-11 sm:w-12 sm:h-12",
    xl: "w-14 h-14 sm:w-16 sm:h-16",
  }[size];

  const subSizes = {
    sm: "text-[8px]",
    md: "text-[9px]",
    lg: "text-[10px]",
    xl: "text-xs",
  }[size];

  if (iconOnly) {
    return (
      <div className={`flex items-center justify-center shrink-0 select-none ${className}`}>
        <img
          src={logoIconImg}
          alt="ShopEase"
          className={`${iconDimensions} object-contain rounded-xl shadow-xs transition-transform duration-200 hover:scale-105`}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col select-none ${className}`}>
      <div className="flex items-center">
        {/* Official ShopEase Logo from assets */}
        <div
          className={`flex items-center rounded-xl transition-all duration-200 ${
            isDark ? "bg-white/95 px-2 py-0.5 shadow-sm shadow-amber-950/30" : "px-0.5"
          }`}
        >
          <img
            src={size === "sm" ? logoSmImg : logoImg}
            alt="ShopEase"
            className={`${fullHeights} w-auto object-contain shrink-0`}
          />
        </div>
      </div>
      {subtitle && (
        <span
          className={`font-semibold tracking-wide uppercase opacity-75 mt-0.5 ml-0.5 ${subSizes} ${
            isDark ? "text-amber-300" : "text-stone-600"
          }`}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
};
