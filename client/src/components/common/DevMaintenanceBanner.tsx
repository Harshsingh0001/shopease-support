import React from "react";
import { Wrench, LogOut } from "lucide-react";
import { api } from "../../services/api";

interface DevMaintenanceBannerProps {
  isMaintenanceActive: boolean;
  onExitBypass: () => void;
}

export const DevMaintenanceBanner: React.FC<DevMaintenanceBannerProps> = ({
  isMaintenanceActive,
  onExitBypass,
}) => {
  const handleExit = async () => {
    try {
      await api.maintenance.exit();
    } catch {}
    localStorage.removeItem("shopease_dev_bypass");
    document.cookie = "crm_dev_bypass=; path=/; max-age=0";
    document.cookie = "shopease_dev_bypass=; path=/; max-age=0";
    onExitBypass();
  };

  return (
    <div className="sticky top-0 z-50 w-full bg-[#1e252b] border-b border-amber-500/40 text-amber-200 px-4 py-1.5 text-xs font-mono shadow-lg flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
          <Wrench className="w-3.5 h-3.5" />
          <span>DEV BYPASS ACTIVE</span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px]">
          <span>Public Status:</span>
          {isMaintenanceActive ? (
            <span className="flex items-center gap-1 text-rose-400 font-bold bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              <span>DOWN (HTTP 503)</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-400 font-bold bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>UP (Live 200)</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleExit}
          title="Exit Developer Mode and return to public view"
          className="px-2.5 py-1 rounded-md text-[11px] font-sans font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-600 flex items-center gap-1 transition active:scale-95"
        >
          <LogOut className="w-3 h-3" />
          <span>Exit Dev Mode</span>
        </button>
      </div>
    </div>
  );
};
