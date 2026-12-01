import React, { useState } from "react";
import {
  Truck,
  Search,
  CheckCircle2,
  Sparkles,
  FileText,
  Package,
  MapPin,
  ArrowRight,
} from "lucide-react";
import type { Order } from "../../types";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { OrderDetailsView } from "../common/OrderDetailsView";
import { printTaxInvoice } from "../../utils/invoicePrinter";

interface TrackOrderViewProps {
  orders: Order[];
  onAskAiAboutOrder: (orderNum: string) => void;
  defaultOrderNumber?: string;
}

const getOrderStatusStep = (status: string) => {
  switch (status) {
    case "pending":
      return 1;
    case "processing":
      return 2;
    case "shipped":
      return 3;
    case "delivered":
      return 4;
    default:
      return 1;
  }
};

export const TrackOrderView: React.FC<TrackOrderViewProps> = ({
  orders,
  onAskAiAboutOrder,
  defaultOrderNumber,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [searchQuery, setSearchQuery] = useState(defaultOrderNumber || "");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(() => {
    if (defaultOrderNumber) {
      const defClean = defaultOrderNumber
        .toLowerCase()
        .replace(/^order\s*(?:no\.?|num\.?|#|-)?\s*/i, "")
        .replace(/^ord-?/i, "");
      return (
        orders.find(
          (o) =>
            o.orderNumber.toLowerCase() === defaultOrderNumber.toLowerCase() ||
            o.orderNumber.toLowerCase().replace(/^ord-?/, "") === defClean
        ) || null
      );
    }
    return null;
  });

  const activeOrders = orders.filter(
    (o) => o.status === "processing" || o.status === "shipped" || o.status === "pending"
  );
  const deliveredOrders = orders.filter((o) => o.status === "delivered");
  const inTransitOrders = orders.filter((o) => o.status === "shipped");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim().toLowerCase();
    if (!query) return;

    const cleanQuery = query
      .replace(/^order\s*(?:no\.?|num\.?|#|-)?\s*/i, "")
      .replace(/^ord-?/i, "");

    const found = orders.find((o) => {
      const ordNum = o.orderNumber.toLowerCase();
      const rawNum = ordNum.replace(/^ord-?/, "");
      const tracking = (o.trackingNumber || "").toLowerCase();
      return (
        ordNum === query ||
        rawNum === cleanQuery ||
        ordNum.includes(cleanQuery) ||
        tracking === query ||
        tracking.includes(query)
      );
    });
    if (found) {
      setSelectedOrder(found);
    } else {
      alert(`No shipment found matching "${searchQuery}". Please check the order or tracking number.`);
    }
  };

  // Filtered orders list matching customer dashboard logic
  const filteredOrders = orders.filter((o) => {
    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "active" &&
        (o.status === "processing" || o.status === "shipped" || o.status === "pending")) ||
      (filterStatus === "delivered" && o.status === "delivered") ||
      (filterStatus === "shipped" && o.status === "shipped");

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      o.orderNumber.toLowerCase().includes(query) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(query)) ||
      o.items.some((i) => i.name.toLowerCase().includes(query));

    return matchesFilter && matchesSearch;
  });

  const handleDownloadInvoice = (order: Order) => {
    printTaxInvoice({
      orderNumber: order.orderNumber,
      carrier: order.carrier || "Delhivery Express",
      trackingNumber: order.trackingNumber || "DL789456123IN",
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
      })),
      totalAmount: order.totalAmount,
    });
  };

  if (selectedOrder) {
    return (
      <div className="h-full overflow-y-auto">
        <OrderDetailsView
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          allOrders={orders}
          onSelectOrder={setSelectedOrder}
          isAdmin={false}
          onAskAi={onAskAiAboutOrder}
          customerDetails={{
            name: (selectedOrder as any).customerId?.name || "Harsh",
            email: (selectedOrder as any).customerId?.email || "customer@shopease.local",
            phone: (selectedOrder as any).customerId?.phone || "+91 98765 43210",
            orderCount: orders.length,
          }}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6 pb-28 sm:pb-32 animate-view-fade-in">
      {/* Top Banner Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight flex items-center gap-2.5">
          <Truck className={`w-7 h-7 ${t.accentText}`} />
          <span>Track Your Shipments</span>
        </h1>
        <p className="text-xs opacity-75 mt-0.5">
          Select any order below to view real-time Delhivery GPS tracking, line-haul milestones, and delivery partner contact details.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className={`p-4 rounded-3xl border shadow-md space-y-3 ${t.card}`}>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {[
              { id: "all", label: "All Orders", count: orders.length },
              { id: "active", label: "Active Orders", count: activeOrders.length },
              { id: "delivered", label: "Completed Orders", count: deliveredOrders.length },
              { id: "shipped", label: "In Transit", count: inTransitOrders.length },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                  filterStatus === tab.id
                    ? t.primaryButton
                    : `${t.secondaryButton} opacity-80 hover:opacity-100`
                }`}
              >
                <span>{tab.label}</span>
                <span className="opacity-70 text-[10px]">({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative min-w-[240px] flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 opacity-50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order #, item, AWB..."
                className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border focus:outline-none ${t.input}`}
              />
            </div>

            <button
              type="submit"
              className={`px-3.5 py-1.5 text-xs font-black rounded-xl flex items-center gap-1.5 shadow-sm active:scale-95 transition ${t.primaryButton}`}
              title="Track matching shipment"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track</span>
            </button>
          </form>
        </div>
      </div>

      {/* Shipment Cards Grid (2 Columns) with Green Line Status Stepper */}
      {filteredOrders.length === 0 ? (
        <div className={`p-16 text-center rounded-3xl border space-y-2 ${t.cardMuted} ${t.divider}`}>
          <Package className="w-12 h-12 mx-auto opacity-30" />
          <p className="text-sm font-bold">No shipments found</p>
          <p className="text-xs opacity-70">
            {searchQuery
              ? `No order or AWB matching "${searchQuery}". Please check your number.`
              : "You do not have any orders in this category."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredOrders.map((order) => {
            const stepLevel = getOrderStatusStep(order.status);
            const isDelivered = order.status === "delivered";
            const isShipped = order.status === "shipped";

            return (
              <div
                key={order._id}
                onClick={() => setSelectedOrder(order)}
                className={`p-5 rounded-3xl border shadow-md hover:shadow-xl transition-all duration-200 cursor-pointer space-y-4 hover:border-amber-400/60 ${t.card}`}
              >
                {/* 1. Order Card Header */}
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-current/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`font-mono font-black text-base ${t.accentText}`}>
                        {order.orderNumber}
                      </span>
                      <span className="text-xs opacity-40">•</span>
                      <span className="text-xs opacity-75 font-semibold">
                        {new Date(order.placedAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="text-[11px] opacity-75 mt-0.5">
                      AWB:{" "}
                      <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                        {order.trackingNumber || "DL789456123IN"}
                      </strong>{" "}
                      <span className="opacity-50">({order.carrier || "Delhivery Express"})</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {isDelivered ? (
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1 shadow-xs">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span>COMPLETED</span>
                      </span>
                    ) : isShipped ? (
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center gap-1 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                        <span>ACTIVE · IN TRANSIT</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1 shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                        <span>ACTIVE · PROCESSING</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. The Green Line Status Progress Stepper */}
                <div className={`p-3 rounded-2xl border ${t.cardMuted} ${t.divider}`}>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold">
                    {/* Step 1: Confirmed */}
                    <div className="space-y-1">
                      <div className={`h-1.5 rounded-full ${stepLevel >= 1 ? "bg-emerald-500" : "bg-current/15"}`} />
                      <div className={stepLevel >= 1 ? "text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-0.5" : "opacity-40"}>
                        {stepLevel >= 1 && <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-emerald-500" />}
                        <span className="truncate">Confirmed</span>
                      </div>
                    </div>

                    {/* Step 2: QC Processing */}
                    <div className="space-y-1">
                      <div className={`h-1.5 rounded-full ${stepLevel >= 2 ? "bg-emerald-500" : "bg-current/15"}`} />
                      <div className={stepLevel >= 2 ? "text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-0.5" : "opacity-40"}>
                        {stepLevel >= 2 && <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-emerald-500" />}
                        <span className="truncate">Processing</span>
                      </div>
                    </div>

                    {/* Step 3: In Transit */}
                    <div className="space-y-1">
                      <div className={`h-1.5 rounded-full ${stepLevel >= 3 ? (isDelivered ? "bg-emerald-500" : "bg-blue-500") : "bg-current/15"}`} />
                      <div className={stepLevel >= 3 ? (isDelivered ? "text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-0.5" : "text-blue-600 dark:text-blue-400 flex items-center justify-center gap-0.5") : "opacity-40"}>
                        {stepLevel >= 3 && <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-emerald-500" />}
                        <span className="truncate">In Transit</span>
                      </div>
                    </div>

                    {/* Step 4: Delivered */}
                    <div className="space-y-1">
                      <div className={`h-1.5 rounded-full ${stepLevel >= 4 ? "bg-emerald-500" : "bg-current/15"}`} />
                      <div className={stepLevel >= 4 ? "text-emerald-600 dark:text-emerald-400 font-extrabold flex items-center justify-center gap-0.5" : "opacity-40"}>
                        {stepLevel >= 4 && <CheckCircle2 className="w-2.5 h-2.5 shrink-0 text-emerald-500" />}
                        <span className="truncate">{isDelivered ? "Completed" : "Delivered"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Items Summary Preview */}
                <div className="space-y-1 text-xs">
                  {order.items.slice(0, 2).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center opacity-85">
                      <span className="font-semibold line-clamp-1">
                        {item.name} <span className="opacity-60 text-[11px]">(x{item.quantity})</span>
                      </span>
                      <span className="font-bold shrink-0 ml-2">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                  {order.items.length > 2 && (
                    <div className="text-[10px] opacity-60">+{order.items.length - 2} more item(s)</div>
                  )}
                </div>

                {/* 4. Destination & Action Footer */}
                <div className="pt-3 border-t border-current/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] opacity-75 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">
                        {order.shippingAddress?.city || "Bengaluru"},{" "}
                        {order.shippingAddress?.state || "Karnataka"}
                      </span>
                    </div>
                    <div className="text-xs font-black mt-0.5">
                      <span className="opacity-60 text-[10px] font-normal">Total: </span>
                      <strong className={t.accentText}>₹{order.totalAmount.toLocaleString("en-IN")}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAskAiAboutOrder(order.orderNumber);
                      }}
                      title="Ask AI about this order"
                      className={`p-1.5 rounded-lg border transition ${t.secondaryButton}`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadInvoice(order);
                      }}
                      title="Download GST Invoice"
                      className={`p-1.5 rounded-lg border transition ${t.secondaryButton}`}
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 shadow-sm transition active:scale-95 ${t.primaryButton}`}
                    >
                      <span>Track Live</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
