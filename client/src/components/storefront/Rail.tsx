import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeader } from "./SectionHeader";

export interface RailProps {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}

export const Rail: React.FC<RailProps> = ({
  title,
  eyebrow,
  actionLabel,
  onAction,
  children,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={title}>
      <SectionHeader
        title={title}
        eyebrow={eyebrow}
        actionLabel={actionLabel}
        onAction={onAction}
        rightSlot={
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              aria-label={`Previous ${title}`}
              onClick={() => scrollByAmount("prev")}
              className="w-[38px] h-[38px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] flex items-center justify-center text-[#17181A] transition-colors cursor-pointer storefront-focus-ring"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              aria-label={`Next ${title}`}
              onClick={() => scrollByAmount("next")}
              className="w-[38px] h-[38px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] flex items-center justify-center text-[#17181A] transition-colors cursor-pointer storefront-focus-ring"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        }
      />

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-1 px-1"
      >
        {children}
      </div>
    </section>
  );
};
