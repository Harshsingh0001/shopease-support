import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { NotificationProvider, useNotifications, type NotificationItem } from "./context/NotificationContext";
import { ToastContainer } from "./components/common/ToastContainer";
import { NotificationDropdown } from "./components/common/NotificationDropdown";
import { MaintenanceView } from "./components/common/MaintenanceView";
import { NotFoundView } from "./components/common/NotFoundView";
import { DevBypassModal } from "./components/common/DevBypassModal";
import { SuperAdminControlView } from "./components/superadmin/SuperAdminControlView";
import { ShopEaseLogo } from "./components/common/ShopEaseLogo";
import { api } from "./services/api";
import { getSocket } from "./services/socket";
import type {
  Product,
  Order,
  Ticket,
  CartItem,
  TicketCategory,
  TicketPriority,
  UserRole,
} from "./types";
import { getThemeStyles, getInitials } from "./utils/themeStyles";

// Customer Panel Components (Core Shell)
import { CustomerNavbar, type CustomerViewType } from "./components/customer/CustomerNavbar";
import { CustomerCartView } from "./components/customer/CustomerCartView";
import { ProductCard } from "./components/customer/ProductCard";
import { ScrollReveal } from "./components/customer/ScrollReveal";
import { Header as StorefrontHeader } from "./components/storefront/Header";
import { StorefrontHome } from "./components/storefront/StorefrontHome";
import { DesignSystemView } from "./components/storefront/DesignSystemView";
import {
  MOCK_USER,
  type DepartmentId,
  type StorefrontProduct,
} from "./data/mockStorefront";
import { CustomerFooter } from "./components/customer/CustomerFooter";
import { HeaderProfileCard } from "./components/common/HeaderProfileCard";
import { FlyToCartAnimation, triggerFlyToCart } from "./components/common/FlyToCartAnimation";
import { AuthPromptModal } from "./components/common/AuthPromptModal";
import type { SortOption } from "./components/customer/CategoryFilter";
import type { AdminTab } from "./components/admin/AdminSidebar";

// Code-split dynamic views & heavy interactive drawers for sub-second FCP
const CategoryFilter = React.lazy(() => import("./components/customer/CategoryFilter").then(m => ({ default: m.CategoryFilter })));
const CartDrawer = React.lazy(() => import("./components/customer/CartDrawer").then(m => ({ default: m.CartDrawer })));
const ProductDetailsModal = React.lazy(() => import("./components/customer/ProductDetailsModal").then(m => ({ default: m.ProductDetailsModal })));
const CustomerDashboard = React.lazy(() => import("./components/customer/CustomerDashboard").then(m => ({ default: m.CustomerDashboard })));
const FloatingAiChat = React.lazy(() => import("./components/customer/FloatingAiChat").then(m => ({ default: m.FloatingAiChat })));
const TrackOrderView = React.lazy(() => import("./components/customer/TrackOrderView").then(m => ({ default: m.TrackOrderView })));
const ReturnsRefundsView = React.lazy(() => import("./components/customer/ReturnsRefundsView").then(m => ({ default: m.ReturnsRefundsView })));
const AiAssistantView = React.lazy(() => import("./components/customer/AiAssistantView").then(m => ({ default: m.AiAssistantView })));
const CustomerTicketChatModal = React.lazy(() => import("./components/customer/CustomerTicketChatModal").then(m => ({ default: m.CustomerTicketChatModal })));

// Admin Panel Components (Dynamically imported on admin access)
const AdminSidebar = React.lazy(() => import("./components/admin/AdminSidebar").then(m => ({ default: m.AdminSidebar })));
const AdminDashboard = React.lazy(() => import("./components/admin/AdminDashboard").then(m => ({ default: m.AdminDashboard })));
const TicketQueueView = React.lazy(() => import("./components/admin/TicketQueueView").then(m => ({ default: m.TicketQueueView })));
const OrderRegistryView = React.lazy(() => import("./components/admin/OrderRegistryView").then(m => ({ default: m.OrderRegistryView })));
const KnowledgeBaseView = React.lazy(() => import("./components/admin/KnowledgeBaseView").then(m => ({ default: m.KnowledgeBaseView })));
const TelephonyVoiceView = React.lazy(() => import("./components/admin/TelephonyVoiceView").then(m => ({ default: m.TelephonyVoiceView })));
const CrmInboxView = React.lazy(() => import("./components/admin/CrmInboxView").then(m => ({ default: m.CrmInboxView })));
const CrmCustomersView = React.lazy(() => import("./components/admin/CrmCustomersView").then(m => ({ default: m.CrmCustomersView })));
const CrmAiConversationsView = React.lazy(() => import("./components/admin/CrmAiConversationsView").then(m => ({ default: m.CrmAiConversationsView })));
const CrmReturnsRefundsView = React.lazy(() => import("./components/admin/CrmReturnsRefundsView").then(m => ({ default: m.CrmReturnsRefundsView })));
const CrmAnalyticsView = React.lazy(() => import("./components/admin/CrmAnalyticsView").then(m => ({ default: m.CrmAnalyticsView })));
const CrmSettingsView = React.lazy(() => import("./components/admin/CrmSettingsView").then(m => ({ default: m.CrmSettingsView })));
import { getProductEnhancement } from "./utils/productData";

// Immediate Static Fallback Catalog for Millisecond LCP
const FALLBACK_PRODUCT_TAGS: Record<string, string[]> = {
  "PRD-001": ["audio", "headphones", "gadgets"],
  "PRD-002": ["watch", "smartwatch", "amoled", "sports", "band"],
  "PRD-003": ["shoes", "running", "sneakers", "footwear"],
  "PRD-004": ["clothing", "denim", "winter"],
  "PRD-005": ["bags", "laptop backpack", "accessories"],
  "PRD-006": ["keyboard", "gadgets", "electronics"],
  "PRD-101": ["audio", "headphones", "electronics"],
  "PRD-102": ["watch", "smartwatch", "classic"],
  "PRD-103": ["keyboard", "gadgets", "accessories"],
  "PRD-104": ["shoes", "running", "sneakers", "footwear"],
  "PRD-105": ["chargers", "electronics", "accessories"],
  "PRD-106": ["phones", "smartphones", "electronics"],
  "PRD-107": ["laptops", "electronics"],
  "PRD-108": ["clothing", "casuals", "t-shirt"],
  "PRD-109": ["clothing", "hoodie", "winter"],
  "PRD-110": ["clothing", "formals", "shirt"],
  "PRD-111": ["clothing", "denim"],
  "PRD-112": ["clothing", "joggers", "athleisure"],
  "PRD-113": ["clothing", "formals", "blazer"],
  "PRD-114": ["clothing", "formals", "trousers"],
  "PRD-115": ["clothing", "casuals", "shirt"],
  "PRD-116": ["clothing", "casuals", "polo"],
  "PRD-117": ["clothing", "winter", "sweater"],
  "PRD-118": ["clothing", "winter", "jacket"],
  "PRD-119": ["clothing", "winter", "coat"],
  "PRD-120": ["shoes", "sneakers", "footwear"],
  "PRD-121": ["shoes", "running", "sneakers", "footwear"],
  "PRD-122": ["shoes", "sneakers", "footwear"],
  "PRD-123": ["watch", "smartwatch", "sports"],
  "PRD-124": ["phones", "smartphones", "electronics"],
};

