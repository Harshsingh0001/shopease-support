import React, { useState, useEffect, useRef } from "react";
import { KeyRound, X, Sparkles, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { api } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";
import { useSmoothModal } from "../../utils/useSmoothModal";

interface DevBypassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const DevBypassModal: React.FC<DevBypassModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);
  const { isRendered, triggerClose, modalClass, backdropClass } = useSmoothModal(isOpen, onClose, 440);

  const [passkey, setPasskey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPasskey("");
      setError(null);
      setLoading(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        triggerClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, triggerClose]);

  if (!isOpen && !isRendered) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passkey.trim();
    if (!trimmed) {
      setError("Please enter the master bypass key");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.maintenance.unlock(trimmed);
      if (res.success || res.bypassed) {
        // Save developer bypass session
        localStorage.setItem("shopease_dev_bypass", trimmed);
        document.cookie = `crm_dev_bypass=${encodeURIComponent(trimmed)}; path=/; max-age=86400; SameSite=Lax`;
        document.cookie = `shopease_dev_bypass=${encodeURIComponent(trimmed)}; path=/; max-age=86400; SameSite=Lax`;

        window.dispatchEvent(new CustomEvent("shopease:dev_unlocked"));
        if (onSuccess) {
          onSuccess();
        }

        // Navigate cleanly to test environment login
        setTimeout(() => {
          localStorage.removeItem("shopease_token");
          localStorage.removeItem("shopease_user");
          window.location.href = "/ShopEase/test/login";
        }, 300);
      } else {
        setError(res.message || "Invalid master passkey. Access denied.");
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Invalid master passkey. Access denied.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={triggerClose}
        className={`fixed inset-0 bg-black/80 backdrop-blur-md ${backdropClass}`}
      />

      <div
        className={`relative z-10 w-full max-w-md rounded-3xl border shadow-2xl p-6 sm:p-8 space-y-6 overflow-hidden glossy-specular ${modalClass} ${t.card}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">
                Developer Access Gate
              </h2>
              <p className="text-xs opacity-70 mt-0.5">
                Keyboard shortcut: <code className="font-mono text-amber-400 font-bold">Ctrl + Shift + /</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={triggerClose}
            aria-label="Close Developer Access Gate"
            className="p-1.5 rounded-xl opacity-60 hover:opacity-100 transition hover:bg-current/10 hover:scale-105 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 opacity-80">
              Master Bypass Passkey
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                type={showPassword ? "text" : "password"}
                required
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  setError(null);
                }}
                placeholder="Enter bypass key..."
                className={`w-full rounded-2xl pl-4 pr-11 py-3 text-xs font-mono tracking-wider focus:outline-none border transition ${
                  error ? "border-red-500/80 bg-red-500/5" : "border-current/10 focus:border-amber-400/80"
                } ${t.input}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className={`flex-1 py-3 rounded-xl text-xs font-bold border transition active:scale-95 opacity-80 hover:opacity-100 ${t.secondaryButton}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition active:scale-95 disabled:opacity-50 ${t.primaryButton}`}
            >
              {loading ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Unlock Test Mode</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="pt-2 border-t border-current/10 text-center text-[10px] opacity-50 font-mono">
          Strict Security • Single-Session Developer Access Protocol
        </div>
      </div>
    </div>
  );
};
export default DevBypassModal;
