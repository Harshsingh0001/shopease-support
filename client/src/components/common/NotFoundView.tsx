import React from "react";
import { Compass, Home, ShieldAlert, ArrowLeft } from "lucide-react";
import { ShopEaseLogo } from "./ShopEaseLogo";
import { useTheme } from "../../context/ThemeContext";
import { getThemeStyles } from "../../utils/themeStyles";

interface NotFoundViewProps {
  attemptedPath?: string;
  onNavigateHome?: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ attemptedPath, onNavigateHome }) => {
  const { theme } = useTheme();
  const t = getThemeStyles(theme);

  const displayPath = attemptedPath || (typeof window !== "undefined" ? window.location.pathname : "/unknown");

  const handleGoHome = () => {
    if (onNavigateHome) {
      onNavigateHome();
      return;
    }
    const isTest = typeof window !== "undefined" && window.location.pathname.toLowerCase().includes("/test");
    const target = isTest ? "/ShopEase/test/login" : "/ShopEase";
    if (typeof window !== "undefined") {
      window.history.pushState({}, document.title, target);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between p-6 sm:p-10 select-none ${t.shell}`}>
      {/* Top Header */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between">
        <ShopEaseLogo size="md" />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-mono font-semibold">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Strict Route Guard</span>
        </div>
      </div>

      {/* Main 404 Hero */}
      <div className="w-full max-w-lg mx-auto my-auto text-center space-y-6">
        <div className="relative inline-flex items-center justify-center">
          <div className="w-24 h-24 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-2xl shadow-amber-500/10 animate-pulse">
            <Compass className="w-12 h-12" />
          </div>
          <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-[11px] font-black">
            404
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm opacity-75 max-w-md mx-auto leading-relaxed">
            The URL route you entered is not recognized by ShopEase. Unregistered or malformed routes are strictly blocked for security.
          </p>
        </div>

        {/* Display Attempted Path */}
        <div className={`p-3 rounded-2xl border text-left font-mono text-xs flex items-center gap-2 max-w-md mx-auto overflow-hidden ${t.card}`}>
          <span className="opacity-50 text-[11px] shrink-0">PATH:</span>
          <code className="text-amber-400 truncate flex-1 font-bold">
            {displayPath}
          </code>
        </div>

        {/* CTA Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleGoHome}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition active:scale-95 ${t.primaryButton}`}
          >
            <Home className="w-4 h-4" />
            <span>Return to ShopEase Home</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  handleGoHome();
                }
              }
            }}
            className={`w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition active:scale-95 opacity-80 hover:opacity-100 ${t.secondaryButton}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Go Back</span>
          </button>
        </div>
      </div>

      {/* Footer Notice */}
      <div className="w-full max-w-4xl mx-auto text-center border-t border-current/10 pt-4 text-[11px] opacity-60 font-mono">
        ShopEase Enterprise Secure Gateway • Route Verification Protocol
      </div>
    </div>
  );
};
export default NotFoundView;