const INITIAL_PRODUCTS: Product[] = [
  {
    _id: "prd-003-seed",
    sku: "PRD-003",
    name: "Ergonomic Running Shoes",
    category: "Footwear",
    price: 2199,
    stock: 65,
    rating: 4.7,
    description: "Lightweight and breathable athletic running shoes with responsive foam cushioning for everyday comfort.",
    active: true,
  },
  {
    _id: "prd-002-seed",
    sku: "PRD-002",
    name: "Everyday Smart Watch",
    category: "Wearables",
    price: 3999,
    stock: 28,
    rating: 4.6,
    description: "Sleek fitness tracking smartwatch with AMOLED display, heart rate monitor, and 7-day battery life.",
    active: true,
  },
  {
    _id: "prd-001-seed",
    sku: "PRD-001",
    name: "Studio Wireless Headphones",
    category: "Electronics",
    price: 2499,
    stock: 42,
    rating: 4.8,
    description: "Over-ear noise-cancelling wireless Bluetooth headphones with 30-hour battery life and fast USB-C charging.",
    active: true,
  },
  {
    _id: "prd-004-seed",
    sku: "PRD-004",
    name: "Classic Denim Jacket",
    category: "Apparel",
    price: 1899,
    stock: 19,
    rating: 4.5,
    description: "Timeless vintage wash denim jacket made from 100% durable cotton with button closure.",
    active: true,
  },
  {
    _id: "prd-005-seed",
    sku: "PRD-005",
    name: "Waterproof Laptop Backpack",
    category: "Accessories",
    price: 1499,
    stock: 54,
    rating: 4.9,
    description: "Weather-resistant 25L daily commuter backpack with dedicated padded sleeve for up to 16-inch laptops.",
    active: true,
  },
  {
    _id: "prd-006-seed",
    sku: "PRD-006",
    name: "Mechanical Gaming Keyboard",
    category: "Electronics",
    price: 4299,
    stock: 15,
    rating: 4.8,
    description: "Tenkeyless mechanical keyboard with customizable RGB backlighting and durable tactile blue switches.",
    active: true,
  },
  {
    _id: "prd-101-seed",
    sku: "PRD-101",
    name: "Sony WH-1000XM5 ANC",
    category: "Electronics",
    price: 26990,
    originalPrice: 29990,
    stock: 22,
    rating: 4.9,
    description: "Industry-leading active noise cancelling headphones with 8 microphones, 30h battery, and ultra-high resolution LDAC audio.",
    active: true,
  },
  {
    _id: "prd-102-seed",
    sku: "PRD-102",
    name: "Samsung Galaxy Watch6 Classic",
    category: "Wearables",
    price: 22999,
    originalPrice: 27999,
    stock: 18,
    rating: 4.8,
    description: "Iconic rotating bezel smartwatch with sapphire crystal display, ECG, BioActive health sensor, and 4G LTE.",
    active: true,
  },
  {
    _id: "prd-103-seed",
    sku: "PRD-103",
    name: "Keychron K2 Pro Mechanical Keyboard",
    category: "Accessories",
    price: 6499,
    originalPrice: 8999,
    stock: 35,
    rating: 4.9,
    description: "Wireless custom mechanical keyboard with QMK/VIA programmable macros, hot-swappable switches, and south-facing RGB.",
    active: true,
  },
  {
    _id: "prd-104-seed",
    sku: "PRD-104",
    name: "Nike Air Zoom Pegasus 40",
    category: "Footwear",
    price: 7495,
    originalPrice: 9995,
    stock: 25,
    rating: 4.7,
    description: "Energized marathon road running shoes with responsive Nike React foam and dual Zoom Air cushioning units.",
    active: true,
  },
  {
    _id: "prd-105-seed",
    sku: "PRD-105",
    name: "Anker 65W GaN Fast Charger Trio",
    category: "Accessories",
    price: 2999,
    originalPrice: 3999,
    stock: 45,
    rating: 4.9,
    description: "High-speed 3-port compact GaN fast charger with PowerIQ 4.0 and ActiveShield 2.0 temperature monitoring.",
    active: true,
  },
  {
    _id: "prd-106-seed",
    sku: "PRD-106",
    name: "OnePlus 12 5G Flagship",
    category: "Electronics",
    price: 64999,
    originalPrice: 69999,
    stock: 20,
    rating: 4.9,
    description: "Snapdragon 8 Gen 3 flagship smartphone with 4th Gen Hasselblad Camera and 100W SUPERVOOC charging.",
    active: true,
  },
  {
    _id: "prd-107-seed",
    sku: "PRD-107",
    name: "Apple MacBook Air 13 M3",
    category: "Electronics",
    price: 104900,
    originalPrice: 114900,
    stock: 14,
    rating: 4.9,
    description: "Ultralight laptop powered by the Apple M3 chip, with 18 hours of battery life and Liquid Retina display.",
    active: true,
  },
  {
    _id: "prd-108-seed",
    sku: "PRD-108",
    name: "Pure Supima Cotton Crewneck T-Shirt",
    category: "Apparel",
    price: 999,
    originalPrice: 1499,
    stock: 50,
    rating: 4.7,
    description: "100% extra-long staple Supima cotton for ultra-soft hand feel, reinforced collar, and zero pill guarantee.",
    active: true,
  },
  {
    _id: "prd-109-seed",
    sku: "PRD-109",
    name: "Oversized Heavyweight Fleece Hoodie",
    category: "Apparel",
    price: 1999,
    originalPrice: 3499,
    stock: 35,
    rating: 4.8,
    description: "450 GSM French terry cotton heavyweight streetwear hoodie with double-layered hood and kangaroo pocket.",
    active: true,
  },
  {
    _id: "prd-110-seed",
    sku: "PRD-110",
    name: "Slim-Fit Oxford Button-Down Shirt",
    category: "Apparel",
    price: 1799,
    originalPrice: 2999,
    stock: 40,
    rating: 4.6,
    description: "Classic American oxford weave cotton shirt with button-down collar, tailored darts, and mother-of-pearl buttons.",
    active: true,
  },
  {
    _id: "prd-111-seed",
    sku: "PRD-111",
    name: "Selvedge Raw Denim Jeans",
    category: "Apparel",
    price: 2499,
    originalPrice: 4499,
    stock: 28,
    rating: 4.8,
    description: "14oz Japanese shuttle loom red-line selvedge denim with classic 5-pocket styling and leather patch.",
    active: true,
  },
  {
    _id: "prd-112-seed",
    sku: "PRD-112",
    name: "Performance Tech-Fleece Joggers",
    category: "Apparel",
    price: 1499,
    originalPrice: 2499,
    stock: 45,
    rating: 4.7,
    description: "Athletic tapered joggers with bonded zip pockets, moisture-wicking fleece, and ribbed ankle cuffs.",
    active: true,
  },
  {
    _id: "prd-113-seed",
    sku: "PRD-113",
    name: "Italian Wool-Blend Tailored Formal Blazer",
    category: "Apparel",
    price: 4999,
    originalPrice: 8999,
    stock: 15,
    rating: 4.8,
    description: "Super 120s fine Italian wool-blend blazer with half-canvas chest construction and pick-stitched lapels.",
    active: true,
  },
  {
    _id: "prd-114-seed",
    sku: "PRD-114",
    name: "Pleated Crease Formal Dress Trousers",
    category: "Apparel",
    price: 2199,
    originalPrice: 3999,
    stock: 30,
    rating: 4.7,
    description: "Single-pleated formal trousers with permanent crease memory and expandable comfort waistband.",
    active: true,
  },
  {
    _id: "prd-115-seed",
    sku: "PRD-115",
    name: "Cuban Collar Resort Linen Casual Shirt",
    category: "Apparel",
    price: 1699,
    originalPrice: 2999,
    stock: 40,
    rating: 4.6,
    description: "100% French flax pure breathable linen with open camp collar and genuine coconut shell buttons.",
    active: true,
  },
  {
    _id: "prd-116-seed",
    sku: "PRD-116",
    name: "Premium Pima Cotton Knit Polo",
    category: "Apparel",
    price: 1299,
    originalPrice: 2299,
    stock: 45,
    rating: 4.7,
    description: "Extra-long staple Peruvian Pima cotton piqué polo with structured anti-curl collar and mother-of-pearl buttons.",
    active: true,
  },
  {
    _id: "prd-117-seed",
    sku: "PRD-117",
    name: "Merino Wool Ribbed Knit Winter Sweater",
    category: "Apparel",
    price: 2799,
    originalPrice: 4999,
    stock: 25,
    rating: 4.9,
    description: "100% Australian 19.5-micron extra-fine Merino wool crewneck sweater with natural thermal regulation.",
    active: true,
  },
  {
    _id: "prd-118-seed",
    sku: "PRD-118",
    name: "Quilted Thermal Goose-Down Winter Puffer Jacket",
    category: "Apparel",
    price: 3999,
    originalPrice: 7499,
    stock: 20,
    rating: 4.8,
    description: "700-fill power RDS certified goose down insulation with DWR water-resistant ripstop nylon shell.",
    active: true,
  },
  {
    _id: "prd-119-seed",
    sku: "PRD-119",
    name: "Windproof Double-Breasted Commuter Trench Coat",
    category: "Apparel",
    price: 4499,
    originalPrice: 8499,
    stock: 18,
    rating: 4.9,
    description: "Weather-shield bonded cotton gabardine trench coat with storm flap, waist belt, and tartan cotton lining.",
    active: true,
  },
  {
    _id: "prd-120-seed",
    sku: "PRD-120",
    name: "Nike Zoom Street",
    category: "Footwear",
    price: 11999,
    originalPrice: 14999,
    stock: 15,
    rating: 4.9,
    description: "Dual Zoom Air forefoot cushioning with engineered multilayer mesh and synthetic suede street overlays.",
    active: true,
  },
  {
    _id: "prd-121-seed",
    sku: "PRD-121",
    name: "Nike Velocity Max",
    category: "Footwear",
    price: 13999,
    originalPrice: 17999,
    stock: 12,
    rating: 4.8,
    description: "High-energy neon volt street runner with visible 270-degree Max Air heel cushioning and Flywire lock-in.",
    active: true,
  },
  {
    _id: "prd-122-seed",
    sku: "PRD-122",
    name: "Adidas Street Flex",
    category: "Footwear",
    price: 7499,
    originalPrice: 9999,
    stock: 22,
    rating: 4.7,
    description: "Circular knit flexible upper with dual-density Cloudfoam Super cushioning and Ortholite antimicrobial footbed.",
    active: true,
  },
  {
    _id: "prd-123-seed",
    sku: "PRD-123",
    name: "Apple Watch Series 9 GPS",
    category: "Wearables",
    price: 39900,
    originalPrice: 44900,
    stock: 10,
    rating: 4.9,
    description: "S9 SiP chip with Double Tap gesture, 2000-nit Always-On Retina display, and Precision Finding.",
    active: true,
  },
  {
    _id: "prd-124-seed",
    sku: "PRD-124",
    name: "Samsung Galaxy S24 Ultra 5G",
    category: "Electronics",
    price: 119999,
    originalPrice: 134999,
    stock: 8,
    rating: 4.9,
    description: "Titanium chassis with Galaxy AI, 200MP Quad-Telephoto camera, built-in S-Pen, and Snapdragon 8 Gen 3.",
    active: true,
  },
].map((product) => ({
  ...product,
  tags: FALLBACK_PRODUCT_TAGS[product.sku] ?? [],
}));

const ViewLoader = () => (
  <div className="flex-1 flex items-center justify-center p-12 text-xs opacity-60">
    <div className="flex items-center gap-2 animate-pulse">
      <Sparkles className="w-4 h-4 text-amber-400" />
      <span>Loading view...</span>
    </div>
  </div>
);

