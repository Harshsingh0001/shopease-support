# ShopEase Customer Storefront

A refined, luxury department-store customer storefront built in TypeScript, React, Tailwind CSS v4, Framer Motion, and Radix UI primitives.

> **Framework Note**: This workspace runs on **Vite + React 19 + TypeScript + Tailwind CSS v4** (`npm run dev` on port `5173`). All storefront components are self-contained inside `src/components/storefront/` and `src/data/mockStorefront.ts`, so they can also be dropped directly into a Next.js App Router `"use client"` route if needed.

---

## Design Tokens (`src/index.css`)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-ivory` | `#F5F1E9` | Page background with top-right `#E6D5B8` (80% opacity) radial glow |
| `--color-surface` | `#FFFFFF` | Cards, pills, and dropdown menus |
| `--color-surface-rail` | `#FAF7F0` | MegaMenu left department rail & hover surfaces |
| `--color-surface-well` | `#F3EEE3` | Product image wells (4:3) |
| `--color-ink` | `#17181A` | Primary headings, body ink, primary CTA buttons |
| `--color-muted` | `#6B6860` | Secondary descriptions & struck-through MRP (WCAG AA >= 4.5:1 on ivory) |
| `--color-bronze` | `#8A6A3E` | Single accent (active underline, eyebrows, primary icons, search & `+` buttons) |
| `--color-success-ink` / `bg` | `#0B6B4F` / `#E3F3EC` | Discount percentage pills only |
| `--color-danger` | `#B42318` | Sign out action only |

---

## Components & Props

### `Header` (`src/components/storefront/Header.tsx`)
Sticky 2-row ivory header (`92%` opacity, `12px` backdrop blur) with wordmark, delivery pincode Radix `Popover`, `680px` search bar, `SearchDropdown`, wishlist/cart/profile buttons, and Row 2 department navigation with sliding Framer Motion `layoutId` bronze underline.
- `user: MockUser`
- `isAuthenticated?: boolean`
- `cartCount: number`
- `wishlistCount?: number`
- `cartBounceTrigger: number`
- `activeNav: DepartmentId | "home"`
- `onSelectNav: (dept: DepartmentId | "home") => void`
- `onSelectCategoryQuery: (query: string, deptId?: DepartmentId) => void`
- `onSelectProduct: (product: StorefrontProduct) => void`
- `onOpenCart: () => void`
- `onOpenWishlist: () => void`
- `onNavigateAccount: (target) => void`
- `onSignOut: () => void`

### `MegaMenu` (`src/components/storefront/MegaMenu.tsx`)
Accessible `1472px × 610px` department mega menu (desktop) and full-screen accordion drawer (mobile). Supports `120ms` hover intent, `180ms` cross-fade, arrow-key rail navigation, `Escape` to close, and focus trapping.
- `isOpen: boolean`
- `activeDepartmentId: DepartmentId`
- `onChangeDepartment: (id: DepartmentId) => void`
- `onSelectCategoryQuery: (query: string, deptId?: DepartmentId) => void`
- `onClose: () => void`

### `SearchDropdown` (`src/components/storefront/SearchDropdown.tsx`)
Attached `24px`-radius search popover with empty state (recent searches + trending chips), `200ms` debounce with skeleton shimmer, category chips, top 4 highlighted results, and keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- `isOpen: boolean`
- `query: string`
- `selectedDepartmentFilter?: string`
- `recentSearches: string[]`
- `onClearRecent: () => void`
- `onSelectRecentOrTrending: (term: string) => void`
- `onSelectCategoryChip: (query: string) => void`
- `onSelectProduct: (product: StorefrontProduct) => void`
- `onSeeAllResults: (query: string) => void`
- `onClose: () => void`
- `highlightedIndex: number`
- `setHighlightedIndex: React.Dispatch<React.SetStateAction<number>>`

### `ProfileMenu` (`src/components/storefront/ProfileMenu.tsx`)
Radix `DropdownMenu` (`340px`, `22px` radius) with `44px` avatar header, 5 navigation rows (`56px` height), divider, and `#B42318` Sign out row.
- `user: MockUser`
- `isAuthenticated?: boolean`
- `onNavigate: (target) => void`
- `onSignOut: () => void`

### `ProductCard` (`src/components/storefront/ProductCard.tsx`)
Reusable card supporting `variant="vertical"` (4:3 `#F3EEE3` well, 6% watermark behind image, hover lift + `1.06` zoom + Quick add slide-up) and `variant="horizontal"` (Best sellers row with bronze `+` button).
- `product: StorefrontProduct`
- `variant?: "vertical" | "horizontal"`
- `isInCart?: boolean`
- `onAddToCart: (product: StorefrontProduct, sourceRect?: DOMRect) => void`
- `onGoToCart?: () => void`
- `onOpenProduct?: (product: StorefrontProduct) => void`

### `CategoryTile` (`src/components/storefront/CategoryTile.tsx`)
`166px × 206px` white category card with `112px` tinted product circle.
- `department: DepartmentDefinition`
- `onSelect: (dept: DepartmentDefinition) => void`

### `SectionHeader` (`src/components/storefront/SectionHeader.tsx`)
`32px` light (`300`) section title with optional eyebrow, right slot, and bronze tertiary action link.
- `title: string`
- `eyebrow?: string`
- `actionLabel?: string`
- `onAction?: () => void`
- `rightSlot?: React.ReactNode`

### `Rail` (`src/components/storefront/Rail.tsx`)
Horizontal snap-scroll product rail with Prev/Next icon buttons.
- `title: string`
- `eyebrow?: string`
- `actionLabel?: string`
- `onAction?: () => void`
- `children: React.ReactNode`

### `Button` (`src/components/storefront/Button.tsx`)
Design-system button with `primary`, `secondary`, `tertiary`, and `icon` variants.

---

## Swapping Mock Data for a Real API

All typed mock data lives in `src/data/mockStorefront.ts` (`MOCK_PRODUCTS`, `DEPARTMENTS`, `MOCK_USER`). To connect to a live backend (e.g., `src/services/api.ts`):
1. Replace `MOCK_PRODUCTS` imports in `StorefrontHome.tsx` and `SearchDropdown.tsx` with a data-fetching hook or `api.products.list({ limit: 50 })`.
2. Map each API `Product` to `StorefrontProduct` (providing `originalPrice`, `deliveryMeta`, and `visual` / `imageUrl`).
3. Replace `MOCK_USER` in `Header.tsx` with the authenticated user from `useAuth()`.
