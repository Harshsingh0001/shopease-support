import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Power,
  Database,
  Cpu,
  Clock,
  AlertTriangle,
  RefreshCw,
  LogOut,
  MessageSquare,
  Activity,
  Lock,
  Key,
  CheckCircle2,
  XCircle,
  Sparkles,
  Globe,
  Laptop,
  Server,
  ArrowUpCircle,
  ArrowDownCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { api } from "../../services/api";
import { getSocket } from "../../services/socket";

interface SuperAdminTelemetry {
  uptimeSeconds: number;
  environment: string;
  currentServerTier?: "local" | "live";
  nodeVersion: string;
  platform: string;
  databaseConnected: boolean;
  blocked503Requests: number;
  memoryUsage: {
    heapUsedMB: number;
    heapTotalMB: number;
    rssMB: number;
  };
}

interface MaintenanceHistoryItem {
  state: boolean;
  targetEnv?: "local" | "live";
  toggledBy: string;
  toggledAt: string;
  reason?: string;
  announcementMessage?: string;
}

interface EnvironmentConfig {
  name: string;
  tier: "local" | "live";
  maintenance: boolean;
  allowBypassKey?: boolean;
  announcementMessage: string;
  estimatedDowntime?: string;
  lastToggledBy?: string;
  lastToggledAt?: string;
  history?: MaintenanceHistoryItem[];
}

