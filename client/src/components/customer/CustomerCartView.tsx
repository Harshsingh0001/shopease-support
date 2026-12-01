import React, { useState } from "react";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  CheckCircle,
  Truck,
  CreditCard,
  MapPin,
  Lock,
  Tag,
  Zap,
  Check,
  Sparkles,
} from "lucide-react";
import type { CartItem, Order } from "../../types";
import { api } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { getProductEnhancement } from "../../utils/productData";
import { AuthPromptModal } from "../common/AuthPromptModal";
import type { CustomerViewType } from "./CustomerNavbar";

interface CustomerCartViewProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigateToView: (view: CustomerViewType) => void;
  onOrderCreated: (order: Order) => void;
  onOpenAiChatWithOrder?: (orderNumber: string) => void;
}

export const CustomerCartView: React.FC<CustomerCartViewProps> = ({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onNavigateToView,
  onOrderCreated,
  onOpenAiChatWithOrder,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const t = getThemeStyles(theme);

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Promo code state
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    percent?: number;
    flat?: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Address and Payment selection
  const [shippingAddress, setShippingAddress] = useState({
    street: "402 Greenfield Residency, 14th Main, HSR Layout",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560102",
    country: "India",
  });
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");

  // Calculations
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  let discountAmount = 0;
  if (appliedDiscount) {
    if (appliedDiscount.percent) {
      discountAmount = Math.round((subtotal * appliedDiscount.percent) / 100);
    } else if (appliedDiscount.flat) {
      discountAmount = Math.min(subtotal, appliedDiscount.flat);
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponError("Please enter a discount promo code.");
      return;
    }

    if (code === "WELCOME10") {
      setAppliedDiscount({ code: "WELCOME10", percent: 10 });
      setCouponSuccess("Applied! 10% instant discount unlocked.");
    } else if (code === "SAVE500" && subtotal >= 2000) {
      setAppliedDiscount({ code: "SAVE500", flat: 500 });
      setCouponSuccess("Applied! Flat ₹500 off on orders above ₹2000.");
    } else if (code === "FREESHIP") {
      setAppliedDiscount({ code: "FREESHIP", flat: 99 });
      setCouponSuccess("Applied! Free premium priority shipping.");
    } else {
      setCouponError("Invalid or expired code. Try 'WELCOME10' for 10% off!");
    }
  };

  const handleStartCheckout = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setCheckoutModalOpen(true);
  };

  const handleDirectBuyNow = (_item: CartItem) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setCheckoutModalOpen(true);
  };

  const handleConfirmOrder = async () => {
    if (cart.length === 0) return;
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError(null);

    try {
      const itemsPayload = cart.map((i) => ({
        productId: i.product._id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      }));

      const res = await api.orders.create({
        items: itemsPayload,
        shippingAddress,
      });

      if (res.success && res.order) {
        setCreatedOrder(res.order);
        onOrderCreated(res.order);
        onClearCart();
      } else {
        setCheckoutError("Failed to place order. Please try again.");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setCheckoutError(
        e.response?.data?.message || e.message || "Network error while placing order."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[80vh] flex flex-col justify-between animate-fadeIn">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1">
        {/* ===================================================================
            HEADER: Matching reference image ("CART / Your Shopping Cart")
            =================================================================== */}
        <div className="mb-8 sm:mb-10">
          <div className="text-[11px] font-black uppercase tracking-[0.25em] text-amber-500 mb-1.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>CART</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
              Your Shopping Cart
            </h1>
            <span className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-medium">
              {totalItemsCount} {totalItemsCount === 1 ? "item" : "items"} in your cart
            </span>
          </div>
        </div>

        {/* ===================================================================
            EMPTY CART STATE
            =================================================================== */}
        {cart.length === 0 && !createdOrder ? (
          <div
            className={`p-10 sm:p-16 rounded-3xl border text-center flex flex-col items-center justify-center gap-4 transition-all ${
              t.isDark
                ? "bg-[#14130f] border-amber-500/20 text-neutral-300"
                : "bg-white border-neutral-200/90 text-neutral-800 shadow-sm"
            }`}
          >
            <div
              className={`w-20 h-20 rounded-2xl flex items-center justify-center ${
                t.isDark ? "bg-[#211f18] text-amber-400" : "bg-amber-50 text-amber-600"
              }`}
            >
              <ShoppingBag className="w-10 h-10" />
            </div>
            <div className="max-w-md space-y-1.5">
              <h2 className="text-xl font-extrabold tracking-tight">Your Shopping Cart is Empty</h2>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                Looks like you haven't added anything to your cart yet. Explore our trending electronics,
                fashion, smartwatches, and footwear.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateToView("home")}
              className="mt-2 px-6 py-3 rounded-full text-xs font-black bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 shadow-md hover:shadow-lg transition active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore Trending Deals</span>
            </button>
          </div>
        ) : (
          /* ===================================================================
              TWO COLUMN LAYOUT (Matching Reference Image)
              Left: Item Cards | Right: Order Summary
              =================================================================== */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Left Column (7 cols on md, 8 on lg): Cart Item Cards */}
            <div className="md:col-span-7 lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const enhance = getProductEnhancement(item.product.sku);
                const displayImage = enhance?.image || item.product.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80";

                return (
                  <div
                    key={item.product._id}
                    className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative transition-all duration-300 hover:shadow-lg overflow-hidden backdrop-blur-md ${
                      t.isDark
                        ? "bg-gradient-to-b from-[#181612]/95 via-[#13110e]/95 to-[#0e0d0a]/95 border-amber-500/25 text-neutral-100 shadow-[inset_0_1px_1px_rgba(245,197,66,0.2),0_10px_25px_rgba(0,0,0,0.45)] hover:border-amber-400/50"
                        : "bg-gradient-to-b from-white via-[#FCFBF8] to-[#F8F6F0] border-neutral-200/90 text-neutral-950 shadow-[inset_0_1px_2px_rgba(255,255,255,0.95),0_8px_20px_rgba(0,0,0,0.05)] hover:border-neutral-900"
                    }`}
                  >
                    {/* Glossy Top Sheen Line */}
                    <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 dark:via-amber-400/30 to-transparent pointer-events-none" />

                    {/* Left: Thumbnail & Details */}
                    <div className="flex items-center gap-4 sm:gap-5 min-w-0 flex-1 relative z-10">
                      {/* Square Rounded Thumbnail with Soft Inner Glow */}
                      <div
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-xl flex items-center justify-center p-2 shrink-0 overflow-hidden border ${
                          t.isDark
                            ? "bg-[#1c1913] border-amber-500/20 shadow-inner"
                            : "bg-white border-neutral-200/80 shadow-2xs"
                        }`}
                      >
                        <img
                          src={displayImage}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain filter drop-shadow-sm transition-transform duration-300 hover:scale-105"
                        />
                      </div>

                      {/* Product Title, Category, & Quantity */}
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <span className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
                          {item.product.category}
                        </span>

                        <h3 className="font-extrabold text-sm sm:text-base leading-tight line-clamp-1 text-neutral-950 dark:text-white">
                          {item.product.name}
                        </h3>

                        {/* Price */}
                        <div className="text-base sm:text-lg font-black tracking-tight text-neutral-950 dark:text-white">
                          ₹{item.product.price.toLocaleString("en-IN")}
                        </div>

                        {/* Pill Quantity Counter: [- 2 +] */}
                        <div
                          className={`inline-flex items-center gap-3 px-3 py-1 rounded-full border text-xs font-bold ${
                            t.isDark
                              ? "bg-neutral-900/90 border-neutral-700/80 text-white shadow-inner"
                              : "bg-white border-neutral-300 text-neutral-950 shadow-2xs"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product._id, item.quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-current/10 transition active:scale-90 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-4 text-center font-mono font-black">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.product._id, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.product.name}`}
                            className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-current/10 transition active:scale-90 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right side: Top Trash Icon, Bottom "Buy Now" button */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 self-stretch sm:self-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-current/10 relative z-10">
                      {/* Trash Delete Icon Button */}
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product._id)}
                        aria-label={`Remove ${item.product.name} from cart`}
                        title="Remove item"
                        className="text-neutral-400 hover:text-rose-500 transition-colors p-1.5 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Buy Now Button */}
                      <button
                        type="button"
                        onClick={() => handleDirectBuyNow(item)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95 ${
                          t.isDark
                            ? "bg-[#1f1c16] border-neutral-700 hover:border-amber-400 hover:text-amber-300 text-neutral-200"
                            : "bg-white border-neutral-300 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-900"
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5 opacity-70" />
                        <span>Buy Now</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Clear Cart or Continue Shopping row */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateToView("home")}
                  className="text-xs font-bold text-neutral-500 hover:text-amber-500 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>← Continue Shopping</span>
                </button>

                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-600 transition flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Entire Cart</span>
                </button>
              </div>
            </div>

            {/* Right Column (5 cols on md, 4 on lg): Order Summary Card */}
            <div className="md:col-span-5 lg:col-span-4 sticky top-24">
              <div
                className={`rounded-3xl border p-6 sm:p-7 space-y-6 relative overflow-hidden backdrop-blur-md transition-all ${
                  t.isDark
                    ? "bg-gradient-to-b from-[#181612]/95 via-[#13110e]/95 to-[#0e0d0a]/95 border-amber-500/30 text-neutral-100 shadow-[inset_0_1px_2px_rgba(245,197,66,0.3),0_15px_35px_rgba(0,0,0,0.5)]"
                    : "bg-gradient-to-b from-white via-[#FCFBF8] to-[#F8F6F0] border-neutral-200/90 text-neutral-950 shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_12px_28px_rgba(0,0,0,0.06)]"
                }`}
              >
                {/* Glossy Specular Top Rim */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400/50 to-transparent pointer-events-none" />
                {/* Title */}
                <h2 className="text-xl font-extrabold tracking-tight">Order Summary</h2>

                {/* Summary Lines */}
                <div className="space-y-3.5 text-xs sm:text-sm font-medium">
                  {/* Total Items */}
                  <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Total Items</span>
                    <span className="font-bold text-neutral-900 dark:text-neutral-100 font-mono">
                      {totalItemsCount}
                    </span>
                  </div>

                  {/* Delivery: Free in Emerald Green */}
                  <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-emerald-500" />
                      <span>Delivery</span>
                    </span>
                    <span className="font-extrabold text-emerald-500 dark:text-emerald-400">
                      Free
                    </span>
                  </div>

                  {/* Subtotal */}
                  <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Subtotal</span>
                    <span className="font-bold text-neutral-900 dark:text-neutral-100">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Applied Discount (if any) */}
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Discount ({appliedDiscount?.code})</span>
                      </span>
                      <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>

                {/* Promo Code Input */}
                <form onSubmit={handleApplyCoupon} className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Promo code (e.g. WELCOME10)"
                      className={`flex-1 px-3 py-2 text-xs rounded-xl border focus:outline-none uppercase font-mono ${t.input}`}
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-neutral-900 text-white dark:bg-amber-400 dark:text-stone-950 transition active:scale-95 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <div className="text-[11px] text-rose-500 font-semibold">{couponError}</div>
                  )}
                  {couponSuccess && (
                    <div className="text-[11px] text-emerald-500 font-semibold flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>{couponSuccess}</span>
                    </div>
                  )}
                </form>

                <div className="border-t border-current/10" />

                {/* Final Total (Bold and Prominent) */}
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-extrabold tracking-tight">Total</span>
                  <span className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-900 dark:text-neutral-50">
                    ₹{finalTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Big Proceed to Checkout Button with Lock Icon (Matching Reference Image) */}
                <button
                  type="button"
                  onClick={handleStartCheckout}
                  className="w-full py-3.5 px-6 rounded-full font-extrabold text-sm text-stone-950 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 shadow-lg hover:shadow-xl transition-all duration-200 active:scale-98 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Proceed to Checkout</span>
                </button>

                {/* Continue Shopping Link below Button (Matching Reference Image) */}
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateToView("home")}
                    className="text-xs font-bold text-neutral-500 hover:text-amber-500 transition cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>

                {/* Trust Badges */}
                <div className="pt-2 border-t border-current/10 flex items-center justify-around text-[10px] text-neutral-500 dark:text-neutral-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>100% Secure Checkout</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-amber-500" />
                    <span>Free Express Delivery</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================
          STREAMLINED CHECKOUT MODAL
          =================================================================== */}
      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !checkoutLoading && setCheckoutModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md animate-fadeIn"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Secure Express Checkout"
            className={`relative z-10 w-full max-w-lg rounded-3xl p-6 sm:p-8 border shadow-2xl space-y-6 animate-scaleUp overflow-hidden ${
              t.isDark
                ? "bg-[#14130f] border-amber-500/30 text-neutral-100"
                : "bg-white border-neutral-200 text-neutral-900"
            }`}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-current/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg">Secure Express Checkout</h3>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Review delivery destination and payment preference
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={checkoutLoading}
                onClick={() => setCheckoutModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-current/10 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Address Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold flex items-center justify-between opacity-80">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  <span>Shipping Address</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newStreet = prompt("Enter delivery address:", shippingAddress.street);
                    if (newStreet) setShippingAddress((prev) => ({ ...prev, street: newStreet }));
                  }}
                  className="text-[10px] text-amber-500 hover:underline cursor-pointer"
                >
                  Edit Address
                </button>
              </label>
              <div
                className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                  t.isDark ? "bg-[#1d1b15] border-neutral-800" : "bg-neutral-50 border-neutral-200"
                }`}
              >
                <div className="font-bold flex items-center justify-between">
                  <span>{user?.name || "Customer"}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold">
                    Primary
                  </span>
                </div>
                <div className="opacity-80">{shippingAddress.street}</div>
                <div className="opacity-80">
                  {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <label className="text-xs font-bold flex items-center gap-1.5 opacity-80">
                <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                <span>Payment Method</span>
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 cursor-pointer ${
                    paymentMethod === "upi"
                      ? "border-amber-500 bg-amber-500/15 text-amber-400"
                      : "border-current/15 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>UPI / QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 cursor-pointer ${
                    paymentMethod === "card"
                      ? "border-amber-500 bg-amber-500/15 text-amber-400"
                      : "border-current/15 opacity-70 hover:opacity-100"
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span>Cards</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`p-3 rounded-xl border text-xs font-bold transition flex flex-col items-center gap-1.5 cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-amber-500 bg-amber-500/15 text-amber-400"
                      : "border-current/15 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Truck className="w-4 h-4 text-amber-500" />
                  <span>Cash (COD)</span>
                </button>
              </div>
            </div>

            {/* Order Total Overview */}
            <div
              className={`p-4 rounded-2xl border flex items-center justify-between text-xs font-bold ${
                t.isDark ? "bg-[#1a1813] border-amber-500/20" : "bg-neutral-50 border-neutral-200"
              }`}
            >
              <div>
                <span className="opacity-75">Payable Amount</span>
                <div className="text-[10px] text-emerald-500">Includes Free Express Delivery</div>
              </div>
              <div className="text-xl font-black text-amber-500">
                ₹{finalTotal.toLocaleString("en-IN")}
              </div>
            </div>

            {checkoutError && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-500 text-xs font-semibold">
                {checkoutError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={checkoutLoading}
                onClick={() => setCheckoutModalOpen(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold opacity-70 hover:opacity-100 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={checkoutLoading}
                onClick={handleConfirmOrder}
                className="px-6 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                {checkoutLoading ? (
                  <span>Placing Order...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay ₹{finalTotal.toLocaleString("en-IN")} & Place Order</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          ORDER SUCCESS CONFIRMATION MODAL
          =================================================================== */}
      {createdOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md animate-fadeIn" />

          <div
            className={`relative z-10 w-full max-w-md rounded-3xl p-6 sm:p-8 border shadow-2xl text-center space-y-5 animate-scaleUp overflow-hidden ${
              t.isDark
                ? "bg-[#14130f] border-amber-500/30 text-neutral-100"
                : "bg-white border-neutral-200 text-neutral-900"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center">
              <CheckCircle className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold tracking-tight">Order Placed Successfully!</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Your order is confirmed and being prepared for express delivery.
              </p>
            </div>

            <div
              className={`p-3.5 rounded-2xl border text-xs font-mono font-bold space-y-1 ${
                t.isDark ? "bg-[#1d1b15] border-neutral-800" : "bg-neutral-50 border-neutral-200"
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-neutral-400">Order Reference</div>
              <div className="text-base text-amber-500">{createdOrder.orderNumber}</div>
              <div className="text-[11px] text-neutral-400 font-sans">
                Total: ₹{createdOrder.totalAmount?.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCreatedOrder(null);
                  onNavigateToView("track");
                }}
                className="w-full py-3 rounded-full text-xs font-black bg-amber-500 hover:bg-amber-400 text-stone-950 transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Truck className="w-4 h-4" />
                <span>Track This Order Live</span>
              </button>

              {onOpenAiChatWithOrder && (
                <button
                  type="button"
                  onClick={() => {
                    const num = createdOrder.orderNumber;
                    setCreatedOrder(null);
                    onOpenAiChatWithOrder(num);
                  }}
                  className="w-full py-2.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30 hover:bg-amber-500/25 transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI Assistant About This Order</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setCreatedOrder(null);
                  onNavigateToView("orders");
                }}
                className="w-full py-2.5 rounded-full text-xs font-bold border border-current/15 hover:bg-current/5 transition cursor-pointer"
              >
                View in My Orders
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode="checkout"
        cartCount={totalItemsCount}
        cartTotal={finalTotal}
      />
    </div>
  );
};
