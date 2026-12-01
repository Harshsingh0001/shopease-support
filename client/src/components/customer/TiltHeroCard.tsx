import React, { useRef, useState } from "react";
import { Star, ShieldCheck } from "lucide-react";
import type { Product } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

export interface TiltHeroCardProps {
  product: Product;
  discountBadge?: string;
  ratingText?: string;
  badgeBottomLeft?: string;
  badgeBottomRight?: string;
  image: string;
  onOpenDetails: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  className?: string;
  accentColor?: string;
}

export const TiltHeroCard: React.FC<TiltHeroCardProps> = ({
  product,
  discountBadge = "50% OFF",
  ratingText = "4.9 ★ 2,300+ reviews",
  badgeBottomLeft = "100% Authentic",
  badgeBottomRight = "#1 In Trending",
  image,
  onOpenDetails,
  className = "",
  accentColor = "amber",
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const cardRef = useRef<HTMLDivElement>(null);

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate smooth tilt angles (-14deg to +14deg)
    const rotX = -((y - centerY) / centerY) * 14;
    const rotY = ((x - centerX) / centerX) * 14;
    setTilt({ x: rotX, y: rotY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ perspective: "1000px" }}
    >
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(product)}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetails(product);
          }
        }}
        aria-label={`View deal for ${product.name}`}
        style={{
          transform: isHovered
            ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.02, 1.02, 1.02)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
          transition: isHovered
            ? "transform 0.08s ease-out"
            : "transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)",
          transformStyle: "preserve-3d",
        }}
        className={`w-full h-full min-h-[300px] sm:min-h-[340px] md:min-h-[380px] rounded-[32px] p-6 sm:p-8 border shadow-xl relative flex items-center justify-center cursor-pointer transition-shadow duration-300 ${
          t.isDark
            ? "bg-gradient-to-br from-[#1C1814] via-[#14120F] to-[#0D0B09] border-amber-500/30 text-white shadow-2xl hover:shadow-amber-500/10 hover:border-amber-500/50"
            : "bg-gradient-to-br from-[#FAF8F5] via-[#FFFFFF] to-[#F5F2EB] border-neutral-200/90 text-neutral-900 shadow-xl hover:shadow-2xl"
        }`}
      >
        {/* Ambient background glow ring */}
        <div
          className="absolute inset-0 rounded-[32px] pointer-events-none opacity-40 transition-opacity duration-500 group-hover:opacity-70"
          style={{
            background:
              accentColor === "amber"
                ? "radial-gradient(circle at 50% 50%, rgba(245, 176, 65, 0.15), transparent 70%)"
                : "radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15), transparent 70%)",
            transform: "translateZ(10px)",
          }}
        />

        {/* 1. FLOATING BADGE TOP-LEFT: Rating & Reviews (translateZ 35px) */}
        <div
          className="absolute top-4 left-4 sm:top-6 sm:left-6 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold backdrop-blur-md border shadow-md flex items-center gap-1.5 transition-transform duration-200 pointer-events-none z-20"
          style={{
            transform: "translateZ(35px)",
            backgroundColor: t.isDark ? "rgba(25, 23, 20, 0.85)" : "rgba(255, 255, 255, 0.9)",
            borderColor: t.isDark ? "rgba(217, 168, 62, 0.25)" : "rgba(0, 0, 0, 0.08)",
            color: t.isDark ? "#FFFFFF" : "#18181B",
          }}
        >
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
          <span>{ratingText}</span>
        </div>

        {/* 2. FLOATING BADGE TOP-RIGHT: Discount % (translateZ 35px) */}
        <div
          className="absolute top-4 right-4 sm:top-6 sm:right-6 px-3.5 py-1.5 rounded-full text-xs font-black tracking-wide uppercase shadow-lg transition-transform duration-200 pointer-events-none z-20"
          style={{
            transform: "translateZ(35px)",
            backgroundColor: "#F59E0B",
            color: "#000000",
          }}
        >
          {discountBadge}
        </div>

        {/* 3. CENTER: Cutout Product Image floating with pure 3D depth & shadow (translateZ 55px) */}
        <div
          className="relative flex flex-col items-center justify-center my-6 z-10"
          style={{ transform: "translateZ(55px)" }}
        >
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="max-h-48 sm:max-h-56 md:max-h-64 max-w-[90%] object-contain drop-shadow-[0_20px_25px_rgba(0,0,0,0.3)] transition-transform duration-300"
          />

          {/* Realistic elliptical ground contact shadow beneath product */}
          <div
            className="w-4/5 h-4 bg-black/20 dark:bg-black/60 blur-md rounded-full -mt-2 pointer-events-none"
            style={{ transform: "translateZ(20px)" }}
          />
        </div>

        {/* 4. FLOATING BADGE BOTTOM-LEFT: Authenticity (translateZ 35px) */}
        <div
          className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold backdrop-blur-md border shadow-md flex items-center gap-1.5 pointer-events-none z-20"
          style={{
            transform: "translateZ(35px)",
            backgroundColor: t.isDark ? "rgba(25, 23, 20, 0.85)" : "rgba(255, 255, 255, 0.9)",
            borderColor: t.isDark ? "rgba(217, 168, 62, 0.25)" : "rgba(0, 0, 0, 0.08)",
            color: t.isDark ? "#FFFFFF" : "#18181B",
          }}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>{badgeBottomLeft}</span>
        </div>

        {/* 5. FLOATING BADGE BOTTOM-RIGHT: Ranking / Category with green pulse (translateZ 35px) */}
        <div
          className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold backdrop-blur-md border shadow-md flex items-center gap-1.5 pointer-events-none z-20"
          style={{
            transform: "translateZ(35px)",
            backgroundColor: t.isDark ? "rgba(25, 23, 20, 0.85)" : "rgba(255, 255, 255, 0.9)",
            borderColor: t.isDark ? "rgba(217, 168, 62, 0.25)" : "rgba(0, 0, 0, 0.08)",
            color: t.isDark ? "#FFFFFF" : "#18181B",
          }}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span>{badgeBottomRight}</span>
        </div>
      </div>
    </div>
  );
};