import {
  ArrowRight,
  AlertTriangle,
  Sun,
  Moon,
  Sparkles,
  Plus,
  Package,
  Menu,
  Bell,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  User as UserIcon,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

/* =========================================================================
   1. AUTHENTICATION VIEW (PROFESSIONAL UNIFIED LOGIN & REGISTRATION)
   ========================================================================= */
type AuthMode = "login" | "register" | "forgot" | "reset" | "privateKey";

const AuthView = () => {
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const t = getThemeStyles(theme);

  const isTestMode =
    (window.location.pathname.startsWith("/test") ||
      window.location.pathname.toLowerCase().startsWith("/shopease/test") ||
      window.location.pathname.toLowerCase().includes("/test")) &&
    Boolean(localStorage.getItem("shopease_dev_bypass"));

  useEffect(() => {
    const p = window.location.pathname.toLowerCase();
    if (p === "/test" || p === "/test/" || p === "/shopease/test" || p === "/shopease/test/") {
      window.history.replaceState({}, document.title, "/ShopEase/test/login");
    }
  }, []);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState("");
  const [showPasskey, setShowPasskey] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("customer");
  const [language, setLanguage] = useState<"en" | "hi" | "hinglish">("en");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (authMode === "register") {
        const loggedUser = await register(name, email, password, role, language);
        const isStaffUser =
          loggedUser?.role === "admin" ||
          loggedUser?.role === "agent" ||
          loggedUser?.role === "supervisor";
        const staffSlug =
          loggedUser?.role === "agent"
            ? "agent"
            : loggedUser?.role === "supervisor"
            ? "supervisor"
            : "admin";
        const target = isTestMode
          ? (isStaffUser ? `/ShopEase/test/${staffSlug}` : "/ShopEase/test/customer")
          : (isStaffUser ? `/ShopEase/${staffSlug}` : "/ShopEase/customer");
        window.history.pushState({}, document.title, target);
        window.dispatchEvent(new PopStateEvent("popstate"));
      } else if (authMode === "login") {
        const loggedUser = await login(email, password);
        const isStaffUser =
          loggedUser?.role === "admin" ||
          loggedUser?.role === "agent" ||
          loggedUser?.role === "supervisor";
        const staffSlug =
          loggedUser?.role === "agent"
            ? "agent"
            : loggedUser?.role === "supervisor"
            ? "supervisor"
            : "admin";
        const target = isTestMode
          ? (isStaffUser ? `/ShopEase/test/${staffSlug}` : "/ShopEase/test/customer")
          : (isStaffUser ? `/ShopEase/${staffSlug}` : "/ShopEase/customer");
        window.history.pushState({}, document.title, target);
        window.dispatchEvent(new PopStateEvent("popstate"));
      } else if (authMode === "privateKey") {
        const key = passkeyInput.trim();
        if (!key) {
          throw new Error("Please enter the master developer passkey");
        }
        const res = await api.maintenance.unlock(key);
        if (res.success || res.bypassed) {
          localStorage.setItem("shopease_dev_bypass", key);
          document.cookie = `crm_dev_bypass=${encodeURIComponent(key)}; path=/; max-age=86400; SameSite=Lax`;
          document.cookie = `shopease_dev_bypass=${encodeURIComponent(key)}; path=/; max-age=86400; SameSite=Lax`;
          localStorage.removeItem("shopease_token");
          localStorage.removeItem("shopease_user");
          window.dispatchEvent(new CustomEvent("shopease:dev_unlocked"));

          const target = "/ShopEase/test/login";
          window.history.pushState({}, document.title, target);
          window.dispatchEvent(new PopStateEvent("popstate"));
          setAuthMode("login");
          setSuccessMsg("Private key authorized! You are now in Test Mode. Please sign in with your credentials.");
        } else {
          throw new Error(res.message || "Invalid master passkey. Access denied.");
        }
      } else if (authMode === "forgot") {
        const res = await api.auth.forgotPassword(email);
        setSuccessMsg(res.message || "Reset code generated. Enter the code and your new password to reset.");
        if (res.resetCode) {
          setDevCode(res.resetCode);
          setResetCode(res.resetCode);
        }
        setAuthMode("reset");
      } else if (authMode === "reset") {
        if (!resetCode.trim()) {
          throw new Error("Please enter the 6-digit verification code");
        }
        if (newPassword.length < 8) {
          throw new Error("New password must be at least 8 characters long");
        }
        if (newPassword !== confirmPassword) {
          throw new Error("New password and confirm password do not match");
        }
        const res = await api.auth.resetPassword({ email, code: resetCode.trim(), newPassword });
        setSuccessMsg(res.message || "Password reset successful! You can now sign in with your new password.");
        setPassword(newPassword);
        setNewPassword("");
        setConfirmPassword("");
        setResetCode("");
        setDevCode(null);
        setAuthMode("login");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors ${t.shell}`}>
      {/* Top Right Theme Mode Toggle */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "Crextio Honey" : "Premium Gold"}`}
          title={`Switch to ${theme === "dark" ? "Crextio Honey" : "Premium Gold"}`}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-2 transition ${t.secondaryButton}`}
        >
          {theme === "dark" ? (
            <Moon className="w-4 h-4 text-[#d9a83e]" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
          <span>{theme === "dark" ? "Premium Gold 🌙" : "Crextio Honey ☀️"}</span>
        </button>
      </div>

      <div className={`w-full max-w-md p-8 rounded-3xl border shadow-2xl transition ${t.card}`}>
        {/* Back to Storefront Link */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => {
              const target = isTestMode ? "/ShopEase/test" : "/ShopEase";
              window.history.pushState({}, document.title, target);
              window.dispatchEvent(new PopStateEvent("popstate"));
            }}
            className="text-xs opacity-75 hover:opacity-100 hover:text-amber-400 transition flex items-center gap-1.5 font-bold"
          >
            <span>← Back to Store</span>
          </button>
        </div>

        {/* Brand Header with ShopEase Logo */}
        <div className="text-center mb-6">
          {isTestMode && (
            <div className="mb-4 px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-mono flex items-center justify-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-bold">Test Mode Active</span>
              <span className="opacity-75">• Developer Session (/test/login)</span>
            </div>
          )}
          <div className="flex justify-center mb-3">
            <ShopEaseLogo size="lg" />
          </div>
          <p className="text-xs opacity-75 mt-1">
            {authMode === "register" && "Create your account for personalized shopping & AI support"}
            {authMode === "login" && "Sign in with your credentials to access your account"}
            {authMode === "forgot" && "Enter your registered email to request a 6-digit reset code"}
            {authMode === "reset" && "Enter the 6-digit verification code and set your new password"}
            {authMode === "privateKey" && "Enter the master developer passkey to access the isolated test environment"}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {authMode === "reset" && devCode && (
          <div className="mb-4 p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-center justify-between">
            <span className="font-mono text-[11px]">
              Dev Verification Code: <strong className="font-bold tracking-widest">{devCode}</strong>
            </span>
            <button
              type="button"
              onClick={() => setResetCode(devCode)}
              className="px-2 py-0.5 rounded bg-amber-500/30 hover:bg-amber-500/50 text-[10px] font-bold"
            >
              Auto-fill
            </button>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {authMode === "register" && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold mb-1 opacity-80">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Harsh"
                  className={`w-full rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none ${t.input}`}
                />
              </div>
            </div>
          )}

          {authMode === "privateKey" ? (
            <div>
              <label htmlFor="auth-passkey" className="block text-xs font-semibold mb-1 opacity-80">
                Private Master Passkey
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  id="auth-passkey"
                  type={showPasskey ? "text" : "password"}
                  required
                  value={passkeyInput}
                  onChange={(e) => setPasskeyInput(e.target.value)}
                  placeholder="Enter private passkey (e.g. Dadaji815@#)"
                  autoFocus
                  className={`w-full rounded-xl pl-9 pr-10 py-2.5 text-xs font-mono tracking-wider focus:outline-none ${t.input}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPasskey(!showPasskey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                >
                  {showPasskey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold mb-1 opacity-80">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none ${t.input}`}
                />
              </div>
            </div>
          )}

          {authMode === "login" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="auth-password" className="block text-xs font-semibold opacity-80">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("forgot");
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className={`text-[11px] font-semibold hover:underline ${t.accentText}`}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password"
                  className={`w-full rounded-xl pl-9 pr-10 py-2.5 text-xs focus:outline-none ${t.input}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {authMode === "register" && (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold mb-1 opacity-80">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password (min 8 chars)"
                  className={`w-full rounded-xl pl-9 pr-10 py-2.5 text-xs focus:outline-none ${t.input}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {authMode === "reset" && (
            <>
              <div>
                <label htmlFor="reset-code" className="block text-xs font-semibold mb-1 opacity-80">
                  6-Digit Verification Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    id="reset-code"
                    type="text"
                    required
                    maxLength={6}
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.trim())}
                    placeholder="123456"
                    className={`w-full rounded-xl pl-9 pr-3 py-2.5 text-xs font-mono tracking-widest focus:outline-none ${t.input}`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold mb-1 opacity-80">
                  New Password (min 8 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className={`w-full rounded-xl pl-9 pr-10 py-2.5 text-xs focus:outline-none ${t.input}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-xs font-semibold mb-1 opacity-80">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    id="confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className={`w-full rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none ${t.input}`}
                  />
                </div>
              </div>
            </>
          )}

          {authMode === "register" && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label htmlFor="auth-role" className="block text-xs font-semibold mb-1 opacity-80">
                  Account Type
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className={`w-full rounded-xl px-2 py-2 text-xs focus:outline-none ${t.input}`}
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Support Agent</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <div>
                <label htmlFor="auth-language" className="block text-xs font-semibold mb-1 opacity-80">
                  Language
                </label>
                <select
                  id="auth-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as "en" | "hi" | "hinglish")}
                  className={`w-full rounded-xl px-2 py-2 text-xs focus:outline-none ${t.input}`}
                >
                  <option value="en">English</option>
                  <option value="hinglish">Hinglish</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-4 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 transition ${t.primaryButton}`}
          >
            {loading ? (
              "Processing..."
            ) : authMode === "login" ? (
              <>
                <span>Sign In to Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : authMode === "register" ? (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : authMode === "forgot" ? (
              <>
                <span>Send Verification Code</span>
                <KeyRound className="w-4 h-4" />
              </>
            ) : authMode === "privateKey" ? (
              <>
                <span>Verify & Enter Test Environment</span>
                <ShieldCheck className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Update Password & Sign In</span>
                <CheckCircle2 className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 text-center space-y-3">
          {authMode === "login" && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`text-xs hover:underline font-semibold ${t.accentText}`}
            >
              Don't have an account? Register Now
            </button>
          )}

          {authMode === "register" && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`text-xs hover:underline font-semibold ${t.accentText}`}
            >
              Already have an account? Sign In
            </button>
          )}

          {(authMode === "forgot" || authMode === "reset") && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-xs hover:underline font-semibold flex items-center justify-center gap-1 mx-auto opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}

          {authMode === "privateKey" && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setError(null);
                setSuccessMsg(null);
              }}
              className="text-xs hover:underline font-semibold flex items-center justify-center gap-1 mx-auto opacity-80 hover:opacity-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Account Sign In</span>
            </button>
          )}

          {/* Private Key selection option for developers/testers */}
          {authMode !== "privateKey" && (
            <div className="pt-2 border-t border-current/10">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("privateKey");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="text-xs font-bold text-amber-500 hover:text-amber-400 flex items-center justify-center gap-1.5 mx-auto transition"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Private Key Access (Enter Test Mode)</span>
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-current/10 flex items-center justify-center gap-1.5 text-[10px] opacity-60 font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Protected by ShopEase Enterprise Security Protocol</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. MAIN APPLICATION (DUAL-PANEL SYSTEM: CUSTOMER & ADMIN)
   ========================================================================= */
const MainWorkspace = () => {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [cartBounceTrigger, setCartBounceTrigger] = useState(0);
  const [activeStorefrontNav, setActiveStorefrontNav] = useState<DepartmentId | "home">("home");

  const isStaff = user?.role === "agent" || user?.role === "supervisor" || user?.role === "admin";

  // Strict Panel Isolation: Customer accounts strictly see "customer", Staff strictly see "admin"
  const panelMode: "customer" | "admin" = isStaff ? "admin" : "customer";

  const getInitialCustomerView = (): CustomerViewType => {
    if (typeof window === "undefined") return "home";
    const p = window.location.pathname.toLowerCase();
    if (p.includes("/design-system")) return "design-system";
    if (p.includes("/cart")) return "cart";
    if (p.includes("/products") || p.includes("/catalogue")) return "products";
    if (p.includes("/assistant") || p.includes("/ai-assistant")) return "assistant";
    if (p.includes("/orders")) return "orders";
    if (p.includes("/track")) return "track";
    if (p.includes("/returns")) return "returns";
    if (p.includes("/knowledge") || p.includes("/policies")) return "knowledge";
    if (p.includes("/profile")) return "profile";
    if (p.includes("/support")) return "support";
    return "home";
  };

  const getInitialAdminTab = (): AdminTab => {
    if (typeof window === "undefined") return "dashboard";
    const p = window.location.pathname.toLowerCase();
    const tabs: AdminTab[] = [
      "inbox",
      "tickets",
      "customers",
      "ai_conversations",
      "orders",
      "returns",
      "products",
      "knowledge",
      "analytics",
      "calls",
      "settings",
    ];
    for (const tab of tabs) {
      if (p.includes(`/${tab}`)) return tab;
    }
    return "dashboard";
  };

  const [customerView, setCustomerView] = useState<CustomerViewType>(getInitialCustomerView);
  const [adminTab, setAdminTab] = useState<AdminTab>(getInitialAdminTab);

  // Test mode is strictly determined by URL path, never leaking to public URLs
  const isTestMode =
    typeof window !== "undefined" &&
    (window.location.pathname.startsWith("/test") ||
      window.location.pathname.toLowerCase().startsWith("/shopease/test") ||
      window.location.pathname.toLowerCase().includes("/test"));
  const urlPrefix = isTestMode ? "/ShopEase/test" : "/ShopEase";

  // URL route helpers: keeps the browser address bar visibly in sync with active panel and tab
  const getCustomerPath = (view: CustomerViewType) => {
    return view === "home" ? `${urlPrefix}/customer` : `${urlPrefix}/customer/${view}`;
  };

  const getStaffSlug = () => {
    if (user?.role === "agent") return "agent";
    if (user?.role === "supervisor") return "supervisor";
    return "admin";
  };

  const getAdminPath = (tab: AdminTab) => {
    const slug = getStaffSlug();
    return tab === "dashboard" ? `${urlPrefix}/${slug}` : `${urlPrefix}/${slug}/${tab}`;
  };

  const handleSetCustomerView = (view: CustomerViewType) => {
    const privateViews: CustomerViewType[] = ["orders", "dashboard", "profile", "returns", "track", "support"];
    if (!user && privateViews.includes(view)) {
      const target = isTestMode ? "/ShopEase/test/login" : "/ShopEase/login";
      window.history.pushState({}, document.title, target);
      window.dispatchEvent(new PopStateEvent("popstate"));
      return;
    }
    setCustomerView(view);
    const target = getCustomerPath(view);
    if (window.location.pathname !== target) {
      window.history.pushState({ panel: "customer", view }, document.title, target);
    }
  };

  const handleSetAdminTab = (tab: AdminTab) => {
    setAdminTab(tab);
    const target = getAdminPath(tab);
    if (window.location.pathname !== target) {
      window.history.pushState({ panel: "admin", tab }, document.title, target);
    }
  };

  // 1. Initial URL Routing & Browser Back/Forward Popstate Handling
  useEffect(() => {
    const parseUrlRoute = () => {
      const currentRaw = window.location.pathname;

      // STRICT PROTECTION: /superadmin, /ShopEase/superadmin, and /login are managed by top-level router. MainWorkspace must NEVER touch them!
      if (
        currentRaw === "/superadmin" ||
        currentRaw.startsWith("/superadmin/") ||
        currentRaw.toLowerCase() === "/shopease/superadmin" ||
        currentRaw.toLowerCase().startsWith("/shopease/superadmin/") ||
        currentRaw === "/login" ||
        currentRaw.startsWith("/login/") ||
        currentRaw === "/ShopEase/login" ||
        currentRaw.startsWith("/ShopEase/login/") ||
        currentRaw === "/ShopEase/test/login" ||
        currentRaw.startsWith("/ShopEase/test/login/") ||
        currentRaw === "/test/login" ||
        currentRaw.startsWith("/test/login/")
      ) {
        return;
      }

      let pathname = currentRaw;
      if (pathname.toLowerCase().startsWith("/shopease")) {
        pathname = pathname.slice("/shopease".length) || "/";
      }
      const isTestPath = pathname.startsWith("/test");
      if (isTestPath) {
        pathname = pathname.replace(/^\/test/, "") || "/";
      }

      const staffMatch = pathname.match(/^\/(admin|agent|supervisor|crm)(?:\/|$)/);
      if (staffMatch) {
        if (!isStaff) {
          // Strict Role Isolation: Customer accounts cannot access staff admin portal
          window.history.replaceState({ panel: "customer", view: customerView }, document.title, getCustomerPath(customerView));
          return;
        }
        const matchedPrefix = staffMatch[1];
        const rawSub = pathname.slice(matchedPrefix.length + 1).replace(/^\/+/, "").split("/")[0];
        const sub: AdminTab =
          !rawSub ? "dashboard" :
          rawSub === "voice" ? "calls" :
          rawSub === "conversations" ? "ai_conversations" :
          rawSub === "catalogue" ? "products" :
          (rawSub as AdminTab);
        if (
          sub &&
          [
            "dashboard",
            "inbox",
            "tickets",
            "customers",
            "ai_conversations",
            "orders",
            "returns",
            "products",
            "knowledge",
            "analytics",
            "calls",
            "settings",
          ].includes(sub)
        ) {
          setAdminTab(sub);
        }
      } else if (pathname.startsWith("/customer")) {
        if (isStaff) {
          // Strict Role Isolation: Staff accounts stay in their operational admin portal
          window.history.replaceState({ panel: "admin", tab: adminTab }, document.title, getAdminPath(adminTab));
          return;
        }
        const rawSub = pathname.replace(/^\/customer\/?/, "").split("/")[0];
        let sub: CustomerViewType = "home";
        if (rawSub === "assistant" || rawSub === "ai-assistant") {
          sub = "assistant";
        } else if (rawSub === "products" || rawSub === "catalogue") {
          sub = "products";
        } else if (rawSub === "cart") {
          sub = "cart";
        } else if (rawSub === "design-system") {
          sub = "design-system";
        } else if (rawSub === "knowledge" || rawSub === "policies") {
          sub = "knowledge";
        } else if (
          [
            "orders",
            "track",
            "returns",
            "dashboard",
            "support",
            "profile",
            "cart",
          ].includes(rawSub)
        ) {
          sub = rawSub as CustomerViewType;
        }

        const privateViews: CustomerViewType[] = ["orders", "dashboard", "profile", "returns", "track", "support"];
        if (!user && privateViews.includes(sub)) {
          // Visitor accessing private customer views directly without login -> rewrite to login
          const target = isTestMode ? "/ShopEase/test/login" : "/ShopEase/login";
          if (window.location.pathname !== target) {
            window.history.replaceState({ panel: "customer", view: "home" }, document.title, target);
          }
          setCustomerView("home");
          return;
        }

        setCustomerView(sub);
      } else if (pathname === "/cart" || pathname.startsWith("/cart/")) {
        setCustomerView("cart");
      } else if (
        !isTestPath &&
        (pathname === "/shopease" ||
          pathname.startsWith("/shopease/") ||
          pathname === "/shopname" ||
          pathname.startsWith("/shopname/"))
      ) {
        setCustomerView("home");
      } else if (pathname === "/" || pathname === "") {
        // Root / or empty: STOREFRONT LANDING PAGE!
        if (!user || isTestMode) {
          const target = isTestMode ? "/ShopEase/test/login" : "/ShopEase";
          if (window.location.pathname !== target && window.location.pathname !== "/ShopEase") {
            window.history.replaceState({ panel: "customer", view: "home" }, document.title, target);
          }
        }
        setCustomerView("home");
      }
    };

    parseUrlRoute();
    window.addEventListener("popstate", parseUrlRoute);
    return () => window.removeEventListener("popstate", parseUrlRoute);
  }, [isStaff, isTestMode, customerView, adminTab]);

  // 2. Role synchronization with address bar
  useEffect(() => {
    if (user) {
      if (isStaff) {
        const target = getAdminPath(adminTab);
        if (window.location.pathname !== target) {
          window.history.replaceState({ panel: "admin", tab: adminTab }, document.title, target);
        }
      } else {
        const target = getCustomerPath(customerView);
        if (window.location.pathname !== target) {
          window.history.replaceState({ panel: "customer", view: customerView }, document.title, target);
        }
      }
    }
  }, [user?.role, user?.id]);

  // Customer Panel State (Search, Filters, Cart & AI Drawer)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [minDiscount, setMinDiscount] = useState(0);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("shopease_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState(false);
  const [isVoiceCallAutoStart, setIsVoiceCallAutoStart] = useState(false);
  const [aiChatQuery, setAiChatQuery] = useState<string | undefined>(undefined);
  const [authPromptModal, setAuthPromptModal] = useState<{
    isOpen: boolean;
    mode: "checkout" | "ai";
  }>({ isOpen: false, mode: "checkout" });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Admin Panel State (Sidebar Drawer)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Core Data: Instant fallback catalog for sub-second FCP & LCP
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const cached = localStorage.getItem("shopease_cached_products");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_PRODUCTS;
  });
  const [productsLoading, setProductsLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [, setOrdersLoading] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [, setTicketsLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Raise Ticket Modal State
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [isClosingTicketModal, setIsClosingTicketModal] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newCategory, setNewCategory] = useState<TicketCategory>("order_issue");
  const [newPriority, setNewPriority] = useState<TicketPriority>("medium");
  const [newOrderId, setNewOrderId] = useState("");
  const [newInitialMsg, setNewInitialMsg] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  const handleCloseTicketModal = () => {
    setIsClosingTicketModal(true);
    setTimeout(() => {
      setShowNewTicketModal(false);
      setIsClosingTicketModal(false);
    }, 440);
  };

  // Real-time Notification Management
  const { unreadCount } = useNotifications();
  const [isAdminNotificationsOpen, setIsAdminNotificationsOpen] = useState(false);
  const [isAdminProfileCardOpen, setIsAdminProfileCardOpen] = useState(false);

  const handleNotificationAction = (item: NotificationItem) => {
    setIsAdminNotificationsOpen(false);
    if (!item.linkAction) return;

    if (isStaff) {
      if (item.linkAction.adminTab) {
        handleSetAdminTab(item.linkAction.adminTab as AdminTab);
      }
    } else {
      if (item.linkAction.ticketId) {
        handleOpenTicketChat(item.linkAction.ticketId);
      } else if (item.linkAction.view) {
        handleSetCustomerView(item.linkAction.view as CustomerViewType);
      }
    }
  };

  // Customer Live Ticket Chat Modal State
  const [chatTicket, setChatTicket] = useState<Ticket | null>(null);
  const [isTicketChatOpen, setIsTicketChatOpen] = useState(false);

  const handleOpenTicketChat = (ticketOrId: Ticket | string) => {
    if (typeof ticketOrId === "object" && ticketOrId) {
      setChatTicket(ticketOrId);
      setIsTicketChatOpen(true);
    } else if (typeof ticketOrId === "string") {
      const found = tickets.find(
        (t) => t._id === ticketOrId || t.ticketNumber === ticketOrId
      );
      if (found) {
        setChatTicket(found);
        setIsTicketChatOpen(true);
      } else {
        api.tickets
          .getById(ticketOrId)
          .then((res) => {
            if (res.ticket) {
              setChatTicket(res.ticket);
              setIsTicketChatOpen(true);
            }
          })
          .catch((err) => console.error("Ticket lookup error", err));
      }
    }
  };

  // Sync Cart to localStorage
  useEffect(() => {
    localStorage.setItem("shopease_cart", JSON.stringify(cart));
  }, [cart]);

  // Fetch guards to prevent duplicate network chains
  const productsLoadingRef = React.useRef(false);
  const ordersLoadingRef = React.useRef(false);
  const ticketsLoadingRef = React.useRef(false);

  // Load Products (with background caching for subsequent instant loads)
  const loadProducts = async () => {
    if (productsLoadingRef.current) return;
    productsLoadingRef.current = true;
    setProductsLoading(true);
    try {
      const firstPage = await api.products.list({ page: 1, limit: 50 });
      const remainingPages = await Promise.all(
        Array.from(
          { length: Math.max(firstPage.data.pagination.pages - 1, 0) },
          (_, index) => api.products.list({ page: index + 2, limit: 50 })
        )
      );
      const allProducts = [
        ...firstPage.data.products,
        ...remainingPages.flatMap((page) => page.data.products),
      ];

      if (allProducts.length) {
        setProducts(allProducts);
        try {
          localStorage.setItem("shopease_cached_products", JSON.stringify(allProducts));
        } catch {}
      }
    } catch (err) {
      console.error("Failed to load products", err);
    } finally {
      productsLoadingRef.current = false;
      setProductsLoading(false);
    }
  };

  // Load Orders
  const loadOrders = async () => {
    if (!user) return;
    if (ordersLoadingRef.current) return;
    ordersLoadingRef.current = true;
    setOrdersLoading(true);
    try {
      if (isStaff && panelMode === "admin") {
        const res = await api.orders.getAllOrders();
        setOrders(res.data.orders);
      } else {
        const res = await api.orders.getMyOrders();
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      ordersLoadingRef.current = false;
      setOrdersLoading(false);
    }
  };

  // Load Tickets
  const loadTickets = async () => {
    if (!user) return;
    if (ticketsLoadingRef.current) return;
    ticketsLoadingRef.current = true;
    setTicketsLoading(true);
    try {
      if (isStaff && panelMode === "admin") {
        const res = await api.tickets.getStaffTickets();
        setTickets(res.data.tickets);
      } else {
        const res = await api.tickets.getMyTickets();
        setTickets(res.data.tickets);
      }
    } catch (err) {
      console.error("Failed to load tickets", err);
    } finally {
      ticketsLoadingRef.current = false;
      setTicketsLoading(false);
    }
  };

  // Priority 1: Load Products immediately for instant storefront LCP
  useEffect(() => {
    loadProducts();
  }, []);

  // Priority 2: Fetch Orders & Tickets contextually only when viewing respective screens
  useEffect(() => {
    if (panelMode === "admin" || ["orders", "track", "returns", "dashboard"].includes(customerView)) {
      loadOrders();
    }
  }, [panelMode, customerView]);

  useEffect(() => {
    if (panelMode === "admin" || ["support", "dashboard"].includes(customerView)) {
      loadTickets();
    }
  }, [panelMode, customerView]);

  // Cart Handlers
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product._id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  };

  const handleClearCart = () => setCart([]);

  const handleOpenAi = (query?: string) => {
    if (query) {
      setAiChatQuery(query);
    }
    setIsAiChatOpen(true);
  };

  const handleOpenAiWithContext = (prompt: string) => {
    setAiChatQuery(prompt);
    setIsAiChatOpen(true);
  };

  const handleStartVoiceCall = () => {
    setIsVoiceCallAutoStart(true);
    setIsAiChatOpen(true);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSubmitting(true);
    try {
      const res = await api.tickets.create({
        subject: newSubject,
        category: newCategory,
        priority: newPriority,
        orderId: newOrderId || undefined,
        initialMessage: newInitialMsg || undefined,
      });

      setShowNewTicketModal(false);
      setNewSubject("");
      setNewOrderId("");
      setNewInitialMsg("");
      loadTickets();

      // Open AI chat or show confirmation
      handleOpenAiWithContext(
        `I just created ticket ${res.ticket.ticketNumber} regarding: "${res.ticket.subject}". Can you help resolve this?`
      );
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to create ticket");
    } finally {
      setTicketSubmitting(false);
    }
  };

  // Filter Products for Customer View
  const categoriesList = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  );

  const handleResetCustomerFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setPriceRange("all");
    setMinRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setSortBy("featured");
  };

  const filteredProducts = products
    .filter((p) => {
      const matchesCategory =
        selectedCategory.toLowerCase() === "all" ||
        p.category.toLowerCase() === selectedCategory.toLowerCase() ||
        (p.tags ?? []).some(
          (tag) => tag.toLowerCase() === selectedCategory.toLowerCase()
        );
      const matchesSearch =
        searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStock = inStockOnly ? p.stock > 0 : true;

      let matchesPrice = true;
      if (priceRange === "under_2000") matchesPrice = p.price < 2000;
      else if (priceRange === "2000_5000") matchesPrice = p.price >= 2000 && p.price <= 5000;
      else if (priceRange === "5000_10000") matchesPrice = p.price > 5000 && p.price <= 10000;
      else if (priceRange === "above_10000") matchesPrice = p.price > 10000;

      const matchesRating = minRating > 0 ? (p.rating || 4.5) >= minRating : true;

      let matchesDiscount = true;
      if (minDiscount > 0) {
        const enh = getProductEnhancement(p.sku);
        const orig = p.originalPrice || enh.originalPrice;
        const disc = orig ? Math.round(((orig - p.price) / orig) * 100) : 0;
        matchesDiscount = disc >= minDiscount;
      }

      return matchesCategory && matchesSearch && matchesStock && matchesPrice && matchesRating && matchesDiscount;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "rating_desc") return (b.rating || 0) - (a.rating || 0);
      if (sortBy === "discount_desc") {
        const discA = ((getProductEnhancement(a.sku).originalPrice - a.price) / getProductEnhancement(a.sku).originalPrice) * 100;
        const discB = ((getProductEnhancement(b.sku).originalPrice - b.price) / getProductEnhancement(b.sku).originalPrice) * 100;
        return discB - discA;
      }
      return 0;
    });

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${t.shell}`}>
      {/* ===================================================================
          PANEL A: CUSTOMER STOREFRONT PANEL (Full Width, No Sidebar)
          =================================================================== */}
      {panelMode === "customer" && (
        <div className="flex flex-col min-h-screen h-screen overflow-hidden">
          {customerView === "home" || customerView === "design-system" ? (
            <StorefrontHeader
              user={
                user
                  ? {
                      name: user.name,
                      email: user.email,
                      initials: getInitials(user.name, "HA"),
                      deliveryPin: "560102",
                      deliveryCity: "Bengaluru",
                    }
                  : MOCK_USER
              }
              isAuthenticated={Boolean(user)}
              cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
              cartBounceTrigger={cartBounceTrigger}
              activeNav={activeStorefrontNav}
              onSelectNav={(dept) => {
                setActiveStorefrontNav(dept);
                if (dept === "home") {
                  handleSetCustomerView("home");
                }
              }}
              onSelectCategoryQuery={(query, deptId) => {
                if (deptId) setActiveStorefrontNav(deptId);
                setSearchQuery(query === "all" || query === "deals" ? "" : query);
                setSelectedCategory("all");
                handleSetCustomerView("products");
              }}
              onSelectProduct={(sp: StorefrontProduct) => {
                const matched = products.find(
                  (p) => p.name.toLowerCase() === sp.name.toLowerCase()
                ) || {
                  _id: sp.id,
                  sku: sp.sku,
                  name: sp.name,
                  category: sp.category,
                  price: sp.price,
                  originalPrice: sp.originalPrice,
                  description: sp.description,
                  stock: 20,
                  active: true,
                };
                setSelectedProduct(matched);
              }}
              onOpenCart={() => handleSetCustomerView("cart")}
              onOpenWishlist={() => handleSetCustomerView("products")}
              onNavigateAccount={(target) => {
                if (target === "login") {
                  const loginPath = isTestMode ? "/ShopEase/test/login" : "/ShopEase/login";
                  window.history.pushState({}, document.title, loginPath);
                  window.dispatchEvent(new PopStateEvent("popstate"));
                  return;
                }
                handleSetCustomerView(target);
              }}
              onSignOut={async () => {
                await logout();
                const loginPath = isTestMode ? "/ShopEase/test/login" : "/ShopEase/login";
                window.history.pushState({}, document.title, loginPath);
                window.dispatchEvent(new PopStateEvent("popstate"));
              }}
            />
          ) : (
            <CustomerNavbar
              cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
              onOpenCart={() => handleSetCustomerView("cart")}
              activeView={customerView}
              setActiveView={handleSetCustomerView}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              categories={categoriesList}
              onOpenAiChat={() => {
                setIsVoiceCallAutoStart(false);
                handleOpenAi();
              }}
              onOpenVoiceCall={handleStartVoiceCall}
              onOpenTicketChat={handleOpenTicketChat}
            />
          )}

          {/* Main Customer Content Scroll Container */}
          <main className={`flex-1 w-full ${customerView === "assistant" ? "overflow-hidden flex flex-col min-h-0" : "overflow-y-auto"}`}>
            {customerView === "home" && (
              <div key="home" className="animate-view-fade-in">
                <StorefrontHome
                  cartProductIds={cart.map((c) => c.product._id)}
                  onAddToCart={(sp: StorefrontProduct, sourceRect?: DOMRect) => {
                    const matched = products.find(
                      (p) => p.name.toLowerCase() === sp.name.toLowerCase()
                    ) || {
                      _id: sp.id,
                      sku: sp.sku,
                      name: sp.name,
                      category: sp.category,
                      price: sp.price,
                      originalPrice: sp.originalPrice,
                      description: sp.description,
                      stock: 20,
                      active: true,
                    };
                    if (sourceRect) {
                      triggerFlyToCart(
                        sourceRect.left + sourceRect.width / 2,
                        sourceRect.top + sourceRect.height / 2,
                        getProductEnhancement(matched.sku).image
                      );
                    }
                    handleAddToCart(matched, 1);
                    setCartBounceTrigger((c) => c + 1);
                  }}
                  onGoToCart={() => handleSetCustomerView("cart")}
                  onOpenProduct={(sp: StorefrontProduct) => {
                    const matched = products.find(
                      (p) => p.name.toLowerCase() === sp.name.toLowerCase()
                    ) || {
                      _id: sp.id,
                      sku: sp.sku,
                      name: sp.name,
                      category: sp.category,
                      price: sp.price,
                      originalPrice: sp.originalPrice,
                      description: sp.description,
                      stock: 20,
                      active: true,
                    };
                    setSelectedProduct(matched);
                  }}
                  onSelectCategory={(query, deptId) => {
                    if (deptId) setActiveStorefrontNav(deptId);
                    setSearchQuery(query === "all" || query === "deals" ? "" : query);
                    setSelectedCategory("all");
                    handleSetCustomerView("products");
                  }}
                  onOpenAllCategories={() => handleSetCustomerView("products")}
                  onOpenAssistant={() => {
                    setIsVoiceCallAutoStart(false);
                    handleOpenAi();
                  }}
                  onOpenDesignSystem={() => handleSetCustomerView("design-system")}
                />
              </div>
            )}

            {customerView === "design-system" && (
              <div key="design-system" className="animate-view-fade-in">
                <DesignSystemView
                  onBackHome={() => handleSetCustomerView("home")}
                />
              </div>
            )}

            {customerView === "products" && (
              <div key="products" className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-32 animate-view-fade-in">
                <div id="products-grid" className="pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black tracking-tight animate-text-reveal">
                        Featured Products & Catalogue
                      </h2>
                      <p className="text-xs opacity-65 animate-text-reveal">
                        High-performance smart gadgets, active noise-cancelling audio & fast accessories.
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full opacity-80 border w-fit">
                      {filteredProducts.length} Products Available
                    </span>
                  </div>

                  <React.Suspense fallback={<div className="h-14 rounded-2xl bg-current/5 animate-pulse my-2" />}>
                    <CategoryFilter
                      categories={categoriesList}
                      selectedCategory={selectedCategory}
                      onSelectCategory={setSelectedCategory}
                      sortBy={sortBy}
                      onSortChange={setSortBy}
                      inStockOnly={inStockOnly}
                      onToggleInStock={setInStockOnly}
                      priceRange={priceRange}
                      onSelectPriceRange={setPriceRange}
                      minRating={minRating}
                      onSelectMinRating={setMinRating}
                      minDiscount={minDiscount}
                      onSelectMinDiscount={setMinDiscount}
                      onResetFilters={handleResetCustomerFilters}
                    />
                  </React.Suspense>

                  {/* Products Grid */}
                  {productsLoading ? (
                    <div className="py-20 text-center text-xs opacity-60">
                      Loading store products...
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className={`py-16 text-center rounded-3xl border space-y-3 ${t.cardMuted} ${t.divider} animate-card-glide-in`}>
                      <Package className="w-10 h-10 mx-auto opacity-30" />
                      <div className="text-sm font-bold">No products match your active filters.</div>
                      <p className="text-xs opacity-70">Try loosening your price, discount, or rating criteria.</p>
                      <button
                        type="button"
                        onClick={handleResetCustomerFilters}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition ${t.primaryButton}`}
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div key={selectedCategory} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                      {filteredProducts.map((prod) => (
                        <ScrollReveal key={prod._id}>
                          <ProductCard
                            product={prod}
                            onAddToCart={(p) => handleAddToCart(p, 1)}
                            onOpenDetails={setSelectedProduct}
                            onAskAiAboutProduct={(p) =>
                              handleOpenAiWithContext(
                                `Tell me about ${p.name} (SKU: ${p.sku}) - price ₹${p.price}, stock availability, warranty and returns policy.`
                              )
                            }
                            isAdded={cart.some((c) => c.product._id === prod._id)}
                          />
                        </ScrollReveal>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <React.Suspense fallback={<ViewLoader />}>
              {customerView === "dashboard" && (
                <div key="dashboard" className="animate-view-fade-in min-h-full">
                  <CustomerDashboard
                    initialTab="overview"
                    onOpenAiWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                    onRaiseTicket={() => setShowNewTicketModal(true)}
                    onOpenTicketInChat={handleOpenTicketChat}
                    onAskAiAboutPolicy={(query) => handleOpenAiWithContext(query)}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                  />
                </div>
              )}
            </React.Suspense>

            <React.Suspense fallback={<ViewLoader />}>
              {customerView === "orders" && (
                <div key="orders" className="animate-view-fade-in min-h-full">
                  <CustomerDashboard
                    initialTab="orders"
                    onOpenAiWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                    onRaiseTicket={() => setShowNewTicketModal(true)}
                    onOpenTicketInChat={handleOpenTicketChat}
                    onAskAiAboutPolicy={(query) => handleOpenAiWithContext(query)}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                  />
                </div>
              )}

              {customerView === "track" && (
                <div key="track" className="animate-view-fade-in min-h-full">
                  <TrackOrderView
                    orders={orders}
                    onAskAiAboutOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                  />
                </div>
              )}

              {customerView === "assistant" && (
                <div key="assistant" className="animate-view-fade-in flex-1 flex flex-col min-h-0">
                  <AiAssistantView
                    orders={orders}
                    initialQuery={aiChatQuery}
                    onAddToCart={(prod) => handleAddToCart(prod, 1)}
                    onOpenTicketModal={handleOpenTicketChat}
                    onOpenVoiceCall={() => {
                      setIsVoiceCallAutoStart(true);
                      setIsAiChatOpen(true);
                    }}
                  />
                </div>
              )}

              {customerView === "returns" && (
                <div key="returns" className="animate-view-fade-in min-h-full">
                  <ReturnsRefundsView
                    orders={orders}
                    onOpenAiWithReturnQuery={(query) => handleOpenAiWithContext(query)}
                  />
                </div>
              )}

              {customerView === "support" && (
                <div key="support" className="animate-view-fade-in min-h-full">
                  <CustomerDashboard
                    initialTab="tickets"
                    onOpenAiWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                    onRaiseTicket={() => setShowNewTicketModal(true)}
                    onOpenTicketInChat={handleOpenTicketChat}
                    onAskAiAboutPolicy={(query) => handleOpenAiWithContext(query)}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                  />
                </div>
              )}

              {customerView === "knowledge" && (
                <div key="knowledge" className="animate-view-fade-in min-h-full">
                  <CustomerDashboard
                    initialTab="knowledge"
                    onOpenAiWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                    onRaiseTicket={() => setShowNewTicketModal(true)}
                    onOpenTicketInChat={handleOpenTicketChat}
                    onAskAiAboutPolicy={(query) => handleOpenAiWithContext(query)}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                  />
                </div>
              )}

              {customerView === "profile" && (
                <div key="profile" className="animate-view-fade-in min-h-full">
                  <CustomerDashboard
                    initialTab="profile"
                    onOpenAiWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my order ${orderNum} right now?`)
                    }
                    onRaiseTicket={() => setShowNewTicketModal(true)}
                    onOpenTicketInChat={handleOpenTicketChat}
                    onAskAiAboutPolicy={(query) => handleOpenAiWithContext(query)}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                  />
                </div>
              )}

              {customerView === "cart" && (
                <div key="cart" className="animate-view-fade-in min-h-full">
                  <CustomerCartView
                    cart={cart}
                    onUpdateQuantity={handleUpdateCartQuantity}
                    onRemoveItem={handleRemoveCartItem}
                    onClearCart={handleClearCart}
                    onNavigateToView={(view) => handleSetCustomerView(view)}
                    onOrderCreated={() => {
                      loadOrders();
                      loadProducts();
                    }}
                    onOpenAiChatWithOrder={(orderNum) =>
                      handleOpenAiWithContext(`Where is my new order ${orderNum} right now?`)
                    }
                  />
                </div>
              )}
            </React.Suspense>
              {/* Customer Footer (hidden on AI Assistant, Home, and Design System views) */}
              {customerView !== "assistant" &&
                customerView !== "home" &&
                customerView !== "design-system" && (
                <CustomerFooter
                  onNavigateToView={handleSetCustomerView}
                  onOpenVoiceCall={handleStartVoiceCall}
                  onOpenAiChat={() => handleOpenAi()}
                />
              )}
            </main>

            {/* Product Details Modal with AI Contextual Q&A */}
            <React.Suspense fallback={null}>
              {selectedProduct && (
                <ProductDetailsModal
                  product={selectedProduct}
                  onClose={() => setSelectedProduct(null)}
                  onAddToCart={handleAddToCart}
                  onBuyNow={(prod, qty) => {
                    handleAddToCart(prod, qty);
                    handleSetCustomerView("cart");
                  }}
                  onAskAi={handleOpenAiWithContext}
                />
              )}
            </React.Suspense>

            {/* Cart Drawer */}
            <React.Suspense fallback={null}>
              {isCartOpen && (
                <CartDrawer
                  isOpen={isCartOpen}
                  onClose={() => setIsCartOpen(false)}
                  cart={cart}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onRemoveItem={handleRemoveCartItem}
                  onClearCart={handleClearCart}
                  onOrderCreated={() => {
                    loadOrders();
                    loadProducts();
                  }}
                  onOpenAiChatWithOrder={(orderNum) =>
                    handleOpenAiWithContext(`Where is my new order ${orderNum} right now?`)
                  }
                />
              )}
            </React.Suspense>

            {/* Floating AI Chat Assistant & Voice Call Launcher */}
            <React.Suspense fallback={null}>
              <FloatingAiChat
                isOpen={isAiChatOpen}
                onToggle={() => {
                  setIsAiChatOpen(!isAiChatOpen);
                  if (isAiChatOpen) {
                    setIsVoiceCallAutoStart(false);
                  }
                }}
                autoStartCall={isVoiceCallAutoStart}
                initialQuery={aiChatQuery}
                onAddToCart={(prod) => handleAddToCart(prod, 1)}
                onOpenTicketModal={handleOpenTicketChat}
                hideLauncher={
                  customerView === "assistant" ||
                  customerView === "home" ||
                  customerView === "design-system"
                }
              />
            </React.Suspense>
        </div>
      )}

      {/* ===================================================================
          PANEL B: ADMIN & SUPPORT OPERATIONS PANEL
          =================================================================== */}
      {panelMode === "admin" && (
        <div className="flex h-screen overflow-hidden">
          {/* Admin Sidebar Navigation */}
          <React.Suspense fallback={<div className="w-20 md:w-64 h-full bg-current/5" />}>
            <AdminSidebar
              activeTab={adminTab}
              setActiveTab={handleSetAdminTab}
              ticketCount={tickets.filter((t) => t.status === "open").length}
              orderCount={orders.length}
              isOpenMobile={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          </React.Suspense>

          {/* Admin Workspace Content View */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* Modern High-Density Admin Header */}
            <header
              className={`h-13 border-b px-4 sm:px-6 flex items-center justify-between shrink-0 transition-colors relative z-40 overflow-visible ${
                t.isDark
                  ? "bg-[#0c0b08]/95 border-amber-500/25 text-[#f5f4ef]"
                  : "bg-white/95 border-[#E5E1D8] text-[#18181B] shadow-xs"
              } ${t.divider}`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  className="md:hidden p-1.5 rounded-lg border opacity-80 hover:opacity-100"
                  title="Open Navigation Menu"
                >
                  <Menu className="w-4 h-4" />
                </button>

                {/* Sleek Breadcrumb Navigation (matching reference Image 1) */}
                <nav className="flex items-center gap-2 text-xs font-medium">
                  <span
                    className="opacity-60 hover:opacity-100 transition cursor-pointer"
                    onClick={() => handleSetAdminTab("dashboard")}
                  >
                    {user?.role === "agent"
                      ? "Support CRM"
                      : user?.role === "supervisor"
                      ? "Supervisor CRM"
                      : "Admin CRM"}
                  </span>
                  <span className="opacity-40">/</span>
                  <span className={`font-bold capitalize flex items-center gap-1.5 ${t.accentText}`}>
                    {adminTab}
                  </span>
                  <span className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${t.badgeHighlight}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="uppercase">{user?.role}</span>
                  </span>
                </nav>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Staff Real-time Notification Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAdminNotificationsOpen(!isAdminNotificationsOpen)}
                    aria-label={`Staff Notifications (${unreadCount} unread)`}
                    title="Staff Real-time Alerts"
                    className={`relative p-2 rounded-lg flex items-center justify-center transition shrink-0 border ${
                      isAdminNotificationsOpen ? t.primaryButton : t.secondaryButton
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] rounded-full text-[9px] font-black flex items-center justify-center px-1 bg-amber-500 text-stone-950 shadow-sm animate-pulse">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>

                  <NotificationDropdown
                    isOpen={isAdminNotificationsOpen}
                    onClose={() => setIsAdminNotificationsOpen(false)}
                    onActionClick={handleNotificationAction}
                  />
                </div>

                {/* Staff User Avatar & Crextio Profile Card Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAdminProfileCardOpen((prev) => !prev)}
                    aria-label="Open Staff Profile Card"
                    title="Open Staff Profile Card"
                    className={`p-1 rounded-full border transition flex items-center justify-center shrink-0 ${
                      isAdminProfileCardOpen ? "ring-2 ring-amber-400 border-amber-400" : ""
                    } ${t.secondaryButton}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full font-black text-[11px] flex items-center justify-center shadow-xs transition ${
                        t.isDark
                          ? "bg-[#23221e] text-[#f5e7bf]"
                          : "bg-[#18181B] text-[#F5C542]"
                      }`}
                    >
                      {getInitials(user?.name, "ST")}
                    </div>
                  </button>

                  <HeaderProfileCard
                    isOpen={isAdminProfileCardOpen}
                    onClose={() => setIsAdminProfileCardOpen(false)}
                    onNavigateToProfile={() => handleSetAdminTab("settings")}
                  />
                </div>
              </div>
            </header>

            {/* Dynamic Admin Body View */}
            <div className="flex-1 overflow-hidden">
              <React.Suspense fallback={<ViewLoader />}>
                {adminTab === "dashboard" && (
                  <AdminDashboard
                    orders={orders}
                    tickets={tickets}
                    products={products}
                    onNavigateToTab={handleSetAdminTab}
                  />
                )}

                {adminTab === "inbox" && (
                  <CrmInboxView
                    tickets={tickets}
                    orders={orders}
                    onRefreshTickets={loadTickets}
                  />
                )}

                {adminTab === "tickets" && (
                  <TicketQueueView
                    tickets={tickets}
                    onRefreshTickets={loadTickets}
                    selectedTicket={selectedTicket}
                    onSelectTicket={setSelectedTicket}
                  />
                )}

                {adminTab === "customers" && (
                  <CrmCustomersView
                    orders={orders}
                    tickets={tickets}
                  />
                )}

                {adminTab === "ai_conversations" && (
                  <CrmAiConversationsView />
                )}

                {adminTab === "orders" && (
                  <OrderRegistryView
                    orders={orders}
                    onRefreshOrders={loadOrders}
                  />
                )}

                {adminTab === "returns" && (
                  <CrmReturnsRefundsView />
                )}

                {adminTab === "products" && (
                  <div className="p-6 space-y-4 max-w-7xl mx-auto overflow-y-auto h-full">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold flex items-center gap-2">
                          <Package className={`w-5 h-5 ${t.accentText}`} />
                          <span>Product Store Inventory</span>
                        </h2>
                        <p className="text-xs opacity-75">
                          Manage active store SKUs, prices, categories, and warehouse inventory.
                        </p>
                      </div>
                      <button
                        onClick={loadProducts}
                        className={`text-xs font-bold hover:underline ${t.accentText}`}
                      >
                        Refresh Inventory
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {products.map((p) => {
                        const enh = p.sku ? getProductEnhancement(p.sku) : null;
                        return (
                          <div
                            key={p._id}
                            className={`p-4 rounded-2xl border flex flex-col justify-between overflow-hidden ${t.card}`}
                          >
                            {enh && (
                              <div className="relative -mx-4 -mt-4 mb-3 h-36 bg-black/10 overflow-hidden">
                                <img
                                  src={enh.image}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                                {enh.badge && (
                                  <span
                                    className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm ${t.badgeHighlight}`}
                                  >
                                    {enh.badge}
                                  </span>
                                )}
                              </div>
                            )}
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-mono text-[10px] opacity-60">{p.sku}</span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.badgeHighlight}`}>
                                  {p.category}
                                </span>
                              </div>
                              <h4 className="font-bold text-sm mb-1">{p.name}</h4>
                              <p className="text-xs opacity-70 line-clamp-2 mb-3">{p.description}</p>
                            </div>
                            <div className="pt-2 border-t border-current/10 flex items-center justify-between">
                              <span className={`font-extrabold text-sm ${t.accentText}`}>
                                ₹{p.price.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[11px] font-semibold opacity-80">
                                Stock: {p.stock}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {adminTab === "knowledge" && <KnowledgeBaseView />}

                {adminTab === "analytics" && (
                  <CrmAnalyticsView
                    orders={orders}
                    tickets={tickets}
                  />
                )}

                {adminTab === "calls" && <TelephonyVoiceView />}

                {adminTab === "settings" && <CrmSettingsView />}
              </React.Suspense>
            </div>
          </main>
        </div>
      )}

      {/* Customer Raise Ticket Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={handleCloseTicketModal}
            className={`fixed inset-0 bg-black/80 backdrop-blur-md ${isClosingTicketModal ? "animate-backdrop-out" : "animate-backdrop-in"}`}
          />
          <div
            className={`relative z-10 w-full max-w-md rounded-3xl p-6 sm:p-7 border shadow-2xl space-y-4 glossy-specular overflow-hidden ${
              isClosingTicketModal ? "animate-popup-top-out" : "animate-popup-top-in"
            } ${t.card}`}
          >
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-500" />
              <span>Raise Support Ticket</span>
            </h3>

            <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1 opacity-80">Subject / Issue Summary</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Defective wireless headphone / Return request"
                  className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${t.input}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1 opacity-80">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                    className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${t.input}`}
                  >
                    <option value="order_issue">Order Issue</option>
                    <option value="product_inquiry">Product Inquiry</option>
                    <option value="return_request">Return Request</option>
                    <option value="general">General</option>
                    <option value="complaint">Complaint</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1 opacity-80">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TicketPriority)}
                    className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${t.input}`}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">Order Number (Optional)</label>
                <input
                  type="text"
                  value={newOrderId}
                  onChange={(e) => setNewOrderId(e.target.value)}
                  placeholder="e.g. ORD-1001"
                  className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${t.input}`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">Initial Message</label>
                <textarea
                  rows={3}
                  value={newInitialMsg}
                  onChange={(e) => setNewInitialMsg(e.target.value)}
                  placeholder="Describe your issue in detail..."
                  className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${t.input}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseTicketModal}
                  className="px-3 py-2 rounded-xl opacity-70 hover:opacity-100 hover:bg-current/10 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ticketSubmitting}
                  className={`px-4 py-2 rounded-xl font-bold transition hover:scale-105 active:scale-95 ${t.primaryButton}`}
                >
                  {ticketSubmitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Live Ticket Chat Modal with Agent */}
      <React.Suspense fallback={null}>
        {isTicketChatOpen && (
          <CustomerTicketChatModal
            ticket={chatTicket}
            isOpen={isTicketChatOpen}
            onClose={() => setIsTicketChatOpen(false)}
            onTicketUpdated={loadTickets}
          />
        )}
      </React.Suspense>

      {/* Real-time Floating Toast Alert Notifications Stack */}
      <ToastContainer onActionClick={handleNotificationAction} />

      {/* Dynamic Flying Product Animation towards Cart */}
      <FlyToCartAnimation />

      {/* Global Auth Prompt Modal (For Unauthenticated AI or Checkout Actions) */}
      <AuthPromptModal
        isOpen={authPromptModal.isOpen}
        onClose={() => setAuthPromptModal((prev) => ({ ...prev, isOpen: false }))}
        mode={authPromptModal.mode}
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
        cartTotal={cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0)}
      />
    </div>
  );
};

/* =========================================================================
   3. ROOT EXPORT WITH PROVIDERS
   ========================================================================= */
export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

/* =========================================================================
   STRICT CANONICAL ROUTE CLASSIFIER & SECURITY GATEKEEPER
   Strictly whitelists allowed routes. Unregistered routes result in 404.
   ========================================================================= */
export type RouteClassification = {
  isValid: boolean;
  type:
    | "superadmin"
    | "login"
    | "test_login"
    | "landing"
    | "test_landing"
    | "customer"
    | "test_customer"
    | "admin"
    | "test_admin"
    | "invalid";
  isTest: boolean;
  isPrivateCustomer: boolean;
  cleanPath: string;
};

export function classifyRoute(rawPath: string): RouteClassification {
  let path = (rawPath || "").trim();
  // Strip query and hash
  path = path.split("?")[0].split("#")[0];
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }

  const lower = path.toLowerCase();

  // 1. Dedicated SuperAdmin Route (24/7 Access, Immune to Maintenance)
  if (
    lower === "/superadmin" ||
    lower.startsWith("/superadmin/") ||
    lower === "/shopease/superadmin" ||
    lower.startsWith("/shopease/superadmin/")
  ) {
    return {
      isValid: true,
      type: "superadmin",
      isTest: false,
      isPrivateCustomer: false,
      cleanPath: "/ShopEase/superadmin",
    };
  }

  // 3. Normalize prefix (/ShopEase or /shopname)
  let stripped = lower;
  if (stripped.startsWith("/shopease")) {
    stripped = stripped.slice("/shopease".length) || "/";
  } else if (stripped.startsWith("/shopname")) {
    stripped = stripped.slice("/shopname".length) || "/";
  }

  // Check test prefix
  const isTest = stripped.startsWith("/test");
  if (isTest) {
    stripped = stripped.replace(/^\/test/, "") || "/";
  }

  // Root / Storefront Landing
  if (stripped === "/" || stripped === "") {
    return {
      isValid: true,
      type: isTest ? "test_landing" : "landing",
      isTest,
      isPrivateCustomer: false,
      cleanPath: isTest ? "/ShopEase/test" : "/ShopEase",
    };
  }

  // Unified Login
  if (stripped === "/login") {
    return {
      isValid: true,
      type: isTest ? "test_login" : "login",
      isTest,
      isPrivateCustomer: false,
      cleanPath: isTest ? "/ShopEase/test/login" : "/ShopEase/login",
    };
  }

  // Customer routes
  const validCustomerSubviews = [
    "home",
    "products",
    "catalogue",
    "cart",
    "assistant",
    "ai-assistant",
    "knowledge",
    "policies",
    "orders",
    "track",
    "returns",
    "dashboard",
    "support",
    "profile",
    "design-system",
  ];
  const privateCustomerSubviews = ["orders", "track", "returns", "dashboard", "profile", "support"];

  if (stripped === "/cart") {
    return {
      isValid: true,
      type: isTest ? "test_customer" : "customer",
      isTest,
      isPrivateCustomer: false,
      cleanPath: isTest ? "/ShopEase/test/customer/cart" : "/ShopEase/customer/cart",
    };
  }

  if (stripped === "/customer") {
    return {
      isValid: true,
      type: isTest ? "test_customer" : "customer",
      isTest,
      isPrivateCustomer: false,
      cleanPath: isTest ? "/ShopEase/test/customer" : "/ShopEase/customer",
    };
  }

  if (stripped.startsWith("/customer/")) {
    const rawSub = stripped.slice("/customer/".length).split("/")[0];
    if (validCustomerSubviews.includes(rawSub)) {
      const canonicalSub =
        rawSub === "ai-assistant" ? "assistant" :
        rawSub === "catalogue" ? "products" :
        rawSub === "policies" ? "knowledge" : rawSub;

      return {
        isValid: true,
        type: isTest ? "test_customer" : "customer",
        isTest,
        isPrivateCustomer: privateCustomerSubviews.includes(canonicalSub),
        cleanPath: isTest ? `/ShopEase/test/customer/${canonicalSub}` : `/ShopEase/customer/${canonicalSub}`,
      };
    }
  }

  // Admin CRM routes
  const validAdminSubviews = [
    "dashboard",
    "inbox",
    "tickets",
    "customers",
    "ai_conversations",
    "conversations",
    "orders",
    "returns",
    "products",
    "catalogue",
    "knowledge",
    "analytics",
    "calls",
    "voice",
    "settings",
  ];

  // Staff CRM routes (/admin, /agent, /supervisor, /crm)
  const staffPrefixes = ["/admin", "/agent", "/supervisor", "/crm"];
  const matchedStaffPrefix = staffPrefixes.find((p) => stripped === p || stripped.startsWith(p + "/"));

  if (matchedStaffPrefix) {
    const rawSub = stripped === matchedStaffPrefix ? "" : stripped.slice(matchedStaffPrefix.length + 1).split("/")[0];
    if (!rawSub || rawSub === "dashboard") {
      return {
        isValid: true,
        type: isTest ? "test_admin" : "admin",
        isTest,
        isPrivateCustomer: false,
        cleanPath: isTest ? `/ShopEase/test${matchedStaffPrefix}` : `/ShopEase${matchedStaffPrefix}`,
      };
    }
    if (validAdminSubviews.includes(rawSub)) {
      const canonicalSub =
        rawSub === "voice" ? "calls" :
        rawSub === "conversations" ? "ai_conversations" :
        rawSub === "catalogue" ? "products" : rawSub;

      return {
        isValid: true,
        type: isTest ? "test_admin" : "admin",
        isTest,
        isPrivateCustomer: false,
        cleanPath: isTest
          ? `/ShopEase/test${matchedStaffPrefix}/${canonicalSub}`
          : `/ShopEase${matchedStaffPrefix}/${canonicalSub}`,
      };
    }
  }

  // Unregistered or malformed routes -> STRICT 404
  return {
    isValid: false,
    type: "invalid",
    isTest,
    isPrivateCustomer: false,
    cleanPath: path,
  };
}

function AppContent() {
  // Track real-time URL path for immediate, glitch-free routing
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== "undefined" ? window.location.pathname : "/shopease"
  );

  useEffect(() => {
    const updatePath = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", updatePath);
    window.addEventListener("hashchange", updatePath);
    window.addEventListener("shopease:navigate", updatePath);

    const origPush = window.history.pushState;
    const origReplace = window.history.replaceState;

    window.history.pushState = function (...args) {
      const res = origPush.apply(this, args);
      updatePath();
      return res;
    };

    window.history.replaceState = function (...args) {
      const res = origReplace.apply(this, args);
      updatePath();
      return res;
    };

    return () => {
      window.removeEventListener("popstate", updatePath);
      window.removeEventListener("hashchange", updatePath);
      window.removeEventListener("shopease:navigate", updatePath);
      window.history.pushState = origPush;
      window.history.replaceState = origReplace;
    };
  }, []);

  const { user, isLoading } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const rawUrl = typeof window !== "undefined"
    ? decodeURIComponent(window.location.pathname + window.location.hash)
    : currentPath;
  const routeInfo = classifyRoute(rawUrl);

  const [showDevModal, setShowDevModal] = useState(false);

  useEffect(() => {
    const handleDevShortcut = (e: KeyboardEvent) => {
      const isModifier = e.ctrlKey || e.metaKey;
      const isSlashOrQuestion =
        e.key === "/" || e.key === "?" || e.code === "Slash" || e.keyCode === 191;
      const isShiftOrQuestion = e.shiftKey || e.key === "?";

      if (isModifier && isShiftOrQuestion && isSlashOrQuestion) {
        e.preventDefault();
        e.stopPropagation();
        setShowDevModal((prev) => !prev);
      }
    };

    const handleOpenDevModal = () => setShowDevModal(true);

    window.addEventListener("keydown", handleDevShortcut, true);
    window.addEventListener("shopease:open_dev_modal", handleOpenDevModal);

    return () => {
      window.removeEventListener("keydown", handleDevShortcut, true);
      window.removeEventListener("shopease:open_dev_modal", handleOpenDevModal);
    };
  }, []);

  const [maintenanceActive, setMaintenanceActive] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("shopease_maintenance_active") === "true";
  });

  const updateMaintenanceState = (active: boolean) => {
    setMaintenanceActive(active);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("shopease_maintenance_active", String(active));
    }
  };

  const [isDevBypassed, setIsDevBypassed] = useState(() => {
    return Boolean(localStorage.getItem("shopease_dev_bypass"));
  });

  useEffect(() => {
    // Route handling for /test paths: If not bypassed or not logged in, ensure visitor is on /ShopEase/test/login
    const pathnameLower = window.location.pathname.toLowerCase();
    const isTestRouteLocation =
      pathnameLower.startsWith("/test") ||
      pathnameLower.startsWith("/shopease/test") ||
      pathnameLower.includes("/test");
    if (isTestRouteLocation) {
      const hasToken = Boolean(localStorage.getItem("shopease_token"));
      const isBypassed = Boolean(localStorage.getItem("shopease_dev_bypass"));
      if (
        pathnameLower === "/test" ||
        pathnameLower === "/test/" ||
        pathnameLower === "/shopease/test" ||
        pathnameLower === "/shopease/test/"
      ) {
        if (isBypassed && hasToken) {
          const cachedUserStr = localStorage.getItem("shopease_user");
          let target = "/ShopEase/test/customer";
          if (cachedUserStr) {
            try {
              const parsed = JSON.parse(cachedUserStr);
              if (parsed?.role === "admin" || parsed?.role === "agent" || parsed?.role === "supervisor") {
                target = "/ShopEase/test/admin";
              }
            } catch {}
          }
          window.history.replaceState({}, document.title, target);
        } else {
          window.history.replaceState({}, document.title, "/ShopEase/test/login");
        }
      }
    }

    const checkMaintenance = async () => {
      try {
        const res = await api.maintenance.getStatus();
        updateMaintenanceState(res.maintenance);
        const hasLocalBypass = Boolean(localStorage.getItem("shopease_dev_bypass"));
        const serverBypassed = Boolean(res.isBypassed || res.isDevBypassed) || hasLocalBypass;

        // If SuperAdmin enforced Total Lockdown (developer bypass explicitly forbidden):
        if (res.isBypassKeyAllowed === false) {
          setIsDevBypassed(false);
          localStorage.removeItem("shopease_dev_bypass");
          const p = window.location.pathname.toLowerCase();
          if (p.startsWith("/test") || p.startsWith("/shopease/test") || p.includes("/test")) {
            window.history.replaceState({}, document.title, "/ShopEase");
          }
        } else if (hasLocalBypass || serverBypassed) {
          setIsDevBypassed(true);
        } else {
          setIsDevBypassed(false);
        }
      } catch (err: unknown) {
        if (
          err &&
          typeof err === "object" &&
          "statusCode" in err &&
          (err as { statusCode: number }).statusCode === 503
        ) {
          updateMaintenanceState(true);
        }
      }
    };

    checkMaintenance();

    // Instant WebSocket listener: Real-time Up & Down shutter transitions with zero page refresh
    const socket = getSocket();
    const handleMaintenanceSocket = (data: {
      maintenance?: boolean;
      targetEnv?: string;
      announcementMessage?: string;
      estimatedDowntime?: string;
    }) => {
      console.log("⚡ [App Socket] Real-time system:maintenance event received:", data);
      if (typeof data?.maintenance === "boolean") {
        updateMaintenanceState(data.maintenance);
      }
    };

    socket.on("system:maintenance", handleMaintenanceSocket);

    const handle503 = () => {
      updateMaintenanceState(true);
    };

    const handleToggled = (e: Event) => {
      const customEvt = e as CustomEvent<{ maintenance?: boolean }>;
      if (customEvt.detail?.maintenance !== undefined) {
        updateMaintenanceState(customEvt.detail.maintenance);
      }
    };

    const handleDevUnlocked = () => {
      setIsDevBypassed(true);
      // Maintenance state on server is still active; bypass applies strictly to test routes
    };

    window.addEventListener("shopease:maintenance_503", handle503);
    window.addEventListener("shopease:maintenance_toggled", handleToggled);
    window.addEventListener("shopease:dev_unlocked", handleDevUnlocked);
    return () => {
      socket.off("system:maintenance", handleMaintenanceSocket);
      window.removeEventListener("shopease:maintenance_503", handle503);
      window.removeEventListener("shopease:maintenance_toggled", handleToggled);
      window.removeEventListener("shopease:dev_unlocked", handleDevUnlocked);
    };
  }, []);

  // Synchronization with browser address bar cleanly encapsulated in useEffect
  useEffect(() => {
    if (!routeInfo.isValid) return;

    // 1. Clean address bar: root "/" -> "/ShopEase"
    if (typeof window !== "undefined" && (window.location.pathname === "/" || window.location.pathname === "")) {
      window.history.replaceState({}, document.title, "/ShopEase");
      return;
    }

    // 2. Clean address bar: legacy "/superadmin" -> "/ShopEase/superadmin"
    if (routeInfo.type === "superadmin" && typeof window !== "undefined" && window.location.pathname.toLowerCase() === "/superadmin") {
      window.history.replaceState({}, document.title, "/ShopEase/superadmin");
      return;
    }

    // 3. Authenticated user hitting login view -> sync URL to their dashboard
    if ((routeInfo.type === "login" || routeInfo.type === "test_login") && user) {
      const isStaffUser = user.role === "agent" || user.role === "supervisor" || user.role === "admin";
      const target = routeInfo.isTest
        ? (isStaffUser ? "/ShopEase/test/admin" : "/ShopEase/test/customer")
        : (isStaffUser ? "/ShopEase/admin" : "/ShopEase/customer");
      if (typeof window !== "undefined" && window.location.pathname !== target) {
        window.history.replaceState({}, document.title, target);
      }
      return;
    }

    // 4. In test mode, unauthenticated or unbypassed visitor on test landing syncs to /ShopEase/test/login
    if (routeInfo.type === "test_landing" && (!user || !isDevBypassed)) {
      const target = "/ShopEase/test/login";
      if (typeof window !== "undefined" && window.location.pathname !== target) {
        window.history.replaceState({}, document.title, target);
      }
      return;
    }

    // 5. Unauthenticated visitor trying to access staff CRM syncs to login
    if ((routeInfo.type === "admin" || routeInfo.type === "test_admin") && !user) {
      const target = routeInfo.isTest ? "/ShopEase/test/login" : "/ShopEase/login";
      if (typeof window !== "undefined" && window.location.pathname !== target) {
        window.history.replaceState({}, document.title, target);
      }
      return;
    }

    // 6. Customer account trying to access staff CRM syncs to customer dashboard
    if ((routeInfo.type === "admin" || routeInfo.type === "test_admin") && user?.role === "customer") {
      const target = routeInfo.isTest ? "/ShopEase/test/customer" : "/ShopEase/customer";
      if (typeof window !== "undefined" && window.location.pathname !== target) {
        window.history.replaceState({}, document.title, target);
      }
      return;
    }

    // 7. Staff member on customer portal syncs to admin CRM
    if (user && user.role !== "customer" && (routeInfo.type === "customer" || routeInfo.type === "test_customer")) {
      const target = routeInfo.isTest ? "/ShopEase/test/admin" : "/ShopEase/admin";
      if (typeof window !== "undefined" && window.location.pathname !== target) {
        window.history.replaceState({}, document.title, target);
      }
      return;
    }
  }, [routeInfo.type, routeInfo.isValid, routeInfo.isTest, user?.role, user?.id]);

  // Helper to wrap all view outputs with the global DevBypassModal (accessible anywhere via Ctrl+Shift+/)
  const renderWithModal = (content: React.ReactNode) => (
    <>
      {content}
      <DevBypassModal
        isOpen={showDevModal}
        onClose={() => setShowDevModal(false)}
        onSuccess={() => {
          setShowDevModal(false);
          setIsDevBypassed(true);
        }}
      />
    </>
  );

  // Priority 1: Dedicated SuperAdmin Portal (Accessible 24/7, Immune to Maintenance)
  if (routeInfo.type === "superadmin") {
    return renderWithModal(<SuperAdminControlView />);
  }

  // Priority 2: Maintenance Steel Shutter
  // When Maintenance is active:
  // Public routes (/ShopEase, /ShopEase/customer, etc.) ALWAYS display 503 MaintenanceView!
  // Test routes (/ShopEase/test/*) only permitted if isDevBypassed is true.
  if (maintenanceActive && (!isDevBypassed || !routeInfo.isTest)) {
    return renderWithModal(<MaintenanceView onBypassSuccess={() => setIsDevBypassed(true)} />);
  }

  // Priority 3: Strict 404 Route Not Found Guard
  // Any unregistered or malformed route (e.g. /ShopEase/test/shopease, /xyz) NEVER opens the shop!
  if (!routeInfo.isValid) {
    return renderWithModal(<NotFoundView attemptedPath={currentPath} />);
  }

  // Priority 4: Loading State
  if (isLoading) {
    return renderWithModal(
      <div className={`min-h-screen flex items-center justify-center text-xs ${t.shell}`}>
        <div className="flex items-center gap-2 animate-pulse">
          <Sparkles className={`w-4 h-4 ${t.isDark ? "text-amber-400" : "text-amber-500"}`} />
          <span>Loading ShopEase AI Platform...</span>
        </div>
      </div>
    );
  }

  // Priority 5: Test Mode Security Gate (Private Key + Test Account Authentication)
  // In test mode, visitors MUST have entered the Private Key AND logged into their test account before seeing ANY test storefront/view!
  if (routeInfo.isTest) {
    if ((!isDevBypassed || !user) && routeInfo.type !== "test_login") {
      return renderWithModal(<AuthView />);
    }
  }

  // Priority 6: Authentication & Role Gates
  // A. Dedicated Login Route
  if (routeInfo.type === "login" || routeInfo.type === "test_login") {
    if (user && (routeInfo.type !== "test_login" || isDevBypassed)) {
      return renderWithModal(<MainWorkspace />);
    }
    return renderWithModal(<AuthView />);
  }

  // B. Test Landing (/ShopEase/test): In test mode, authenticated users enter workspace only if bypassed
  if (routeInfo.type === "test_landing") {
    if (!isDevBypassed || !user) {
      return renderWithModal(<AuthView />);
    }
    return renderWithModal(<MainWorkspace />);
  }

  // C. Admin CRM (/ShopEase/admin, /ShopEase/test/admin)
  if (routeInfo.type === "admin" || routeInfo.type === "test_admin") {
    if (!user) {
      return renderWithModal(<AuthView />);
    }
    return renderWithModal(<MainWorkspace />);
  }

  // D. Private Customer Account Routes
  if (routeInfo.isPrivateCustomer && !user) {
    return renderWithModal(<AuthView />);
  }

  // E. Primary Storefront / Customer Workspace
  return renderWithModal(<MainWorkspace />);
}
