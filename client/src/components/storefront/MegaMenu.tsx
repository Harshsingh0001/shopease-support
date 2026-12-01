import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronRight, ChevronDown, X } from "lucide-react";
import {
  DEPARTMENTS,
  formatINR,
  type DepartmentId,
} from "../../data/mockStorefront";
import { DepartmentIcon } from "./DepartmentIcon";
import { ProductIllustration } from "./ProductIllustration";

export interface MegaMenuProps {
  isOpen: boolean;
  activeDepartmentId: DepartmentId;
  onChangeDepartment: (id: DepartmentId) => void;
  onSelectCategoryQuery: (query: string, deptId?: DepartmentId) => void;
  onClose: () => void;
  onMouseEnterPanel?: () => void;
  onMouseLeavePanel?: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({
  isOpen,
  activeDepartmentId,
  onChangeDepartment,
  onSelectCategoryQuery,
  onClose,
  onMouseEnterPanel,
  onMouseLeavePanel,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [mobileExpandedId, setMobileExpandedId] = React.useState<DepartmentId | null>(
    activeDepartmentId
  );

  const currentDept =
    DEPARTMENTS.find((d) => d.id === activeDepartmentId) || DEPARTMENTS[0];

  // Escape key & focus trapping
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const activeEl = document.activeElement;
        if (panelRef.current?.contains(activeEl)) {
          const idx = DEPARTMENTS.findIndex((d) => d.id === activeDepartmentId);
          if (idx !== -1) {
            e.preventDefault();
            const nextIdx =
              e.key === "ArrowDown"
                ? (idx + 1) % DEPARTMENTS.length
                : (idx - 1 + DEPARTMENTS.length) % DEPARTMENTS.length;
            onChangeDepartment(DEPARTMENTS[nextIdx].id);
            const btn = panelRef.current?.querySelector<HTMLButtonElement>(
              `[data-dept-rail="${DEPARTMENTS[nextIdx].id}"]`
            );
            btn?.focus();
          }
        }
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeDepartmentId, onChangeDepartment, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dimmed Backdrop Overlay (ink at 28% opacity) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 top-[136px] bg-[#17181A]/28 z-[65]"
          />

          {/* Desktop 1472px x 610px Mega Menu Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="All categories menu"
            onMouseEnter={onMouseEnterPanel}
            onMouseLeave={onMouseLeavePanel}
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.99 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="hidden lg:flex absolute left-1/2 -translate-x-1/2 top-full mt-[8px] w-[min(1472px,calc(100vw-48px))] h-[610px] rounded-[22px] bg-white border border-[rgba(23,24,26,0.14)] storefront-menu-shadow overflow-hidden z-[75]"
          >
            {/* Left Rail: 300px, #FAF7F0 */}
            <div className="w-[300px] shrink-0 bg-[#FAF7F0] border-r border-[rgba(23,24,26,0.08)] p-5 flex flex-col">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] px-3 mb-4">
                Shop by department
              </div>
              <div className="space-y-1 flex-1 overflow-y-auto no-scrollbar">
                {DEPARTMENTS.map((dept) => {
                  const isActive = dept.id === currentDept.id;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      data-dept-rail={dept.id}
                      onMouseEnter={() => onChangeDepartment(dept.id)}
                      onFocus={() => onChangeDepartment(dept.id)}
                      onClick={() => {
                        onSelectCategoryQuery(dept.label, dept.id);
                        onClose();
                      }}
                      className={`w-full h-[48px] px-3.5 rounded-[12px] flex items-center justify-between transition-colors cursor-pointer storefront-focus-ring ${
                        isActive
                          ? "bg-[#17181A] text-white"
                          : "text-[#17181A] hover:bg-[#17181A]/[0.05]"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <DepartmentIcon
                          name={dept.iconName}
                          className={`w-[20px] h-[20px] shrink-0 ${
                            isActive ? "text-white" : "text-[#8A6A3E]"
                          }`}
                        />
                        <span className="text-[15px] font-normal truncate">
                          {dept.label}
                        </span>
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-[#6B6860]"
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Middle + Right Cross-fade (180ms) */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentDept.id}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="flex-1 flex min-w-0 p-8 gap-8"
              >
                {/* Middle: Eyebrow, 30px light title, 2-col grid of 6 subcategories, Popular brands */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6A3E] mb-1.5">
                      {currentDept.label}
                    </div>
                    <h3 className="text-[30px] font-light tracking-[-0.02em] leading-[1.15] text-[#17181A] mb-6">
                      {currentDept.heading}
                    </h3>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                      {currentDept.subcategories.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectCategoryQuery(sub.query, currentDept.id);
                            onClose();
                          }}
                          className="p-3 rounded-[14px] flex items-center gap-3.5 text-left transition-colors hover:bg-[#8A6A3E]/[0.07] cursor-pointer storefront-focus-ring group"
                        >
                          <div className="w-[36px] h-[36px] rounded-[10px] bg-[#F5F1E9] text-[#8A6A3E] flex items-center justify-center shrink-0">
                            <DepartmentIcon
                              name={sub.iconName}
                              className="w-[18px] h-[18px]"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-medium text-[#17181A] leading-snug truncate group-hover:text-[#8A6A3E] transition-colors">
                              {sub.title}
                            </div>
                            <div className="text-[12.5px] text-[#6B6860] leading-snug truncate">
                              {sub.description}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Popular Brands Row */}
                  <div className="pt-5 border-t border-[rgba(23,24,26,0.08)]">
                    <div className="text-[12px] text-[#6B6860] mb-2.5">
                      Popular brands
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentDept.popularBrands.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => {
                            onSelectCategoryQuery(brand, currentDept.id);
                            onClose();
                          }}
                          className="px-3.5 py-1.5 rounded-full text-[12.5px] font-medium text-[#17181A] bg-white border border-[rgba(23,24,26,0.14)] hover:border-[#8A6A3E] hover:text-[#8A6A3E] transition-colors cursor-pointer storefront-focus-ring"
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: 396px Featured Tile */}
                <div
                  style={{ backgroundColor: currentDept.featured.tint }}
                  className="w-[396px] shrink-0 rounded-[22px] p-7 flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="flex-1 flex items-center justify-center">
                    <div className="w-[240px] h-[240px] rounded-full bg-white/90 flex items-center justify-center p-6">
                      <ProductIllustration
                        kind={currentDept.featured.visual}
                        className="w-full h-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6A3E] mb-1">
                        {currentDept.featured.eyebrow}
                      </div>
                      <div className="text-[27px] font-light tracking-[-0.02em] leading-[1.1] text-[#17181A]">
                        {currentDept.featured.title}
                      </div>
                      <div className="text-[14px] text-[#6B6860] mt-1 tabular-nums">
                        From {formatINR(currentDept.featured.startingPrice)}
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label={`Explore ${currentDept.featured.title}`}
                      onClick={() => {
                        onSelectCategoryQuery(currentDept.featured.query, currentDept.id);
                        onClose();
                      }}
                      className="w-[42px] h-[42px] rounded-full bg-[#17181A] text-white flex items-center justify-center shrink-0 hover:bg-[#8A6A3E] transition-colors cursor-pointer storefront-focus-ring"
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Mobile / Tablet Full-Screen Drawer with Department Accordions */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile categories menu"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: "-100%" }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:hidden fixed inset-0 bg-[#F5F1E9] z-[95] flex flex-col overflow-hidden"
          >
            <div className="h-[72px] px-6 border-b border-[rgba(23,24,26,0.08)] flex items-center justify-between bg-[#F5F1E9]">
              <span className="text-[15px] font-semibold tracking-[0.32em] uppercase text-[#17181A]">
                SHOP<span className="text-[#8A6A3E]">EASE</span>
              </span>
              <button
                type="button"
                aria-label="Close categories menu"
                onClick={onClose}
                className="w-[42px] h-[42px] rounded-full bg-white border border-[rgba(23,24,26,0.08)] flex items-center justify-center text-[#17181A] storefront-focus-ring"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-3">
                Shop by department
              </div>
              {DEPARTMENTS.map((dept) => {
                const isExpanded = mobileExpandedId === dept.id;
                return (
                  <div
                    key={dept.id}
                    className="rounded-[18px] bg-white border border-[rgba(23,24,26,0.08)] overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setMobileExpandedId(isExpanded ? null : dept.id)
                      }
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-[10px] bg-[#FAF7F0] text-[#8A6A3E] flex items-center justify-center">
                          <DepartmentIcon name={dept.iconName} className="w-5 h-5" />
                        </span>
                        <span>
                          <span className="block text-[15px] font-medium text-[#17181A]">
                            {dept.label}
                          </span>
                          <span className="block text-[12px] text-[#6B6860]">
                            {dept.subline}
                          </span>
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6B6860] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-[rgba(23,24,26,0.06)] space-y-1">
                        {dept.subcategories.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              onSelectCategoryQuery(sub.query, dept.id);
                              onClose();
                            }}
                            className="w-full py-2 px-2 rounded-[10px] flex items-center justify-between text-left hover:bg-[#FAF7F0]"
                          >
                            <span className="text-[14px] text-[#17181A]">
                              {sub.title}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#8A6A3E]" strokeWidth={1.5} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
