import React, { useState, useEffect } from "react";
import { Wrench, ShieldCheck, Lock, CheckCircle2, Sparkles, Mail, KeyRound } from "lucide-react";
import { api } from "../../services/api";

interface MaintenanceViewProps {
  onBypassSuccess?: () => void;
}

export const MaintenanceView: React.FC<MaintenanceViewProps> = ({ onBypassSuccess: _onBypassSuccess }) => {
  const [customNotice, setCustomNotice] = useState<string | null>(null);
  const [estimatedEta, setEstimatedEta] = useState<string | null>(null);

  // Fetch live notice from public maintenance status & listen for live WebSocket notice updates
  useEffect(() => {
    api.maintenance
      .getStatus()
      .then((res: any) => {
        if (res.announcementMessage) setCustomNotice(res.announcementMessage);
        if (res.estimatedDowntime) setEstimatedEta(res.estimatedDowntime);
      })
      .catch(() => {});

    const handleToggled = (e: Event) => {
      const customEvt = e as CustomEvent<{
        announcementMessage?: string;
        estimatedDowntime?: string;
      }>;
      if (customEvt.detail?.announcementMessage) {
        setCustomNotice(customEvt.detail.announcementMessage);
      }
      if (customEvt.detail?.estimatedDowntime !== undefined) {
        setEstimatedEta(customEvt.detail.estimatedDowntime);
      }
    };

    window.addEventListener("shopease:maintenance_toggled", handleToggled);
    return () => {
      window.removeEventListener("shopease:maintenance_toggled", handleToggled);
    };
  }, []);

  // Strict Anti-Inspect & DevTools Protection on Maintenance Page
  useEffect(() => {
    // 1. Disable right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // 2. Disable DevTools inspection keyboard shortcuts (F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U)
    const handleInspectShortcuts = (e: KeyboardEvent) => {
      // F12 key
      if (e.key === "F12" || e.keyCode === 123) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+Shift+I / J / C (or Cmd+Option+I / J / C on macOS)
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.shiftKey || e.altKey) &&
        ["i", "j", "c", "I", "J", "C"].includes(e.key)
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+U / Cmd+U (View Source)
      if ((e.ctrlKey || e.metaKey) && (e.key === "u" || e.key === "U")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+S / Cmd+S (Save Page)
      if ((e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleInspectShortcuts, true);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleInspectShortcuts, true);
    };
  }, []);

  // Listen for Developer Bypass Keyboard Shortcut: Ctrl + Shift + / (Cmd + Shift + / on macOS)
  useEffect(() => {
    const handleDevShortcut = (e: KeyboardEvent) => {
      const isModifier = e.ctrlKey || e.metaKey;
      const isSlashOrQuestion =
        e.key === "/" || e.key === "?" || e.code === "Slash" || e.keyCode === 191;
      const isShiftOrQuestion = e.shiftKey || e.key === "?";

      if (isModifier && isShiftOrQuestion && isSlashOrQuestion) {
        e.preventDefault();
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent("shopease:open_dev_modal"));
      }
    };

    window.addEventListener("keydown", handleDevShortcut, true);
    return () => window.removeEventListener("keydown", handleDevShortcut, true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F2F2EB] text-[#141c22] flex flex-col justify-between p-6 sm:p-12 font-sans select-none relative overflow-hidden">
      {/* Background Decorative Rings */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D2DCE6]/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#F5C542]/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#18181B] flex items-center justify-center text-[#F5C542] font-black shadow-md shadow-black/20">
            <Wrench className="w-5 h-5 text-[#F5C542]" />
          </div>
          <div>
            <span className="text-lg font-black tracking-tight">
              ShopEase<span className="text-[#D97706]">.ai</span>
            </span>
            <span className="text-[10px] block font-mono font-bold tracking-wider text-[#34424c] uppercase">
              Scheduled System Maintenance
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#9CABB4]/30 border border-[#8396a1]/50 text-xs font-mono font-bold text-[#141c22]">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          <span>HTTP 503</span>
        </div>
      </header>

      {/* Main Hero Card */}
      <main className="w-full max-w-2xl mx-auto my-auto py-12 z-10">
        <div className="bg-[#9CABB4] border border-[#8396a1] rounded-3xl p-8 sm:p-12 shadow-[0_8px_32px_rgba(36,46,53,0.14)] text-center relative overflow-hidden">
          {/* Subtle top accent strip */}
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600" />

          {/* Lock Icon (Standard non-interactive status emblem - no modal popup) */}
          <div
            title="Secure Shutter Active"
            className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[#FEF3C7] flex items-center justify-center text-[#92400E] shadow-inner select-none pointer-events-none"
          >
            <Lock className="w-8 h-8 text-[#92400E]" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-[#18181B] text-[#F5C542] shadow-sm mb-4">
            Under Routine System Upgrade
          </span>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#141c22] mb-3">
            We are polishing your shopping experience.
          </h1>

          <p className="text-sm text-[#242e35] max-w-md mx-auto leading-relaxed mb-6 font-medium">
            {customNotice ||
              "ShopEase is currently undergoing scheduled infrastructure upgrades and database optimization. Public catalog, checkout, and support services are temporarily paused."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F2F2EB]/80 border border-[#8396a1]/40 text-left text-xs mb-6">
            <div className="p-2">
              <div className="font-bold text-[#141c22] flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Orders & Data Safe</span>
              </div>
              <p className="text-[11px] text-[#34424c]">
                All pending shipments and payment records remain fully intact.
              </p>
            </div>
            <div className="p-2 border-t sm:border-t-0 sm:border-l border-[#8396a1]/30">
              <div className="font-bold text-[#141c22] flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Carrier Telemetry</span>
              </div>
              <p className="text-[11px] text-[#34424c]">
                Delhivery logistics sync continues in the background.
              </p>
            </div>
            <div className="p-2 border-t sm:border-t-0 sm:border-l border-[#8396a1]/30">
              <div className="font-bold text-[#141c22] flex items-center gap-1.5 mb-1">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>ETA to Restore</span>
              </div>
              <p className="text-[11px] text-[#34424c]">
                {estimatedEta || "Normal operations resume shortly upon deployment verification."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D2DCE6]/50 border border-[#8396a1]/40 text-xs text-[#242e35]">
              <Mail className="w-3.5 h-3.5 text-amber-600" />
              <span>Need urgent assistance? Contact: <span className="font-bold text-[#141c22]">support@shopease.ai</span></span>
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("shopease:open_dev_modal"))}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F5C542] text-xs font-bold shadow-md transition cursor-pointer active:scale-95"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#F5C542]" />
              <span>Private Key Access</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-4xl mx-auto text-center text-xs text-[#34424c] z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-[#8396a1]/40 pt-4">
        <div>&copy; {new Date().getFullYear()} ShopEase.ai Omnichannel Platform. All rights reserved.</div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("shopease:open_dev_modal"))}
            className="font-mono text-[11px] text-amber-700/80 hover:text-amber-900 flex items-center gap-1.5 transition opacity-80 hover:opacity-100 cursor-pointer"
            title="Press Ctrl + Shift + / to enter developer bypass"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
            <span>Developer Access <kbd className="px-1.5 py-0.5 rounded bg-[#141c22]/10 font-sans text-[10px] font-bold">Ctrl+Shift+/</kbd></span>
          </button>
          <span>•</span>
          <span className="font-mono text-[10px]">Gatekeeper Line 1 • Steel Shutter Protocol</span>
        </div>
      </footer>
    </div>
  );
};
