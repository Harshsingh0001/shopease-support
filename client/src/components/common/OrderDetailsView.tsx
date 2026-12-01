import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Calendar,
  Printer,
  Copy,
  Sparkles,
  Check,
  Truck,
  Mail,
  Phone,
  ShoppingBag,
  MapPin,
  X,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import type { Order } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { printTaxInvoice } from "../../utils/invoicePrinter";

interface OrderDetailsViewProps {
  order: Order;
  onBack: () => void;
  allOrders?: Order[];
  onSelectOrder?: (order: Order) => void;
  isAdmin?: boolean;
  onUpdateStatus?: (
    orderId: string,
    status: string,
    carrier: string,
    trackingNumber: string
  ) => Promise<void>;
  onAskAi?: (orderNumber: string) => void;
  customerDetails?: {
    name?: string;
    email?: string;
    phone?: string;
    orderCount?: number;
  };
}

export const OrderDetailsView: React.FC<OrderDetailsViewProps> = ({
  order,
  onBack,
  allOrders = [],
  onSelectOrder,
  isAdmin = false,
  onUpdateStatus,
  onAskAi,
  customerDetails,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [showOptionsDropdown, setShowOptionsDropdown] = useState(false);
  const [isFulfillModalOpen, setIsFulfillModalOpen] = useState(false);

  // Status Modal states
  const [modalStatus, setModalStatus] = useState<string>(order.status);
  const [modalCarrier, setModalCarrier] = useState<string>(
    order.carrier || "Delhivery Express"
  );
  const [modalTracking, setModalTracking] = useState<string>(
    order.trackingNumber || ""
  );
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  // Determine current index for Previous / Next navigation
  const currentIndex = useMemo(() => {
    return allOrders.findIndex(
      (o) => o._id === order._id || o.orderNumber === order.orderNumber
    );
  }, [allOrders, order]);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < allOrders.length - 1;

  const handlePrevOrder = () => {
    if (hasPrev && onSelectOrder) {
      onSelectOrder(allOrders[currentIndex - 1]);
    }
  };

  const handleNextOrder = () => {
    if (hasNext && onSelectOrder) {
      onSelectOrder(allOrders[currentIndex + 1]);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Date format: "06.22.2019 at 10:14 am"
  const formattedDateTime = useMemo(() => {
    const d = new Date(order.placedAt);
    if (isNaN(d.getTime())) return "Recently placed";
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const year = d.getFullYear();
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strHours = String(hours).padStart(2, "0");
    return `${month}.${day}.${year} at ${strHours}:${minutes} ${ampm}`;
  }, [order.placedAt]);

  // Clean order display number (e.g. #1002 or #ORD-1002)
  const displayOrderNum = useMemo(() => {
    const raw = order.orderNumber.replace(/^#/i, "");
    return `#${raw}`;
  }, [order.orderNumber]);

  // Customer information fallback
  const custName = useMemo(() => {
    if (customerDetails?.name) return customerDetails.name;
    if ((order as any).customerId?.name) return (order as any).customerId.name;
    return "Harsh";
  }, [customerDetails, order]);

  const custEmail = useMemo(() => {
    if (customerDetails?.email) return customerDetails.email;
    if ((order as any).customerId?.email) return (order as any).customerId.email;
    return "customer@shopease.local";
  }, [customerDetails, order]);

  const custPhone = useMemo(() => {
    if (customerDetails?.phone) return customerDetails.phone;
    if ((order as any).customerId?.phone) return (order as any).customerId.phone;
    return "+91 98765 43210";
  }, [customerDetails, order]);

  const custOrderCount =
    customerDetails?.orderCount || (allOrders.length > 0 ? allOrders.length : 5);

  // Address fallbacks
  const shippingStreet =
    order.shippingAddress?.street || "402 Greenfield Residency, 14th Main, HSR Layout";
  const shippingCity = order.shippingAddress?.city || "Bengaluru";
  const shippingPostal = order.shippingAddress?.postalCode || "560102";
  const shippingState = order.shippingAddress?.state || "Karnataka";
  const shippingCountry = order.shippingAddress?.country || "India";

  // Financial calculations
  const totalItemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const deliveryFee = 20.0;
  const subtotal = Math.max(0, order.totalAmount - deliveryFee);
  const taxPDV = 0.0;

  // Determine fulfillment status details
  const isDelivered = order.status === "delivered";
  const isShipped = order.status === "shipped";

  const fulfillmentText = isDelivered
    ? "Delivered"
    : isShipped
    ? "Shipped"
    : "Unfulfilled";

  // Item specs & images helper
  const getItemDetails = (item: { name: string; price: number }) => {
    const nameLower = item.name.toLowerCase();

    if (
      nameLower.includes("shoe") ||
      nameLower.includes("air force") ||
      nameLower.includes("sneaker")
    ) {
      return {
        image:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
        originalPrice: Math.round(item.price * 1.72),
        specs: [
          { label: "Color", value: "Black-Pink" },
          { label: "Shoelaces", value: "Black" },
          { label: "Size", value: "US 10" },
        ],
      };
    }
    if (nameLower.includes("headphone") || nameLower.includes("studio")) {
      return {
        image:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        originalPrice: Math.round(item.price * 1.5),
        specs: [
          { label: "Color", value: "Matte Black" },
          { label: "Connectivity", value: "Bluetooth 5.3" },
          { label: "Size", value: "Over-Ear ANC" },
        ],
      };
    }
    if (nameLower.includes("watch")) {
      return {
        image:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
        originalPrice: Math.round(item.price * 1.6),
        specs: [
          { label: "Color", value: "Silver / White" },
          { label: "Strap", value: "Silicon Sport" },
          { label: "Display", value: "1.96\" AMOLED" },
        ],
      };
    }
    if (
      nameLower.includes("hoodie") ||
      nameLower.includes("jacket") ||
      nameLower.includes("apparel") ||
      nameLower.includes("denim")
    ) {
      return {
        image:
          "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80",
        originalPrice: Math.round(item.price * 1.4),
        specs: [
          { label: "Color", value: "Black" },
          { label: "Fit", value: "Regular" },
          { label: "Size", value: "US 10 / L" },
        ],
      };
    }
    if (nameLower.includes("backpack")) {
      return {
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80",
        originalPrice: Math.round(item.price * 1.45),
        specs: [
          { label: "Color", value: "Midnight Navy" },
          { label: "Capacity", value: "25L Water-Resistant" },
        ],
      };
    }
    return {
      image:
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
      originalPrice: Math.round(item.price * 1.35),
      specs: [
        { label: "Edition", value: "Premium Standard" },
        { label: "Warranty", value: "1-Year Guarantee" },
      ],
    };
  };

  const handleSaveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateStatus) return;
    setIsSavingStatus(true);
    try {
      await onUpdateStatus(order._id, modalStatus, modalCarrier, modalTracking);
      setIsFulfillModalOpen(false);
    } catch {
      alert("Failed to update fulfillment status");
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handlePrint = () => {
    printTaxInvoice({
      orderNumber: order.orderNumber,
      billedTo: custName,
      carrier: order.carrier || "Delhivery Express",
      trackingNumber: order.trackingNumber,
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
      })),
      totalAmount: order.totalAmount,
    });
  };

  return (
    <div className="w-full max-w-[1400px] mx-auto py-4 px-3 sm:px-6 lg:px-8 space-y-5 pb-28 sm:pb-32">
      {/* 1. TOP HEADER NAVIGATION BAR */}
      <div className="space-y-3">
        {/* Back Button */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition active:scale-95 ${t.secondaryButton}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>&larr; Back to Orders</span>
          </button>
        </div>

        {/* Main Title Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          {/* Left: Order Heading + Status Pills + Timestamp */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#18181B] dark:text-[#f5f4ef]">
              Order <span className="font-mono text-[#92400E] dark:text-amber-400">{displayOrderNum}</span>
            </h1>

            {/* Paid Pill Badge */}
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
              ● Paid
            </span>

            {/* Fulfillment Status Pill Badge */}
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                isDelivered
                  ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                  : isShipped
                  ? "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD] dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800"
                  : "bg-[#FEF3C7] text-[#18181B] font-bold border-[#FDE68A] dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
              }`}
            >
              ● {fulfillmentText}
            </span>

            {/* Date with Calendar Icon */}
            <div className="flex items-center gap-1.5 text-xs font-medium opacity-65 pl-1">
              <Calendar className="w-3.5 h-3.5 opacity-70" />
              <span>{formattedDateTime}</span>
            </div>
          </div>

          {/* Right: Prev/Next Paging Arrows, Options (...), Action Button */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Prev Order Button */}
            <button
              type="button"
              onClick={handlePrevOrder}
              disabled={!hasPrev}
              title="Previous Order"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed ${t.secondaryButton}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Next Order Button */}
            <button
              type="button"
              onClick={handleNextOrder}
              disabled={!hasNext}
              title="Next Order"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed ${t.secondaryButton}`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Options Dropdown Menu (...) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowOptionsDropdown(!showOptionsDropdown)}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition ${t.secondaryButton}`}
                title="More Actions"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showOptionsDropdown && (
                <div
                  className={`absolute right-0 mt-2 w-52 rounded-2xl border shadow-xl py-1.5 z-30 animate-in fade-in zoom-in-95 ${t.card}`}
                  onMouseLeave={() => setShowOptionsDropdown(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptionsDropdown(false);
                      handlePrint();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-current/10 flex items-center gap-2.5 transition"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Print GST Tax Invoice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowOptionsDropdown(false);
                      copyToClipboard(order.orderNumber, "ord");
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-current/10 flex items-center gap-2.5 transition"
                  >
                    {copiedText === "ord" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-60" />
                    )}
                    <span>Copy Order ID</span>
                  </button>

                  {onAskAi && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowOptionsDropdown(false);
                        onAskAi(order.orderNumber);
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs font-semibold hover:bg-current/10 flex items-center gap-2.5 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Ask AI About Tracking</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Primary Action Button: "Fulfill" for Admin, or "Ask AI / Invoice" for Customer */}
            {isAdmin ? (
              <button
                type="button"
                onClick={() => {
                  setModalStatus(order.status);
                  setModalCarrier(order.carrier || "Delhivery Express");
                  setModalTracking(order.trackingNumber || "");
                  setIsFulfillModalOpen(true);
                }}
                className={`px-5 py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-sm transition active:scale-95 flex items-center gap-2 ${t.primaryButton}`}
              >
                <span>Fulfill Order</span>
              </button>
            ) : onAskAi ? (
              <button
                type="button"
                onClick={() => onAskAi(order.orderNumber)}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-sm transition active:scale-95 flex items-center gap-2 ${t.primaryButton}`}
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Ask AI Assistant</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePrint}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-sm transition active:scale-95 flex items-center gap-2 ${t.primaryButton}`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. TWO-COLUMN MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ===================================================================
            LEFT COLUMN (approx 66% width: lg:col-span-8)
            =================================================================== */}
        <div className="lg:col-span-8 space-y-4">
          {/* CARD 1: ITEMS CARD */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm transition ${t.card}`}>
            {/* Header: Status bullet + Label + Item Count */}
            <div className="flex items-center justify-between pb-4 border-b border-current/10">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isDelivered
                      ? "bg-emerald-500"
                      : isShipped
                      ? "bg-sky-500 animate-pulse"
                      : "bg-amber-500 animate-pulse"
                  }`}
                />
                <span className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                  {fulfillmentText}
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-current/5 border border-current/10">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"}
                </span>
              </div>

              <span className="text-xs opacity-60 font-mono">
                Order Placement Ref: {order.orderNumber}
              </span>
            </div>

            {/* List of Line Items */}
            <div className="divide-y divide-current/10">
              {order.items.map((item, idx) => {
                const details = getItemDetails(item);
                const lineTotal = item.price * item.quantity;

                return (
                  <div
                    key={idx}
                    className="py-4 first:pt-4 last:pb-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    {/* Left: Thumbnail + Title + Specs */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Product Thumbnail */}
                      <img
                        src={details.image}
                        alt={item.name}
                        className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover bg-stone-100 dark:bg-stone-900 border border-current/15 shrink-0 shadow-xs"
                      />

                      {/* Title & Specifications */}
                      <div className="space-y-1.5 min-w-0">
                        <h3 className="text-sm sm:text-base font-extrabold text-[#18181B] dark:text-[#f5f4ef] truncate">
                          {item.name}
                        </h3>

                        {/* Specs Chips */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {details.specs.map((spec, sIdx) => (
                            <span
                              key={sIdx}
                              className="inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-current/5 border border-current/10 opacity-85"
                            >
                              <strong className="mr-1 opacity-75">{spec.label}:</strong>
                              <span>{spec.value}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Unit Price (strike-through) + Quantity + Line Total */}
                    <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-current/10">
                      {/* Unit Price */}
                      <div className="text-right">
                        <span className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs opacity-50 line-through ml-1.5 font-mono">
                          ₹{details.originalPrice.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {/* Quantity Chip */}
                      <div className="text-xs font-bold px-2.5 py-1 rounded-lg bg-current/5 border border-current/10">
                        Qty: {item.quantity}
                      </div>

                      {/* Line Total */}
                      <div className="text-base font-black text-[#18181B] dark:text-[#f5f4ef] min-w-[75px] text-right">
                        ₹{lineTotal.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CARD 2: DELIVERY CARD */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-3 transition ${t.card}`}>
            <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
              Delivery
            </h2>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-3">
                {/* Carrier Badge */}
                <div className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#78350F] border border-[#FDE68A] dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 flex items-center gap-2 shadow-xs">
                  <Truck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span className="font-black text-xs tracking-tight">
                    {order.carrier || "Delhivery Express"}
                  </span>
                </div>

                {/* Tier details */}
                <div>
                  <div className="text-xs font-bold text-[#18181B] dark:text-[#f5f4ef]">
                    {order.carrier ? `${order.carrier} Express Priority` : "First class surface package"}
                  </div>
                  <div className="text-[11px] font-mono opacity-70 flex items-center gap-2 mt-0.5">
                    <span>AWB: {order.trackingNumber || "DL789456123IN"}</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(order.trackingNumber || "DL789456123IN", "awb")
                      }
                      className="hover:underline opacity-80"
                      title="Copy AWB"
                    >
                      {copiedText === "awb" ? (
                        <Check className="w-3 h-3 text-emerald-500 inline" />
                      ) : (
                        <Copy className="w-3 h-3 inline" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Delivery Fee */}
              <div className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                ₹{deliveryFee.toFixed(2)}
              </div>
            </div>
          </div>

          {/* CARD 3: PAYMENT SUMMARY CARD */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-3 transition ${t.card}`}>
            <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
              Payment Summary
            </h2>

            <div className="space-y-2.5 text-xs">
              {/* Subtotal */}
              <div className="flex items-center justify-between opacity-80">
                <span>Subtotal ({totalItemCount} {totalItemCount === 1 ? "item" : "items"})</span>
                <span className="font-bold text-[#18181B] dark:text-[#f5f4ef]">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              {/* Delivery */}
              <div className="flex items-center justify-between opacity-80">
                <span>Delivery (Express Logistics)</span>
                <span className="font-bold text-[#18181B] dark:text-[#f5f4ef]">
                  ₹{deliveryFee.toFixed(2)}
                </span>
              </div>

              {/* Tax PDV / GST */}
              <div className="flex items-center justify-between opacity-80">
                <span>Tax PDV 18% (Included in Price)</span>
                <span className="font-bold text-[#18181B] dark:text-[#f5f4ef]">
                  ₹{taxPDV.toFixed(2)}
                </span>
              </div>

              {/* Divider */}
              <div className="border-t border-current/10 my-2 pt-2" />

              {/* Total Paid by Customer (Bold highlight) */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                  Total paid by customer
                </span>
                <span className={`text-lg sm:text-xl font-black ${t.accentText}`}>
                  ₹{order.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* CARD 4: ACTIVITY CARD */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 transition ${t.card}`}>
            <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
              Activity & Milestone Timeline
            </h2>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-current/15">
              {/* Milestone 1: Placed */}
              <div className="relative">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-4 ring-amber-500/20" />
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  TODAY
                </div>
                <div className="text-xs font-bold text-[#18181B] dark:text-[#f5f4ef] mt-0.5">
                  Order was placed
                </div>
                <div className="text-[11px] opacity-70">
                  Payment authorized and inventory allocated from Bengaluru Central Hub
                </div>
              </div>

              {/* Milestone 2: Shipped (if applicable) */}
              {(isShipped || isDelivered) && (
                <div className="relative">
                  <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    DISPATCHED
                  </div>
                  <div className="text-xs font-bold text-[#18181B] dark:text-[#f5f4ef] mt-0.5">
                    Dispatched via {order.carrier || "Delhivery Express"}
                  </div>
                  <div className="text-[11px] opacity-70 font-mono">
                    Airway Bill AWB #{order.trackingNumber || "DL789456123IN"} assigned
                  </div>
                </div>
              )}

              {/* Milestone 3: Delivered (if applicable) */}
              {isDelivered && (
                <div className="relative">
                  <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    COMPLETED
                  </div>
                  <div className="text-xs font-bold text-[#18181B] dark:text-[#f5f4ef] mt-0.5">
                    Package Delivered at Doorstep
                  </div>
                  <div className="text-[11px] opacity-70">
                    Contactless digital signature and OTP verified
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ===================================================================
            RIGHT COLUMN (approx 34% width: lg:col-span-4)
            Contained in a single crisp card with subtle dividers
            =================================================================== */}
        <div className="lg:col-span-4">
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-5 divide-y divide-current/10 transition ${t.card}`}>
            {/* SECTION 1: CUSTOMER */}
            <div className="space-y-3">
              <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                Customer
              </h2>

              {/* Customer Avatar & Name row with right arrow */}
              <div className="flex items-center justify-between py-1 group cursor-pointer">
                <div className="flex items-center gap-3">
                  {/* Round Avatar */}
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shadow-xs border ${
                      t.isDark
                        ? "bg-[#382f1c] text-[#f5e7bf] border-[#d9a83e]/30"
                        : "bg-[#18181B] text-[#F5C542] border-neutral-300"
                    }`}
                  >
                    {custName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </div>

                  <div>
                    <div className="text-xs font-extrabold text-[#18181B] dark:text-[#f5f4ef]">
                      {custName}
                    </div>
                    <div className="text-[10px] opacity-60">Verified Customer</div>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition" />
              </div>

              {/* Order count row */}
              <div className="flex items-center justify-between py-1 group cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-current/5 border border-current/10 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-bold text-[#18181B] dark:text-[#f5f4ef]">
                    {custOrderCount} Orders
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition" />
              </div>
            </div>

            {/* SECTION 2: CONTACT INFO */}
            <div className="pt-4 space-y-2.5">
              <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef]">
                Contact Info
              </h2>

              <div className="space-y-1.5 text-xs opacity-85">
                {/* Email */}
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  <a
                    href={`mailto:${custEmail}`}
                    className="hover:underline hover:text-amber-600 transition truncate"
                  >
                    {custEmail}
                  </a>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  <a
                    href={`tel:${custPhone}`}
                    className="hover:underline hover:text-amber-600 transition font-mono"
                  >
                    {custPhone}
                  </a>
                </div>
              </div>
            </div>

            {/* SECTION 3: SHIPPING ADDRESS */}
            <div className="pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Shipping Address</span>
                </h2>
                <span className="text-[10px] font-bold uppercase opacity-50 font-mono">Doorstep</span>
              </div>

              <div className="text-xs opacity-85 leading-relaxed space-y-0.5">
                <div className="font-bold text-[#18181B] dark:text-[#f5f4ef]">
                  {custName}
                </div>
                <div className="font-mono opacity-70">{custPhone}</div>
                <div>{shippingStreet}</div>
                <div>
                  {shippingCity}, {shippingState} - {shippingPostal}
                </div>
                <div>{shippingCountry}</div>
              </div>
            </div>

            {/* SECTION 4: BILLING ADDRESS */}
            <div className="pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-black text-[#18181B] dark:text-[#f5f4ef] flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Billing Address</span>
                </h2>
                <span className="text-[10px] font-bold uppercase opacity-50 font-mono">Verified</span>
              </div>

              <div className="text-xs opacity-85 leading-relaxed space-y-0.5">
                <div className="font-bold text-[#18181B] dark:text-[#f5f4ef]">
                  {custName}
                </div>
                <div className="font-mono opacity-70">{custPhone}</div>
                <div>{shippingStreet}</div>
                <div>
                  {shippingCity}, {shippingState} - {shippingPostal}
                </div>
                <div>{shippingCountry}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          FULFILLMENT MODAL (Triggered when Admin clicks "Fulfill")
          =================================================================== */}
      {isFulfillModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl p-5 border shadow-2xl space-y-4 animate-in fade-in zoom-in-95 ${t.card}`}>
            <div className="flex items-center justify-between pb-2 border-b border-current/10">
              <h3 className="font-bold text-sm text-[#18181B] dark:text-[#f5f4ef] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Fulfill Order {displayOrderNum}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsFulfillModalOpen(false)}
                className="p-1 rounded-lg hover:bg-current/10 opacity-60 hover:opacity-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFulfillment} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1 opacity-80">
                  Fulfillment Status
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${t.input}`}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">
                  Carrier Partner
                </label>
                <input
                  type="text"
                  value={modalCarrier}
                  onChange={(e) => setModalCarrier(e.target.value)}
                  placeholder="e.g. Delhivery Express, FedEx, BlueDart"
                  className={`w-full px-3 py-2 rounded-xl border focus:outline-none ${t.input}`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">
                  Tracking AWB Number
                </label>
                <input
                  type="text"
                  value={modalTracking}
                  onChange={(e) => setModalTracking(e.target.value)}
                  placeholder="e.g. DL789456123IN"
                  className={`w-full px-3 py-2 rounded-xl border font-mono focus:outline-none ${t.input}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-current/10">
                <button
                  type="button"
                  onClick={() => setIsFulfillModalOpen(false)}
                  className={`px-3 py-1.5 rounded-xl transition ${t.secondaryButton}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingStatus}
                  className={`px-4 py-1.5 rounded-xl font-bold transition disabled:opacity-50 ${t.primaryButton}`}
                >
                  {isSavingStatus ? "Updating..." : "Update Fulfillment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
