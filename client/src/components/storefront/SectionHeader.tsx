import React from "react";
import { ArrowRight } from "lucide-react";

export interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
  rightSlot?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  eyebrow,
  actionLabel,
  onAction,
  rightSlot,
}) => {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6A3E] mb-1">
            {eyebrow}
          </div>
        )}
        <h2 className="text-[26px] sm:text-[32px] font-light tracking-[-0.02em] leading-[1.15] text-[#17181A]">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {rightSlot}
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#8A6A3E] hover:text-[#755832] transition-colors cursor-pointer storefront-focus-ring rounded px-1 py-0.5 group"
          >
            <span>{actionLabel}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </button>
        )}
      </div>
    </div>
  );
};
