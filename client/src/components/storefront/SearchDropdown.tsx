import React, { useEffect, useState } from "react";
import { Search, ChevronRight, X, Clock } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  MOCK_PRODUCTS,
  SEARCH_CATEGORIES,
  TRENDING_SEARCH_TERMS,
  formatINR,
  type StorefrontProduct,
} from "../../data/mockStorefront";
import { DepartmentIcon } from "./DepartmentIcon";
import { ProductIllustration } from "./ProductIllustration";

export interface SearchDropdownProps {
  isOpen: boolean;
  query: string;
  selectedDepartmentFilter?: string;
  recentSearches: string[];
  onClearRecent: () => void;
  onSelectRecentOrTrending: (term: string) => void;
  onSelectCategoryChip: (query: string) => void;
  onSelectProduct: (product: StorefrontProduct) => void;
  onSeeAllResults: (query: string) => void;
  onClose: () => void;
  highlightedIndex: number;
  setHighlightedIndex: React.Dispatch<React.SetStateAction<number>>;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + trimmed.length);
  const after = text.slice(idx + trimmed.length);
  return (
    <>
      {before}
      <strong className="font-semibold text-[#17181A]">{match}</strong>
      {after}
    </>
  );
}

export const SearchDropdown: React.FC<SearchDropdownProps> = ({
  isOpen,
  query,
  selectedDepartmentFilter = "all",
  recentSearches,
  onClearRecent,
  onSelectRecentOrTrending,
  onSelectCategoryChip,
  onSelectProduct,
  onSeeAllResults,
  highlightedIndex,
  setHighlightedIndex,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [isDebouncing, setIsDebouncing] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery("");
      setIsDebouncing(false);
      return;
    }
    setIsDebouncing(true);
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
      setIsDebouncing(false);
      setHighlightedIndex(0);
    }, 200);
    return () => clearTimeout(timer);
  }, [query, setHighlightedIndex]);

  const trimmed = debouncedQuery.trim().toLowerCase();

  const matchingCategories = trimmed
    ? SEARCH_CATEGORIES.filter(
        (c) =>
          c.label.toLowerCase().includes(trimmed) ||
          c.query.toLowerCase().includes(trimmed)
      )
    : [];

  const displayCategories =
    matchingCategories.length > 0 ? matchingCategories : SEARCH_CATEGORIES;

  const matchingProducts = trimmed
    ? MOCK_PRODUCTS.filter((p) => {
        const matchesDept =
          selectedDepartmentFilter === "all" ||
          p.department === selectedDepartmentFilter;
        const matchesText =
          p.name.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed) ||
          p.brand.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed);
        return matchesDept && matchesText;
      }).slice(0, 4)
    : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="listbox"
          aria-label="Search suggestions"
          initial={
            shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.99 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }
          }
          transition={{
            duration: shouldReduceMotion ? 0 : 0.18,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute left-0 right-0 top-full mt-2 rounded-[24px] bg-white border border-[rgba(23,24,26,0.14)] storefront-menu-shadow p-4 z-[80] overflow-hidden"
        >
          {!query.trim() ? (
            /* Empty state: Recent searches & Trending chips */
            <div className="space-y-4">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5 px-1">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860]">
                      Recent searches
                    </span>
                    <button
                      type="button"
                      onClick={onClearRecent}
                      className="text-[12px] font-medium text-[#8A6A3E] hover:text-[#755832] flex items-center gap-1 cursor-pointer storefront-focus-ring rounded"
                    >
                      <X className="w-3 h-3" strokeWidth={1.5} />
                      <span>Clear</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => onSelectRecentOrTrending(term)}
                        className="px-3.5 py-1.5 rounded-full bg-[#FAF7F0] hover:bg-[#F3EEE3] text-[13px] text-[#17181A] border border-[rgba(23,24,26,0.08)] flex items-center gap-1.5 transition-colors cursor-pointer storefront-focus-ring"
                      >
                        <Clock className="w-3.5 h-3.5 text-[#8A6A3E]" strokeWidth={1.5} />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-2.5 px-1">
                  Trending
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_SEARCH_TERMS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onSelectRecentOrTrending(term)}
                      className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FAF7F0] text-[13px] text-[#17181A] border border-[rgba(23,24,26,0.12)] hover:border-[#8A6A3E] transition-colors cursor-pointer storefront-focus-ring"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : isDebouncing ? (
            /* Skeleton shimmer state during 200ms debounce */
            <div className="space-y-3 py-1" aria-busy="true" aria-label="Searching products">
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-8 w-24 rounded-full skeleton-shimmer" />
                ))}
              </div>
              <div className="space-y-2 pt-1">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="flex items-center gap-3 p-2">
                    <div className="w-[52px] h-[52px] rounded-[12px] skeleton-shimmer shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-2/3 rounded skeleton-shimmer" />
                      <div className="h-3 w-1/4 rounded skeleton-shimmer" />
                    </div>
                    <div className="h-4 w-14 rounded skeleton-shimmer" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Typing results state matching Image 3 */
            <div className="space-y-4">
              {/* CATEGORIES row */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-2.5 px-1">
                  Categories
                </div>
                <div className="flex flex-wrap gap-2">
                  {displayCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onSelectCategoryChip(cat.query)}
                      className="px-3.5 py-1.5 rounded-full bg-[#FAF7F0] hover:bg-[#F3EEE3] text-[13px] font-medium text-[#17181A] border border-[rgba(23,24,26,0.08)] flex items-center gap-2 transition-colors cursor-pointer storefront-focus-ring"
                    >
                      <DepartmentIcon
                        name={cat.iconName}
                        className="w-3.5 h-3.5 text-[#8A6A3E]"
                      />
                      <span>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* TOP RESULTS */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B6860] mb-2 px-1">
                  Top results
                </div>
                {matchingProducts.length === 0 ? (
                  <div className="py-6 text-center text-[14px] text-[#6B6860]">
                    No products matched &ldquo;{query.trim()}&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {matchingProducts.map((product, index) => {
                      const isHighlighted = index === highlightedIndex;
                      return (
                        <button
                          key={product.id}
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseEnter={() => setHighlightedIndex(index)}
                          onClick={() => onSelectProduct(product)}
                          className={`w-full px-3 py-2 rounded-[14px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer storefront-focus-ring ${
                            isHighlighted
                              ? "bg-[#FAF7F0]"
                              : "hover:bg-[#FAF7F0]/70"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-[52px] h-[52px] rounded-[12px] bg-[#F3EEE3] p-1.5 flex items-center justify-center shrink-0">
                              <ProductIllustration
                                kind={product.visual}
                                withShadow={false}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[14.5px] font-normal text-[#17181A] truncate">
                                {highlightMatch(product.name, debouncedQuery)}
                              </div>
                              <div className="text-[12.5px] text-[#6B6860] truncate">
                                in {product.category}
                              </div>
                            </div>
                          </div>

                          <div className="text-[14.5px] font-medium text-[#17181A] tabular-nums shrink-0">
                            {formatINR(product.price)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer Row */}
              <div className="pt-2 border-t border-[rgba(23,24,26,0.08)]">
                <button
                  type="button"
                  onClick={() => onSeeAllResults(query.trim())}
                  className="w-full px-2 py-2 rounded-[12px] flex items-center justify-between text-[13.5px] font-medium text-[#8A6A3E] hover:bg-[#FAF7F0] transition-colors cursor-pointer storefront-focus-ring"
                >
                  <span className="flex items-center gap-2">
                    <Search className="w-4 h-4" strokeWidth={1.5} />
                    <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
                  </span>
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
