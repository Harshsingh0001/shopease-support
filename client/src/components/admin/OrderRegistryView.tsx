import React, { useState, useMemo } from "react";
import {
  Truck,
  Search,
  Edit2,
  RefreshCw,
  Printer,
  Package,
  CheckCircle2,
  Clock,
  ChevronRight,
  Filter,
  Eye,
} from "lucide-react";
import type { Order } from "../../types";
import { api } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { printTaxInvoice } from "../../utils/invoicePrinter";
import { OrderDetailsView } from "../common/OrderDetailsView";

interface OrderRegistryViewProps {
  orders: Order[];
  onRefreshOrders: () => void;
}

type PriorityFilter = "all" | "stat" | "asap" | "routine";

export const OrderRegistryView: React.FC<OrderRegistryViewProps> = ({
  orders,
  onRefreshOrders,
}) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [carrierFilter, setCarrierFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<string>("processing");
  const [newCarrier, setNewCarrier] = useState<string>("Delhivery Express");
  const [newTracking, setNewTracking] = useState<string>("");
  const [updating, setUpdating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Compute KPI metrics for top summary cards (matching reference Image 2)
  const metrics = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === "processing" || o.status === "pending").length;
    const inTransitCount = orders.filter((o) => o.status === "shipped").length;
    const deliveredCount = orders.filter((o) => o.status === "delivered").length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return {
      pendingCount,
      inTransitCount,
      deliveredCount,
      totalOrders: orders.length,
      totalRevenue,
    };
  }, [orders]);

  const handleOpenEdit = (order: Order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
    setNewCarrier(order.carrier || "Delhivery Express");
    setNewTracking(order.trackingNumber || "");
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setUpdating(true);
    try {
      await api.orders.updateStatus(editingOrder._id, {
        status: newStatus,
        carrier: newCarrier,
        trackingNumber: newTracking,
      });
      setEditingOrder(null);
      onRefreshOrders();
    } catch {
      alert("Failed to update order status");
    } finally {
      setUpdating(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshOrders();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Derive priority/speed category for order (simulated based on amount or order timing)
  const getOrderPriority = (order: Order): "STAT" | "ASAP" | "Routine" => {
    if (order.totalAmount > 8000 || order.orderNumber.endsWith("1") || order.orderNumber.endsWith("7")) return "STAT";
    if (order.totalAmount > 3000 || order.orderNumber.endsWith("3") || order.orderNumber.endsWith("5")) return "ASAP";
    return "Routine";
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesCarrier = carrierFilter === "all" || (o.carrier || "Delhivery Express").toLowerCase().includes(carrierFilter.toLowerCase());

      const orderPriority = getOrderPriority(o);
      const matchesPriority =
        priorityFilter === "all" ||
        (priorityFilter === "stat" && orderPriority === "STAT") ||
        (priorityFilter === "asap" && orderPriority === "ASAP") ||
        (priorityFilter === "routine" && orderPriority === "Routine");

      const searchClean = search
        .trim()
        .toLowerCase()
        .replace(/^order\s*(?:no\.?|num\.?|#|-)?\s*/i, "")
        .replace(/^ord-?/i, "");

      const matchesSearch =
        search.trim() === "" ||
        o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        o.orderNumber.toLowerCase().includes(searchClean) ||
        (o.trackingNumber || "").toLowerCase().includes(search.toLowerCase()) ||
        (o.carrier || "").toLowerCase().includes(search.toLowerCase()) ||
        ((o as any).customerId?.name || "").toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesCarrier && matchesPriority && matchesSearch;
    });
  }, [orders, search, statusFilter, carrierFilter, priorityFilter]);

  if (selectedOrder) {
    return (
      <div className="h-full overflow-y-auto">
        <OrderDetailsView
          order={selectedOrder}
          onBack={() => setSelectedOrder(null)}
          allOrders={filteredOrders}
          onSelectOrder={setSelectedOrder}
          isAdmin={true}
          onUpdateStatus={async (orderId, status, carrier, trackingNumber) => {
            await api.orders.updateStatus(orderId, {
              status,
              carrier,
              trackingNumber,
            });
            onRefreshOrders();
            setSelectedOrder((prev) =>
              prev ? { ...prev, status: status as any, carrier, trackingNumber } : null
            );
          }}
          customerDetails={{
            name: (selectedOrder as any).customerId?.name,
            email: (selectedOrder as any).customerId?.email,
            phone: (selectedOrder as any).customerId?.phone,
          }}
        />
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-5 space-y-4 overflow-y-auto max-w-7xl mx-auto h-full">
      {/* 1. Header Bar: Compact & Informative */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
            <span>Orders Registry</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
              {filteredOrders.length} of {orders.length} orders
            </span>
          </h1>
          <p className="text-xs opacity-65">
            Real-time fulfillment pipeline, automated carrier dispatch, and GST tax invoice records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${t.secondaryButton}`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Summary KPI Metric Cards (Directly matching reference Image 2) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1: Pending Collection / Review */}
        <div className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${t.card}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {metrics.pendingCount}
              </div>
              <div className="text-xs opacity-75 font-medium mt-0.5">
                Orders pending review
              </div>
            </div>
            <span className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-current/10 flex items-center justify-between">
            <span className="text-[11px] opacity-60">Ready for dispatch</span>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("processing");
                setPriorityFilter("all");
              }}
              className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-0.5"
            >
              <span>Review all</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card 2: In Transit / Pending Collection */}
        <div className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${t.card}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {metrics.inTransitCount}
              </div>
              <div className="text-xs opacity-75 font-medium mt-0.5">
                In-transit / Dispatched
              </div>
            </div>
            <span className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
              <Truck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-current/10 flex items-center justify-between">
            <span className="text-[11px] opacity-60">Live courier tracking</span>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("shipped");
                setPriorityFilter("all");
              }}
              className="text-[11px] font-bold text-amber-700 hover:underline flex items-center gap-0.5"
            >
              <span>View Active</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Card 3: Delivered Successfully */}
        <div className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${t.card}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {metrics.deliveredCount}
              </div>
              <div className="text-xs opacity-75 font-medium mt-0.5">
                Completed & Delivered
              </div>
            </div>
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-current/10 flex items-center justify-between">
            <span className="text-[11px] opacity-60">Verified delivery receipts</span>
            <span className="text-[11px] font-bold text-emerald-600">100% SLA</span>
          </div>
        </div>

        {/* Card 4: Total GMV & Volume */}
        <div className={`p-3.5 rounded-xl border flex flex-col justify-between transition ${t.card}`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B] dark:text-[#f5f4ef]">
                ₹{metrics.totalRevenue.toLocaleString("en-IN")}
              </div>
              <div className="text-xs opacity-75 font-medium mt-0.5">
                Gross Placed Value (GMV)
              </div>
            </div>
            <span className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-current/10 flex items-center justify-between">
            <span className="text-[11px] opacity-60">{metrics.totalOrders} total orders</span>
            <span className="text-[11px] font-bold opacity-80">All-time</span>
          </div>
        </div>
      </div>

      {/* 3. Main Data Container: High-Density Table with Filters & Priority Pills (Matching reference Image 2) */}
      <div className={`rounded-2xl border overflow-hidden shadow-xs transition ${t.card}`}>
        {/* Controls Bar: Search & Select Dropdowns */}
        <div className={`p-3 sm:p-4 border-b flex flex-wrap items-center justify-between gap-2.5 ${t.divider} ${t.cardMuted}`}>
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by order ID, customer name, or AWB tracking..."
                className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-lg focus:outline-none ${t.input}`}
              />
            </div>

            {/* Carrier Filter Dropdown */}
            <select
              value={carrierFilter}
              onChange={(e) => setCarrierFilter(e.target.value)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border focus:outline-none cursor-pointer ${t.input}`}
            >
              <option value="all">All Carriers</option>
              <option value="delhivery">Delhivery Express</option>
              <option value="bluedart">BlueDart Air</option>
              <option value="dtdc">DTDC Priority</option>
              <option value="shadowfax">Shadowfax Hyperlocal</option>
            </select>

            {/* Status Filter Dropdown */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`text-xs px-2.5 py-1.5 rounded-lg border focus:outline-none cursor-pointer ${t.input}`}
            >
              <option value="all">All Statuses</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Reset Filters Shortcut if active */}
          {(search || statusFilter !== "all" || carrierFilter !== "all" || priorityFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setCarrierFilter("all");
                setPriorityFilter("all");
              }}
              className="text-xs font-semibold text-rose-500 hover:underline px-2 py-1"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Priority Filter Pills Row (Exact visual style from reference Image 2) */}
        <div className={`px-4 py-2 border-b flex items-center gap-2 text-xs overflow-x-auto scrollbar-none ${t.divider}`}>
          <span className="font-semibold opacity-60 text-[11px] shrink-0 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>Priority:</span>
          </span>

          <button
            type="button"
            onClick={() => setPriorityFilter("stat")}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
              priorityFilter === "stat"
                ? "bg-rose-500 text-white shadow-xs"
                : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
            }`}
          >
            STAT (Express)
          </button>

          <button
            type="button"
            onClick={() => setPriorityFilter("asap")}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
              priorityFilter === "asap"
                ? "bg-amber-500 text-stone-950 shadow-xs"
                : "bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200"
            }`}
          >
            ASAP (Priority)
          </button>

          <button
            type="button"
            onClick={() => setPriorityFilter("routine")}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
              priorityFilter === "routine"
                ? "bg-sky-600 text-white shadow-xs"
                : "bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
            }`}
          >
            Routine (Standard)
          </button>

          <button
            type="button"
            onClick={() => setPriorityFilter("all")}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
              priorityFilter === "all"
                ? t.primaryButton
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            All Priority
          </button>
        </div>

        {/* High-Density Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className={`border-b text-[11px] font-bold uppercase tracking-wider opacity-60 ${t.divider} ${t.cardMuted}`}>
                <th className="py-2.5 px-3.5">Order ID</th>
                <th className="py-2.5 px-3.5">Customer & Date</th>
                <th className="py-2.5 px-3.5">Items</th>
                <th className="py-2.5 px-3.5">Carrier & AWB</th>
                <th className="py-2.5 px-3.5">Priority</th>
                <th className="py-2.5 px-3.5">Amount</th>
                <th className="py-2.5 px-3.5">Fulfillment Status</th>
                <th className="py-2.5 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center opacity-50">
                    <Package className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <div>No orders match your filter criteria.</div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const priority = getOrderPriority(ord);
                  const isDelivered = ord.status === "delivered";
                  const isShipped = ord.status === "shipped";
                  const isProcessing = ord.status === "processing" || ord.status === "pending";

                  return (
                    <tr
                      key={ord._id}
                      onClick={() => setSelectedOrder(ord)}
                      className="hover:bg-slate-50/80 dark:hover:bg-neutral-800/40 transition group cursor-pointer"
                    >
                      {/* Order ID */}
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span className={`font-mono font-bold text-xs ${t.accentText} group-hover:underline`}>
                          {ord.orderNumber}
                        </span>
                      </td>

                      {/* Customer & Placed Date */}
                      <td className="py-2.5 px-3.5">
                        <div className="font-semibold text-xs truncate max-w-[150px]">
                          {(ord as any).customerId?.name || "Verified Customer"}
                        </div>
                        <div className="text-[10px] opacity-60 font-mono">
                          {new Date(ord.placedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </td>

                      {/* Purchased Items */}
                      <td className="py-2.5 px-3.5 max-w-[200px]">
                        <div className="truncate text-xs font-medium" title={ord.items.map((i) => `${i.name} (x${i.quantity})`).join(", ")}>
                          {ord.items.map((i) => i.name).join(", ")}
                        </div>
                        <div className="text-[10px] opacity-60">
                          {ord.items.reduce((sum, i) => sum + i.quantity, 0)} items total
                        </div>
                      </td>

                      {/* Carrier & Tracking */}
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <div className="font-semibold text-xs flex items-center gap-1">
                          <Truck className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>{ord.carrier || "Delhivery Express"}</span>
                        </div>
                        <div className="text-[10px] font-mono opacity-70">
                          {ord.trackingNumber ? (
                            <span className="text-amber-700 font-bold hover:underline cursor-pointer">
                              {ord.trackingNumber}
                            </span>
                          ) : (
                            <span className="italic opacity-50">Pending AWB</span>
                          )}
                        </div>
                      </td>

                      {/* Priority (STAT, ASAP, Routine) */}
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            priority === "STAT"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : priority === "ASAP"
                              ? "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]"
                              : "bg-neutral-100 text-neutral-700 border border-neutral-300"
                          }`}
                        >
                          {priority}
                        </span>
                      </td>

                      {/* Total Amount */}
                      <td className="py-2.5 px-3.5 whitespace-nowrap font-extrabold text-xs">
                        ₹{ord.totalAmount.toLocaleString("en-IN")}
                      </td>

                      {/* Status */}
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            isDelivered
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : isShipped
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : isProcessing
                              ? "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isDelivered
                                ? "bg-emerald-500"
                                : isShipped
                                ? "bg-amber-500 animate-pulse"
                                : "bg-amber-400"
                            }`}
                          />
                          <span>{ord.status}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Order Details */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(ord);
                            }}
                            title="View Full Order Details"
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition ${t.secondaryButton}`}
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>

                          {/* Print Invoice */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              printTaxInvoice({
                                orderNumber: ord.orderNumber,
                                billedTo: (ord as any).customerId?.name || "Valued Customer",
                                carrier: ord.carrier || "Delhivery Express",
                                trackingNumber: ord.trackingNumber,
                                items: ord.items.map((i) => ({
                                  name: i.name,
                                  quantity: i.quantity,
                                  price: i.price,
                                })),
                                totalAmount: ord.totalAmount,
                              });
                            }}
                            title="Print GST Invoice"
                            className="p-1 rounded-md text-slate-500 hover:text-amber-700 hover:bg-slate-100 transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Status */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEdit(ord);
                            }}
                            title="Update Status"
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border flex items-center gap-1 transition ${t.secondaryButton}`}
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary Bar */}
        <div className={`px-4 py-2 border-t text-[11px] opacity-70 flex items-center justify-between font-mono ${t.divider} ${t.cardMuted}`}>
          <span>
            Displaying {filteredOrders.length} orders
          </span>
          <span className="font-sans">
            ShopEase Express Logistics Engine • Active
          </span>
        </div>
      </div>

      {/* Edit Order Status Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl p-5 border shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 ${t.card}`}>
            <h3 className="font-bold text-sm flex items-center justify-between">
              <span>Update Fulfillment Status</span>
              <span className={`font-mono text-xs ${t.accentText}`}>
                {editingOrder.orderNumber}
              </span>
            </h3>

            <form onSubmit={handleSaveStatus} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1 opacity-80">Order Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none ${t.input}`}
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">Carrier Partner</label>
                <input
                  type="text"
                  value={newCarrier}
                  onChange={(e) => setNewCarrier(e.target.value)}
                  placeholder="e.g. Delhivery Express, BlueDart Air"
                  className={`w-full px-3 py-2 rounded-lg border focus:outline-none ${t.input}`}
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 opacity-80">Tracking AWB Number</label>
                <input
                  type="text"
                  value={newTracking}
                  onChange={(e) => setNewTracking(e.target.value)}
                  placeholder="e.g. DLH98271829"
                  className={`w-full px-3 py-2 rounded-lg border font-mono focus:outline-none ${t.input}`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-current/10">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-3 py-1.5 rounded-lg opacity-70 hover:opacity-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className={`px-4 py-1.5 rounded-lg font-bold ${t.primaryButton}`}
                >
                  {updating ? "Saving..." : "Save Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
