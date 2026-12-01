import React, { useState } from "react";
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  Timer,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Users,
  Award,
  ArrowRight,
  ChevronDown,
  Mail,
  Globe,
  MessageCircle,
} from "lucide-react";
import type { Order, Ticket, Product } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

interface AdminDashboardProps {
  orders: Order[];
  tickets: Ticket[];
  products: Product[];
  onNavigateToTab: (tab: any) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  orders: _orders,
  tickets: _tickets,
  products: _products,
  onNavigateToTab,
}) => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  // Time Range & Chart Hover state
  const [timeRange, setTimeRange] = useState<string>("7d");
  const [hoveredDay, setHoveredDay] = useState<number | null>(3); // Default hover on Thursday (index 3) like in screenshot
  const [activeAiActivityIndex, setActiveAiActivityIndex] = useState(0);

  // 1. Relay 7-Day Conversation Volume (Incoming vs Resolved)
  const volumeData = [
    { day: "Mon", incoming: 220, resolved: 100 },
    { day: "Tue", incoming: 320, resolved: 240 },
    { day: "Wed", incoming: 290, resolved: 330 },
    { day: "Thu", incoming: 460, resolved: 310 }, // Highlighted Thursday peak
    { day: "Fri", incoming: 340, resolved: 370 },
    { day: "Sat", incoming: 180, resolved: 110 },
    { day: "Sun", incoming: 130, resolved: 90 },
  ];

  // 2. Recent Conversations (Omni-channel Queue matching screenshot)
  const recentConversations = [
    {
      id: 1,
      customer: "Bessie Cooper",
      subject: "Where is my order?",
      channel: "WhatsApp",
      channelIcon: MessageCircle,
      channelColor: "text-emerald-500",
      status: "Open",
      statusStyle: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30",
      time: "2m ago",
      category: "Shipping",
      priority: "High",
      sentiment: "Neutral",
    },
    {
      id: 2,
      customer: "Brooklyn Simmons",
      subject: "Payment failed",
      channel: "Website",
      channelIcon: Globe,
      channelColor: "text-indigo-500",
      status: "Resolved",
      statusStyle: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30",
      time: "8m ago",
      category: "Payment",
      priority: "Normal",
      sentiment: "Happy",
    },
    {
      id: 3,
      customer: "Eleanor Pena",
      subject: "Refund request",
      channel: "Email",
      channelIcon: Mail,
      channelColor: "text-amber-500",
      status: "Pending",
      statusStyle: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30",
      time: "14m ago",
      category: "Refund",
      priority: "Urgent",
      sentiment: "Frustrated",
    },
    {
      id: 4,
      customer: "Darlene Robertson",
      subject: "Can't login",
      channel: "WhatsApp",
      channelIcon: MessageCircle,
      channelColor: "text-emerald-500",
      status: "Open",
      statusStyle: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30",
      time: "21m ago",
      category: "Technical",
      priority: "Normal",
      sentiment: "Neutral",
    },
    {
      id: 5,
      customer: "Harsh",
      subject: "Headphones transit tracking",
      channel: "Website",
      channelIcon: Globe,
      channelColor: "text-indigo-500",
      status: "Open",
      statusStyle: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30",
      time: "Just now",
      category: "Shipping",
      priority: "High",
      sentiment: "Positive",
    },
  ];

  // 3. Tickets by Category (ResolveAI Semantic Classification)
  const categories = [
    { name: "Shipping", count: 128, color: "bg-indigo-600", width: "95%" },
    { name: "Payment", count: 86, color: "bg-blue-500", width: "65%" },
    { name: "Refund", count: 64, color: "bg-emerald-500", width: "48%" },
    { name: "Order", count: 52, color: "bg-amber-500", width: "40%" },
    { name: "Technical", count: 41, color: "bg-cyan-500", width: "30%" },
    { name: "Login", count: 28, color: "bg-pink-500", width: "22%" },
  ];

  // 4. AI Activity Feed (Carousel items)
  const aiActivities = [
    {
      id: 1,
      title: "Assigned Bessie Cooper to Theresa Webb",
      time: "2m ago",
      badge: "Smart Dispatch",
    },
    {
      id: 2,
      title: "Auto-triaged ticket #ORD-1006 with Delhivery GPS Telemetry",
      time: "4m ago",
      badge: "Real-time Telemetry",
    },
    {
      id: 3,
      title: "Generated GST Tax Invoice INV-ORD-1001 for Harsh",
      time: "6m ago",
      badge: "Finance Autonomous Tool",
    },
    {
      id: 4,
      title: "Auto-escalated ticket #TKT-1001 due to Frustrated Sentiment",
      time: "9m ago",
      badge: "Sentiment Alert",
    },
  ];

  // 5. Agent Productivity Scorecard (for Supervisor & Admin)
  const agentScorecards = [
    {
      name: "Theresa Webb",
      role: "Senior Support Agent",
      ticketsHandled: 142,
      aht: "3m 48s",
      resolutionRate: 98.4,
      csat: 4.92,
      status: "Online • Handling Tickets",
    },
    {
      name: "Priya Sharma",
      role: "Customer Support Specialist",
      ticketsHandled: 126,
      aht: "4m 12s",
      resolutionRate: 96.2,
      csat: 4.88,
      status: "Online • Active",
    },
    {
      name: "Rahul Mehta",
      role: "Logistics & Carrier Lead",
      ticketsHandled: 98,
      aht: "4m 35s",
      resolutionRate: 94.8,
      csat: 4.82,
      status: "In Call • Telephony",
    },
  ];

  // SVG Chart Dimensions
  const chartWidth = 560;
  const chartHeight = 220;
  const padX = 40;
  const padY = 25;
  const maxVolume = 500;

  const getChartX = (idx: number) => padX + (idx / (volumeData.length - 1)) * (chartWidth - padX * 2);
  const getChartY = (val: number) => chartHeight - padY - (val / maxVolume) * (chartHeight - padY * 2);

  const incomingPoints = volumeData.map((d, i) => `${getChartX(i)},${getChartY(d.incoming)}`).join(" ");
  const resolvedPoints = volumeData.map((d, i) => `${getChartX(i)},${getChartY(d.resolved)}`).join(" ");

  const activeDayData = hoveredDay !== null ? volumeData[hoveredDay] : volumeData[3];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto h-full animate-view-fade-in pb-28">
      {/* 1. Header Bar matching Relay Screenshot */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2">
            <span>Good morning, {user?.name || "Theresa Webb"}</span>
          </h1>
          <p className="text-xs opacity-75 mt-0.5">
            {user?.role === "agent"
              ? "Here's what's happening with your assigned customer queue today."
              : user?.role === "supervisor"
              ? "Here's what's happening with your support team and live escalations today."
              : "Here's what's happening with your enterprise support team today."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-xs ${
              user?.role === "admin"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                : user?.role === "supervisor"
                ? "bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30"
                : "bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            <span>{user?.role || "agent"} Workspace</span>
          </span>
        </div>
      </div>

      {/* 2. Four Metric KPI Cards Strip (Relay Dashboard exact layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Open Conversations */}
        <div className={`p-5 rounded-3xl border shadow-sm transition hover:shadow-md ${t.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold opacity-75">Open conversations</span>
            <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mb-2">128</div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>+12%</span>
            </span>
            <span className="opacity-60 text-[10px] font-normal ml-1">vs yesterday</span>
          </div>
        </div>

        {/* KPI 2: Waiting for Reply */}
        <div className={`p-5 rounded-3xl border shadow-sm transition hover:shadow-md ${t.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold opacity-75">Waiting for reply</span>
            <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mb-2">24</div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-rose-500">
            <span className="px-1.5 py-0.5 rounded-md bg-rose-500/10 text-rose-500 flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" />
              <span>-8%</span>
            </span>
            <span className="opacity-60 text-[10px] font-normal ml-1">vs yesterday</span>
          </div>
        </div>

        {/* KPI 3: Resolved Today */}
        <div className={`p-5 rounded-3xl border shadow-sm transition hover:shadow-md ${t.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold opacity-75">Resolved today</span>
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mb-2">342</div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>+18%</span>
            </span>
            <span className="opacity-60 text-[10px] font-normal ml-1">vs yesterday</span>
          </div>
        </div>

        {/* KPI 4: Avg. Response Time */}
        <div className={`p-5 rounded-3xl border shadow-sm transition hover:shadow-md ${t.card}`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold opacity-75">Avg. response time</span>
            <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
              <Timer className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black tracking-tight mb-2">4m 12s</div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" />
              <span>-8%</span>
            </span>
            <span className="opacity-60 text-[10px] font-normal ml-1">vs yesterday</span>
          </div>
        </div>
      </div>

      {/* 3. Main Two-Column Layout (Matching Relay Screenshot) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ============================================================== */}
        {/* LEFT COLUMN: Conversation Volume Chart + Recent Conversations */}
        {/* ============================================================== */}
        <div className="lg:col-span-2 space-y-6">
          {/* Conversation Volume Chart */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 ${t.card}`}>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-current/10">
              <div>
                <h3 className="font-black text-base">Conversation Volume</h3>
                <p className="text-xs opacity-70">
                  Incoming vs resolved conversations over the last 7 days.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimeRange((prev) => (prev === "7d" ? "today" : "7d"))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${t.secondaryButton}`}
                  title="Toggle time range"
                >
                  <span>{timeRange === "7d" ? "Last 7 days" : "Today"}</span>
                  <ChevronDown className="w-3 h-3 opacity-60" />
                </button>
              </div>
            </div>

            {/* SVG Chart with Interactive Hover Cursor & Tooltip */}
            <div className="relative w-full overflow-x-auto">
              <div className="min-w-[500px] relative">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-56 select-none"
                  onMouseLeave={() => setHoveredDay(3)}
                >
                  {/* Grid Lines */}
                  {[0, 100, 200, 300, 400, 500].map((val) => {
                    const y = getChartY(val);
                    return (
                      <g key={val}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartWidth - padX}
                          y2={y}
                          stroke="currentColor"
                          strokeOpacity="0.08"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padX - 8}
                          y={y + 3}
                          fontSize="9"
                          fill="currentColor"
                          opacity="0.4"
                          textAnchor="end"
                          fontFamily="sans-serif"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical Guide Lines */}
                  {volumeData.map((_d, i) => (
                    <line
                      key={i}
                      x1={getChartX(i)}
                      y1={padY}
                      x2={getChartX(i)}
                      y2={chartHeight - padY}
                      stroke="currentColor"
                      strokeOpacity="0.06"
                      strokeDasharray="2 2"
                    />
                  ))}

                  {/* Active Day Vertical Scrub Cursor */}
                  {hoveredDay !== null && (
                    <line
                      x1={getChartX(hoveredDay)}
                      y1={padY}
                      x2={getChartX(hoveredDay)}
                      y2={chartHeight - padY}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  )}

                  {/* Incoming Polyline (Blue/Indigo) */}
                  <polyline
                    points={incomingPoints}
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Resolved Polyline (Emerald Green) */}
                  <polyline
                    points={resolvedPoints}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data Points */}
                  {volumeData.map((d, i) => {
                    const x = getChartX(i);
                    const yInc = getChartY(d.incoming);
                    const yRes = getChartY(d.resolved);
                    const isHovered = hoveredDay === i;

                    return (
                      <g key={i}>
                        {/* Invisible hover trigger */}
                        <rect
                          x={x - 20}
                          y={0}
                          width={40}
                          height={chartHeight}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredDay(i)}
                        />

                        {/* Incoming Dot */}
                        <circle
                          cx={x}
                          cy={yInc}
                          r={isHovered ? 5 : 3.5}
                          fill="#4F46E5"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />

                        {/* Resolved Dot */}
                        <circle
                          cx={x}
                          cy={yRes}
                          r={isHovered ? 5 : 3.5}
                          fill="#10B981"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />

                        {/* X-axis Day Label */}
                        <text
                          x={x}
                          y={chartHeight - 6}
                          fontSize="10"
                          fontWeight={isHovered ? "bold" : "normal"}
                          fill="currentColor"
                          opacity={isHovered ? 1 : 0.6}
                          textAnchor="middle"
                        >
                          {d.day}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Floating Interactive Tooltip matching Relay Screenshot */}
                {hoveredDay !== null && (
                  <div
                    className={`absolute p-2.5 rounded-xl border shadow-xl text-xs z-10 transition-all pointer-events-none backdrop-blur-md ${
                      t.isDark
                        ? "bg-[#1f1e1a]/95 border-[#3d382b] text-[#f5e7bf]"
                        : "bg-white/95 border-stone-200 text-stone-900 shadow-stone-900/10"
                    }`}
                    style={{
                      left: `${Math.min(
                        Math.max(15, (getChartX(hoveredDay) / chartWidth) * 100),
                        75
                      )}%`,
                      top: "20%",
                    }}
                  >
                    <div className="font-extrabold uppercase text-[10px] tracking-wider mb-1 opacity-70">
                      {hoveredDay === 3 ? "THURSDAY" : volumeData[hoveredDay].day.toUpperCase()}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
                        <span className="opacity-70">Incoming</span>
                        <strong className="font-black ml-auto">{activeDayData.incoming}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        <span className="opacity-70">Resolved</span>
                        <strong className="font-black ml-auto">{activeDayData.resolved}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Conversations Table (Omni-channel Support Table) */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 ${t.card}`}>
            <div className="flex items-center justify-between pb-3 border-b border-current/10">
              <div>
                <h3 className="font-black text-base">Recent Conversations</h3>
                <p className="text-xs opacity-70">Latest customer conversations across channels</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToTab("inbox")}
                className={`text-xs font-bold flex items-center gap-1 hover:underline ${t.accentText}`}
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-current/10 opacity-60 font-bold text-[11px]">
                    <th className="pb-2.5">Customer</th>
                    <th className="pb-2.5">Subject</th>
                    <th className="pb-2.5">Channel</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5">Time</th>
                    <th className="pb-2.5">ResolveAI Tag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-current/10">
                  {recentConversations.map((c) => {
                    const ChannelIcon = c.channelIcon;
                    return (
                      <tr
                        key={c.id}
                        onClick={() => onNavigateToTab("inbox")}
                        className="hover:bg-current/5 transition cursor-pointer"
                      >
                        <td className="py-3 font-bold">{c.customer}</td>
                        <td className="py-3 opacity-80">{c.subject}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-1.5">
                            <ChannelIcon className={`w-3.5 h-3.5 ${c.channelColor}`} />
                            <span>{c.channel}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.statusStyle}`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 opacity-60 font-mono text-[11px]">{c.time}</td>
                        <td className="py-3">
                          <span className="text-[10px] px-2 py-0.5 rounded-md font-extrabold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                            {c.category}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ResolveAI Agent Suggested Responses Banner */}
            {user?.role === "agent" && (
              <div className={`p-4 rounded-2xl border space-y-2 mt-2 ${t.cardMuted} ${t.divider}`}>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>ResolveAI Suggested Responses (Grounding Grounded in MongoDB)</span>
                  </span>
                  <span className="text-[10px] opacity-60">1-Click Insert</span>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigateToTab("inbox")}
                    className="px-3 py-1.5 rounded-xl border font-semibold bg-current/5 hover:bg-current/10 transition text-left"
                  >
                    💬 "Your order ORD-1006 is in transit with Delhivery Express (AWB: DLH776103180)."
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab("inbox")}
                    className="px-3 py-1.5 rounded-xl border font-semibold bg-current/5 hover:bg-current/10 transition text-left"
                  >
                    📦 "Initiated 7-day doorstep replacement with ₹0 pickup fee."
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab("inbox")}
                    className="px-3 py-1.5 rounded-xl border font-semibold bg-current/5 hover:bg-current/10 transition text-left"
                  >
                    📄 "Sent official GST Tax Invoice to customer@shopease.local."
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: AI Activity + Category Distribution + CSAT Gauge */}
        {/* ============================================================== */}
        <div className="space-y-6">
          {/* AI Activity Card (Gradient Purple Card matching Relay Screenshot) */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white shadow-xl space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <h3 className="font-bold text-sm tracking-wide">AI Activity</h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToTab("ai_conversations")}
                className="text-xs opacity-80 hover:opacity-100 flex items-center gap-0.5 transition"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Glowing Activity Capsule */}
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-relaxed">
                  {aiActivities[activeAiActivityIndex].title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-white/70 font-mono">
                    {aiActivities[activeAiActivityIndex].time}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase bg-white/20 text-white">
                    {aiActivities[activeAiActivityIndex].badge}
                  </span>
                </div>
              </div>
            </div>

            {/* Carousel Navigation Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {aiActivities.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveAiActivityIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    activeAiActivityIndex === i ? "bg-white w-4" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Tickets by Category (ResolveAI Semantic Breakdown) */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 ${t.card}`}>
            <div>
              <h3 className="font-black text-base">Tickets by category</h3>
              <p className="text-xs opacity-70">Distribution of support tickets</p>
            </div>

            <div className="space-y-3 pt-1">
              {categories.map((cat, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="opacity-80">{cat.name}</span>
                    <span className="font-black">{cat.count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-current/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cat.color}`}
                      style={{ width: cat.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Satisfaction (CSAT Donut 94% matching Relay Screenshot) */}
          <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 ${t.card}`}>
            <div>
              <h3 className="font-black text-base">Customer Satisfaction</h3>
              <p className="text-xs opacity-70">How customers rated support this week</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              {/* Circular Gauge: 94% */}
              <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-current/10"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-emerald-500"
                    strokeDasharray="94, 100"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-2xl font-black">94%</span>
                </div>
              </div>

              {/* Sentiment Ratings Breakdown */}
              <div className="space-y-2 text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="text-base">😊</span>
                  <span className="opacity-70">Happy</span>
                  <strong className="font-black ml-auto">218</strong>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-base">😐</span>
                  <span className="opacity-70">Neutral</span>
                  <strong className="font-black ml-auto">12</strong>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-base">😞</span>
                  <span className="opacity-70">Unhappy</span>
                  <strong className="font-black ml-auto">4</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Agent Performance Analytics Table (Visible to Supervisor & Admin) */}
      {(user?.role === "supervisor" || user?.role === "admin") && (
        <div className={`p-5 sm:p-6 rounded-3xl border shadow-sm space-y-4 ${t.card}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-current/10">
            <div>
              <h3 className="font-black text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>Support Team Performance & Velocity Scorecard</span>
              </h3>
              <p className="text-xs opacity-70">
                Frontline staff velocity, resolution rate, and CSAT customer ratings
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigateToTab("analytics")}
              className={`text-xs font-bold flex items-center gap-1 hover:underline ${t.accentText}`}
            >
              <span>Detailed Analytics & SLA</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-current/10 opacity-60 font-bold text-[11px]">
                  <th className="pb-2.5">Team Member</th>
                  <th className="pb-2.5">Role</th>
                  <th className="pb-2.5">Inquiries Handled</th>
                  <th className="pb-2.5">Avg Handle Time</th>
                  <th className="pb-2.5">Resolution %</th>
                  <th className="pb-2.5">CSAT Score</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-current/10">
                {agentScorecards.map((agent, i) => (
                  <tr key={i} className="hover:bg-current/5 transition">
                    <td className="py-3 font-bold">{agent.name}</td>
                    <td className="py-3 opacity-70">{agent.role}</td>
                    <td className="py-3 font-mono font-bold">{agent.ticketsHandled}</td>
                    <td className="py-3 font-mono opacity-80">{agent.aht}</td>
                    <td className="py-3">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {agent.resolutionRate}%
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="font-bold text-amber-500 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        <span>{agent.csat} / 5.0</span>
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {agent.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
