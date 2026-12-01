import React from "react";
import type { DepartmentDefinition, ProductVisualKind } from "../../data/mockStorefront";
import { ProductIllustration } from "./ProductIllustration";

export interface CategoryTileProps {
  department: DepartmentDefinition;
  onSelect: (dept: DepartmentDefinition) => void;
}

const TILE_VISUAL_MAP: Record<DepartmentDefinition["id"], ProductVisualKind> = {
  men: "tee-ivory",
  women: "tee-blush",
  footwear: "sneakers",
  wearables: "watch",
  accessories: "sunglasses",
  electronics: "headphones",
  home: "wallet",
  deals: "deals-badge",
};

export const CategoryTile: React.FC<CategoryTileProps> = ({
  department,
  onSelect,
}) => {
  const visualKind = TILE_VISUAL_MAP[department.id] || department.featured.visual;

  return (
    <button
      type="button"
      onClick={() => onSelect(department)}
      aria-label={`Shop ${department.label}: ${department.subline}`}
      className="group w-[166px] xl:w-full h-[206px] shrink-0 snap-start rounded-[22px] bg-white border border-[rgba(23,24,26,0.08)] p-3.5 2xl:p-4 flex flex-col items-center justify-between text-center cursor-pointer storefront-card-hover storefront-focus-ring"
    >
      <div
        style={{ backgroundColor: department.tileTint }}
        className="w-[104px] h-[104px] 2xl:w-[112px] 2xl:h-[112px] rounded-full flex items-center justify-center p-4 overflow-hidden"
      >
        <div className="w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]">
          <ProductIllustration kind={visualKind} withShadow={false} className="w-full h-full" />
        </div>
      </div>

      <div className="w-full">
        <div className="text-[15.5px] font-semibold text-[#17181A] leading-snug truncate">
          {department.shortLabel}
        </div>
        <div className="text-[11.5px] text-[#6B6860] leading-snug mt-0.5 truncate">
          {department.subline}
        </div>
      </div>
    </button>
  );
};