export const SuperAdminControlView: React.FC = () => {
  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    return localStorage.getItem("shopease_superadmin_token");
  });

  const adminEmail = "superadmin@shopease.ai";
  const [adminPrivateKey, setAdminPrivateKey] = useState("");
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Environment Selector Tab: "live" | "local"
  const [selectedEnv, setSelectedEnv] = useState<"live" | "local">("live");
  const [currentServerTier, setCurrentServerTier] = useState<"local" | "live">("local");

  // Multi-environment status store
  const [environments, setEnvironments] = useState<{
    local: EnvironmentConfig;
    live: EnvironmentConfig;
  }>({
    local: {
      name: "Local Development",
      tier: "local",
      maintenance: false,
      allowBypassKey: true,
      announcementMessage: "ShopEase local development environment is undergoing maintenance.",
    },
    live: {
      name: "Live Production",
      tier: "live",
      maintenance: false,
      allowBypassKey: true,
      announcementMessage: "ShopEase is undergoing essential cloud infrastructure updates. Service will resume shortly.",
    },
  });

  // Active status & Telemetry
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [estimatedDowntime, setEstimatedDowntime] = useState("");
  const [telemetry, setTelemetry] = useState<SuperAdminTelemetry | null>(null);
  const [allHistory, setAllHistory] = useState<MaintenanceHistoryItem[]>([]);

  // Action modal states
  const [isToggling, setIsToggling] = useState(false);
  const [isTogglingBypassKey, setIsTogglingBypassKey] = useState(false);
  const [targetActionState, setTargetActionState] = useState<boolean | null>(null);
  const [isUpdatingAnnouncement, setIsUpdatingAnnouncement] = useState(false);
  const [toggleReasonInput, setToggleReasonInput] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    if (!sessionToken || !sessionToken.trim()) {
      setLoadingStatus(false);
      return;
    }
    try {
      setLoadingStatus(true);
      const res = await api.superadmin.getStatus(sessionToken);

      if (res.currentServerTier) {
        setCurrentServerTier(res.currentServerTier);
      }

      if (res.environments) {
        setEnvironments(res.environments as any);
      }

      setTelemetry(res.telemetry);
      setAllHistory(res.history || []);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "";
      if (
        errMsg.includes("Unauthorized") ||
        errMsg.includes("Forbidden") ||
        errMsg.includes("SuperAdmin") ||
        errMsg.includes("401") ||
        errMsg.includes("403")
      ) {
        localStorage.removeItem("shopease_superadmin_token");
        setSessionToken(null);
      } else {
        console.warn("Could not fetch superadmin status:", err);
      }
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    if (!sessionToken) return;
    fetchStatus();
    // Auto-refresh telemetry every 10 seconds while logged in
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [sessionToken]);

  // Real-time WebSocket listener for SuperAdmin infrastructure status sync
  useEffect(() => {
    const socket = getSocket();
    const handleSocketMaintenance = (data: {
      maintenance?: boolean;
      targetEnv?: "local" | "live";
      announcementMessage?: string;
      estimatedDowntime?: string;
    }) => {
      if (data?.targetEnv && typeof data.maintenance === "boolean") {
        setEnvironments((prev) => {
          const envKey = data.targetEnv!;
          if (!prev[envKey]) return prev;
          return {
            ...prev,
            [envKey]: {
              ...prev[envKey],
              maintenance: data.maintenance!,
              announcementMessage: data.announcementMessage || prev[envKey].announcementMessage,
              estimatedDowntime: data.estimatedDowntime || prev[envKey].estimatedDowntime,
            },
          };
        });
      }
    };

    socket.on("system:maintenance", handleSocketMaintenance);
    return () => {
      socket.off("system:maintenance", handleSocketMaintenance);
    };
  }, []);

  // Sync inputs whenever selectedEnv or environments update
  useEffect(() => {
    const currentEnvData = environments[selectedEnv];
    if (currentEnvData) {
      setAnnouncementMessage(currentEnvData.announcementMessage || "");
      setEstimatedDowntime(currentEnvData.estimatedDowntime || "");
    }
  }, [selectedEnv, environments]);

  const activeEnvConfig = environments[selectedEnv];
  const isSelectedEnvDown = Boolean(activeEnvConfig?.maintenance);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPrivateKey.trim() || !adminPassword.trim()) {
      setAuthError("Please enter both Private Key and Password.");
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await api.superadmin.login({
        email: adminEmail.trim(),
        privateKey: adminPrivateKey.trim(),
        password: adminPassword.trim(),
        key: adminPrivateKey.trim(),
      });
      if (res.token) {
        localStorage.setItem("shopease_superadmin_token", res.token);
        localStorage.setItem("shopease_dev_bypass", adminPrivateKey.trim());
        setSessionToken(res.token);
        setToastMessage("SuperAdmin authenticated. 24/7 Controls Live.");
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Invalid SuperAdmin Credentials";
      setAuthError(errMsg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.superadmin.logout();
    } catch {}
    localStorage.removeItem("shopease_superadmin_token");
    setSessionToken(null);
  };

  const openConfirmModal = (turnDown: boolean) => {
    setTargetActionState(turnDown);
    setToggleReasonInput("");
    setShowConfirmModal(true);
  };

  const executeToggle = async () => {
    if (!sessionToken || targetActionState === null) return;
    setIsToggling(true);
    setShowConfirmModal(false);

    try {
      const res = await api.superadmin.toggle(sessionToken, {
        active: targetActionState,
        env: selectedEnv,
        reason: toggleReasonInput.trim() || undefined,
        announcementMessage: announcementMessage.trim() || undefined,
        estimatedDowntime: estimatedDowntime.trim() || undefined,
      });

      // Update state for selected environment locally
      setEnvironments((prev) => ({
        ...prev,
        [selectedEnv]: {
          ...prev[selectedEnv],
          maintenance: res.maintenance,
          allowBypassKey: res.maintenance ? true : prev[selectedEnv].allowBypassKey,
          lastToggledBy: "SuperAdmin",
          lastToggledAt: new Date().toISOString(),
        },
      }));

      setToastMessage(res.message);
      setTimeout(() => setToastMessage(null), 5000);
      setToggleReasonInput("");
      fetchStatus();
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Failed to toggle maintenance state";
      if (
        errMsg.includes("Unauthorized") ||
        errMsg.includes("Forbidden") ||
        errMsg.includes("SuperAdmin")
      ) {
        localStorage.removeItem("shopease_superadmin_token");
        setSessionToken(null);
        setAuthError("Session expired or unauthorized. Please re-authenticate.");
      } else {
        alert(errMsg);
      }
    } finally {
      setIsToggling(false);
      setTargetActionState(null);
    }
  };

  const handleToggleBypassKey = async () => {
    if (!sessionToken) return;
    try {
      setIsTogglingBypassKey(true);
      const currentAllowed = environments[selectedEnv]?.allowBypassKey !== false;
      const targetAllowed = !currentAllowed;

      const res = await api.superadmin.toggleBypassKey(sessionToken, {
        env: selectedEnv,
        allowed: targetAllowed,
      });

      if (res.success) {
        setEnvironments((prev) => ({
          ...prev,
          [selectedEnv]: {
            ...prev[selectedEnv],
            allowBypassKey: res.allowBypassKey,
          },
        }));
        setToastMessage(res.message);
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (err: unknown) {
      console.warn("Could not toggle bypass key:", err);
      setToastMessage("Failed to update test bypass key state.");
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setIsTogglingBypassKey(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setIsUpdatingAnnouncement(true);

    try {
      await api.superadmin.updateAnnouncement(sessionToken, {
        announcementMessage: announcementMessage.trim(),
        estimatedDowntime: estimatedDowntime.trim(),
        env: selectedEnv,
      });
      setEnvironments((prev) => ({
        ...prev,
        [selectedEnv]: {
          ...prev[selectedEnv],
          announcementMessage: announcementMessage.trim(),
          estimatedDowntime: estimatedDowntime.trim(),
        },
      }));
      setToastMessage(`Public announcement updated for [${selectedEnv.toUpperCase()}].`);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update announcement");
    } finally {
      setIsUpdatingAnnouncement(false);
    }
  };

  const formatUptime = (sec: number): string => {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    return `${m}m ${s}s`;
  };

  // Filter history for current selected tab or combined
  const relevantHistory = allHistory.filter((item) => {
    if (!item.targetEnv) return true;
    return item.targetEnv === selectedEnv;
  });

  return (
    <div className="min-h-screen bg-[#070705] text-[#f5f4ef] font-sans select-none flex flex-col justify-between">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-950 font-bold shadow-2xl flex items-center gap-2 text-xs animate-bounce border border-amber-300">
          <Sparkles className="w-4 h-4 text-stone-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && targetActionState !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#14120e] border border-amber-500/40 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  targetActionState ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                <Power className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white">
                    {targetActionState
                      ? `Turn [${selectedEnv.toUpperCase()}] DOWN (503)?`
                      : `Turn [${selectedEnv.toUpperCase()}] UP (LIVE 200)?`}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {selectedEnv === "live" ? "Live Cloud" : "Local Dev"}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1">
                  {targetActionState
                    ? `All public visitors, checkouts, and staff on the ${selectedEnv.toUpperCase()} environment will instantly be blocked with HTTP 503.`
                    : `The storefront and consoles on ${selectedEnv.toUpperCase()} will be fully restored to public traffic.`}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                Reason for this action (optional for audit log):
              </label>
              <input
                type="text"
                value={toggleReasonInput}
                onChange={(e) => setToggleReasonInput(e.target.value)}
                placeholder={targetActionState ? "e.g. Scheduled cloud maintenance" : "e.g. Upgrade complete, restoring traffic"}
                className="w-full px-3.5 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-neutral-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeToggle}
                disabled={isToggling}
                className={`px-4 py-2 rounded-xl text-xs font-black shadow-lg transition active:scale-95 ${
                  targetActionState
                    ? "bg-rose-600 hover:bg-rose-500 text-white"
                    : "bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold"
                }`}
              >
                {isToggling
                  ? "Applying..."
                  : targetActionState
                  ? `Confirm Turn ${selectedEnv.toUpperCase()} DOWN`
                  : `Confirm Turn ${selectedEnv.toUpperCase()} UP`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="border-b border-amber-500/20 bg-[#0d0b08]/80 backdrop-blur-xl px-4 sm:px-8 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400/20 to-yellow-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-tight text-white">
                  ShopEase<span className="text-amber-400">.ai</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  SuperAdmin 24/7 Ops
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 font-mono">
                Environment-Targeted Shutter & Up/Down Control Center
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Host Tier Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono text-neutral-300">
              <Server className="w-3.5 h-3.5 text-amber-400" />
              <span>Host Tier:</span>
              <span className="font-bold text-amber-300 uppercase">{currentServerTier}</span>
            </div>

            {sessionToken && (
              <button
                type="button"
                onClick={handleLogout}
                title="End SuperAdmin Session"
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1 space-y-6">
        {!sessionToken ? (
          /* =========================================================================
             SCREEN 1: SuperAdmin Security Gate / Unlock Form
             ========================================================================= */
          <div className="max-w-md mx-auto my-10 p-8 rounded-3xl bg-[#110f0b] border border-amber-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.85)] text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 mx-auto flex items-center justify-center text-amber-400 shadow-inner">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-1">
                <span>ROOT INFRASTRUCTURE GATE</span>
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">SuperAdmin Console</h2>
              <p className="text-xs text-neutral-400">
                Sign in with root administrative credentials for 24/7 environment shutter control.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              {/* Field 1: Private Key */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Private Key:
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type={showPrivateKey ? "text" : "password"}
                    required
                    value={adminPrivateKey}
                    onChange={(e) => setAdminPrivateKey(e.target.value)}
                    placeholder="Enter Private Key (e.g. Dadaji815@#)"
                    autoFocus
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/60 border border-amber-500/25 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400 font-mono tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPrivateKey(!showPrivateKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    {showPrivateKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Field 2: Password */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                  Password:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter SuperAdmin password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black/60 border border-amber-500/25 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400 font-mono tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-stone-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{authLoading ? "Verifying..." : "Sign In to Operations Console"}</span>
              </button>
            </form>

            {/* Quick Master Key Buttons */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-left space-y-2">
              <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>Quick Autofill Credentials:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setAdminPrivateKey("Dadaji815@#")}
                  className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-amber-500/20 text-neutral-300 hover:text-amber-300 border border-white/10 text-[10px] font-mono transition"
                >
                  Key: Dadaji815@#
                </button>
                <button
                  type="button"
                  onClick={() => setAdminPassword("bitmax#super")}
                  className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-amber-500/20 text-neutral-300 hover:text-amber-300 border border-white/10 text-[10px] font-mono transition"
                >
                  Pass: bitmax#super
                </button>
              </div>
            </div>

            <div className="text-[11px] text-neutral-500 flex items-center justify-center gap-1.5 font-mono">
              <Lock className="w-3 h-3 text-amber-500/70" />
              <span>Protected by 5-Strike IP Lockout & Zero-Leak Headers</span>
            </div>
          </div>
        ) : (
          /* =========================================================================
             SCREEN 2: Dual-Tab Control Center (Live vs Local)
             ========================================================================= */
          <div className="space-y-6">
            {/* ENVIRONMENT TABS: LIVE vs LOCAL */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-2 bg-[#12100c] border border-amber-500/30 rounded-2xl">
              <div className="flex items-center gap-2">
                {/* TAB 1: LIVE (PRODUCTION) */}
                <button
                  type="button"
                  onClick={() => setSelectedEnv("live")}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs font-black transition-all ${
                    selectedEnv === "live"
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-lg shadow-amber-500/20 scale-102"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <div className="text-left">
                    <div className="leading-tight">Live Production</div>
                    <div className="text-[10px] font-mono font-normal opacity-80">
                      {environments.live.maintenance ? "Status: DOWN (503)" : "Status: UP (200 OK)"}
                    </div>
                  </div>
                  <span
                    className={`ml-2 w-2.5 h-2.5 rounded-full ${
                      environments.live.maintenance ? "bg-rose-500 animate-pulse" : "bg-emerald-500"
                    }`}
                  />
                </button>

                {/* TAB 2: LOCAL (DEVELOPMENT) */}
                <button
                  type="button"
                  onClick={() => setSelectedEnv("local")}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs font-black transition-all ${
                    selectedEnv === "local"
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-950 shadow-lg shadow-amber-500/20 scale-102"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Laptop className="w-4 h-4" />
                  <div className="text-left">
                    <div className="leading-tight">Local Development</div>
                    <div className="text-[10px] font-mono font-normal opacity-80">
                      {environments.local.maintenance ? "Status: DOWN (503)" : "Status: UP (200 OK)"}
                    </div>
                  </div>
                  <span
                    className={`ml-2 w-2.5 h-2.5 rounded-full ${
                      environments.local.maintenance ? "bg-rose-500 animate-pulse" : "bg-emerald-500"
                    }`}
                  />
                </button>
              </div>

              {/* Status summary of both tiers */}
              <div className="flex items-center gap-3 px-3 text-[11px] font-mono text-neutral-400">
                <span>Active Target:</span>
                <span className="font-bold text-amber-300 uppercase underline tracking-wider">
                  {selectedEnv === "live" ? "🌐 Live (Production Cloud)" : "💻 Local (Development Machine)"}
                </span>
              </div>
            </div>

            {/* HERO MASTER SHUTTER SWITCH CARD FOR SELECTED ENVIRONMENT */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden ${
                isSelectedEnvDown
                  ? "bg-gradient-to-b from-[#1c0d0d] via-[#120808] to-[#0a0404] border-rose-500/40 shadow-[0_15px_40px_rgba(244,63,94,0.15)]"
                  : "bg-gradient-to-b from-[#0c1a14] via-[#08120e] to-[#040a08] border-emerald-500/40 shadow-[0_15px_40px_rgba(16,185,129,0.15)]"
              }`}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 z-10 relative">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        isSelectedEnvDown
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      }`}
                    >
                      {selectedEnv === "live" ? "Live Production Shutter" : "Local Development Shutter"}
                    </span>
                    <span className="text-xs text-neutral-400">
                      Last updated: {activeEnvConfig?.lastToggledAt ? new Date(activeEnvConfig.lastToggledAt).toLocaleString() : "Recently"}
                      {activeEnvConfig?.lastToggledBy ? ` by ${activeEnvConfig.lastToggledBy}` : ""}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    {isSelectedEnvDown ? (
                      <span className="text-rose-400 flex items-center gap-2.5">
                        <XCircle className="w-7 h-7" />
                        <span>[{selectedEnv.toUpperCase()}] is DOWN (503 Maintenance)</span>
                      </span>
                    ) : (
                      <span className="text-emerald-400 flex items-center gap-2.5">
                        <CheckCircle2 className="w-7 h-7" />
                        <span>[{selectedEnv.toUpperCase()}] is UP & LIVE (200 OK)</span>
                      </span>
                    )}
                  </h1>

                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    {isSelectedEnvDown
                      ? selectedEnv === "live"
                        ? "Production cloud traffic is blocked with HTTP 503. Live customers, buyers, and regular admins see the scheduled maintenance screen. Local development remains unaffected unless toggled."
                        : "Local workstation server routes are blocked with HTTP 503. Test browsers and agents see the maintenance screen. Production cloud remains unaffected unless toggled."
                      : selectedEnv === "live"
                      ? "Production cloud operations, MongoDB product catalog, order checkouts, AI Assistant (Biraa), and agent workspaces are operating with 100% live availability."
                      : "Local development server is operating normally. Developer testing and APIs are accepting normal requests."}
                  </p>
                </div>

                {/* INDEPENDENT UP & DOWN BUTTONS AS REQUESTED */}
                <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                  {/* BUTTON 1: TURN UP */}
                  <button
                    type="button"
                    onClick={() => openConfirmModal(false)}
                    disabled={isToggling || !isSelectedEnvDown}
                    className={`px-5 py-3.5 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                      !isSelectedEnvDown
                        ? "bg-white/5 text-neutral-500 border border-white/10 cursor-not-allowed"
                        : "bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-stone-950 shadow-emerald-500/30 hover:scale-102"
                    }`}
                  >
                    <ArrowUpCircle className="w-5 h-5 text-emerald-400 group-hover:animate-bounce" />
                    <span>Bring {selectedEnv.toUpperCase()} UP (Live 200)</span>
                  </button>

                  {/* BUTTON 2: TURN DOWN */}
                  <button
                    type="button"
                    onClick={() => openConfirmModal(true)}
                    disabled={isToggling || isSelectedEnvDown}
                    className={`px-5 py-3.5 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 ${
                      isSelectedEnvDown
                        ? "bg-white/5 text-neutral-500 border border-white/10 cursor-not-allowed"
                        : "bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white shadow-rose-600/30 hover:scale-102"
                    }`}
                  >
                    <ArrowDownCircle className="w-5 h-5 text-rose-300" />
                    <span>Bring {selectedEnv.toUpperCase()} DOWN (503)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* LIVE TELEMETRY & METRICS GRID */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-400" />
                  <span>Real-Time System Telemetry & Cluster Health</span>
                </h3>
                <button
                  type="button"
                  onClick={fetchStatus}
                  disabled={loadingStatus}
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingStatus ? "animate-spin" : ""}`} />
                  <span>Refresh Telemetry</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Metric 1: Uptime */}
                <div className="p-4 rounded-2xl bg-[#110f0b] border border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-[11px] font-mono">Server Uptime</span>
                    <Clock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-lg font-black text-white font-mono">
                    {telemetry ? formatUptime(telemetry.uptimeSeconds) : "..."}
                  </div>
                  <span className="text-[10px] text-neutral-500">Continuous backend process</span>
                </div>

                {/* Metric 2: Blocked 503 Requests */}
                <div className="p-4 rounded-2xl bg-[#110f0b] border border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-[11px] font-mono">Deflected 503 Calls</span>
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-lg font-black text-rose-400 font-mono">
                    {telemetry?.blocked503Requests ?? 0}
                  </div>
                  <span className="text-[10px] text-neutral-500">Deflected unauthorized hits</span>
                </div>

                {/* Metric 3: Database */}
                <div className="p-4 rounded-2xl bg-[#110f0b] border border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-[11px] font-mono">MongoDB Database</span>
                    <Database className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-lg font-black text-emerald-400 font-mono flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>{telemetry?.databaseConnected ? "Connected" : "Reconnecting"}</span>
                  </div>
                  <span className="text-[10px] text-neutral-500">SystemConfig multi-tier sync</span>
                </div>

                {/* Metric 4: Memory Usage */}
                <div className="p-4 rounded-2xl bg-[#110f0b] border border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span className="text-[11px] font-mono">RAM Consumption</span>
                    <Cpu className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-lg font-black text-white font-mono">
                    {telemetry?.memoryUsage?.heapUsedMB ?? 0} MB / {telemetry?.memoryUsage?.heapTotalMB ?? 0} MB
                  </div>
                  <span className="text-[10px] text-neutral-500">Node {telemetry?.nodeVersion}</span>
                </div>
              </div>
            </div>

            {/* TWO-COLUMN CONFIGURATION SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Card A: Public Maintenance Announcement Customizer */}
              <div className="p-6 rounded-3xl bg-[#110f0b] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Public Notice for [{selectedEnv.toUpperCase()}]
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        Custom 503 screen message for {selectedEnv === "live" ? "Live visitors" : "Local testers"}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {selectedEnv.toUpperCase()}
                  </span>
                </div>

                <form onSubmit={handleSaveAnnouncement} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-neutral-400">
                      Announcement Text:
                    </label>
                    <textarea
                      rows={3}
                      value={announcementMessage}
                      onChange={(e) => setAnnouncementMessage(e.target.value)}
                      placeholder="e.g. ShopEase is undergoing essential infrastructure updates. Service will resume shortly."
                      className="w-full p-3 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-neutral-400">
                      Estimated Downtime (optional):
                    </label>
                    <input
                      type="text"
                      value={estimatedDowntime}
                      onChange={(e) => setEstimatedDowntime(e.target.value)}
                      placeholder="e.g. Expected completion: 30 minutes"
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-neutral-500">
                      Saved to {selectedEnv === "live" ? "maintenance_live" : "maintenance_local"}
                    </span>
                    <button
                      type="submit"
                      disabled={isUpdatingAnnouncement}
                      className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition"
                    >
                      {isUpdatingAnnouncement ? "Saving..." : `Update ${selectedEnv.toUpperCase()} Notice`}
                    </button>
                  </div>
                </form>
              </div>

              {/* Card B: Developer Test Bypass Key Control & Lockdown */}
              <div className="p-6 rounded-3xl bg-[#110f0b] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <Key className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">
                        Test Bypass Key [{selectedEnv.toUpperCase()}]
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        Controls developer bypass during maintenance
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      environments[selectedEnv]?.allowBypassKey !== false
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {environments[selectedEnv]?.allowBypassKey !== false ? "KEY ENABLED" : "TOTAL LOCKDOWN"}
                  </span>
                </div>

                {/* Status explanation */}
                <div
                  className={`p-4 rounded-2xl border transition ${
                    environments[selectedEnv]?.allowBypassKey !== false
                      ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                      : "bg-rose-950/20 border-rose-500/30 text-rose-200"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {environments[selectedEnv]?.allowBypassKey !== false ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs space-y-1">
                      <div className="font-bold">
                        {environments[selectedEnv]?.allowBypassKey !== false
                          ? isSelectedEnvDown
                            ? "Bypass Key is Currently ACTIVE (Server is DOWN)"
                            : "Bypass Key Ready (Activates when Server is DOWN)"
                          : "Total Lockdown ACTIVE (Key Disabled by SuperAdmin)"}
                      </div>
                      <p className="text-[11px] opacity-80 leading-relaxed">
                        {environments[selectedEnv]?.allowBypassKey !== false
                          ? isSelectedEnvDown
                            ? "Server is currently DOWN (503). Authorized testers and developers can bypass the 503 maintenance page using master key /Dadaji815@# to access /test/login, /test/customer, and /test/admin."
                            : "Server is currently UP (200 OK). Developer test links and bypass keys are inactive while the system is live. They turn ON automatically as soon as the server is turned DOWN."
                          : "No one can bypass using the test key. Any bypass attempt is rejected with HTTP 403 Forbidden. Only SuperAdmin can manage this console."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Auto-enable rule note */}
                <div className="p-3 rounded-2xl bg-black/40 border border-white/5 text-[11px] text-neutral-400 space-y-1">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Auto-Enable Rule:</span>
                  </div>
                  <p className="leading-relaxed">
                    Test link only turns on automatically when SuperAdmin turns DOWN any server [{selectedEnv.toUpperCase()}]. If the server is UP (200 OK) or if SuperAdmin toggles the key OFF below, the test link is completely disabled.
                  </p>
                </div>

                {/* Toggle Action Button */}
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-neutral-500">
                    Tier: {selectedEnv.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleBypassKey}
                    disabled={isTogglingBypassKey}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition active:scale-95 flex items-center gap-2 ${
                      environments[selectedEnv]?.allowBypassKey !== false
                        ? "bg-rose-600/30 hover:bg-rose-600/40 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-500 hover:bg-emerald-400 text-stone-950 shadow-md font-extrabold"
                    }`}
                  >
                    <Power className={`w-3.5 h-3.5 ${isTogglingBypassKey ? "animate-spin" : ""}`} />
                    <span>
                      {isTogglingBypassKey
                        ? "Updating..."
                        : environments[selectedEnv]?.allowBypassKey !== false
                        ? "Turn Test Key OFF (Total Lockdown)"
                        : "Turn Test Key ON (Allow Bypass)"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* AUDIT TIMELINE TABLE */}
            <div className="p-6 rounded-3xl bg-[#110f0b] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">System Shutter Activity Log</h3>
                  <p className="text-[11px] text-neutral-400">
                    Audit trail for {selectedEnv.toUpperCase()} and all cluster environments
                  </p>
                </div>
                <span className="text-[11px] font-mono text-neutral-500">
                  {relevantHistory.length} recorded events ({selectedEnv.toUpperCase()})
                </span>
              </div>

              {relevantHistory.length === 0 ? (
                <div className="text-center py-8 text-neutral-500 text-xs">
                  No maintenance events recorded yet for {selectedEnv.toUpperCase()}.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-white/10 text-neutral-500">
                        <th className="py-2 px-3 font-normal">State</th>
                        <th className="py-2 px-3 font-normal">Target</th>
                        <th className="py-2 px-3 font-normal">Actor</th>
                        <th className="py-2 px-3 font-normal">Timestamp</th>
                        <th className="py-2 px-3 font-normal">Reason / Notice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {relevantHistory.map((h, i) => (
                        <tr key={i} className="hover:bg-white/5 transition-colors">
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                h.state
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              }`}
                            >
                              {h.state ? "DOWN (503)" : "UP (LIVE)"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white/5 text-amber-300 border border-white/10">
                              {h.targetEnv || "SYSTEM"}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-neutral-300">{h.toggledBy}</td>
                          <td className="py-2.5 px-3 text-neutral-400">
                            {new Date(h.toggledAt).toLocaleString()}
                          </td>
                          <td className="py-2.5 px-3 text-neutral-400 truncate max-w-xs">
                            {h.reason || h.announcementMessage || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-4 px-6 text-center text-[11px] text-neutral-500 font-mono">
        ShopEase AI SuperAdmin Root Control • 24/7 Multi-Tier Up & Down Operations Portal
      </footer>
    </div>
  );
};

