import React from "react";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  PhoneCall,
  Mail,
  Lock,
} from "lucide-react";
import type { CustomerViewType } from "./CustomerNavbar";

interface CustomerFooterProps {
  onNavigateToView?: (view: CustomerViewType) => void;
  onOpenVoiceCall?: () => void;
  onOpenAiChat?: () => void;
}

export const CustomerFooter: React.FC<CustomerFooterProps> = ({
  onNavigateToView,
  onOpenVoiceCall,
  onOpenAiChat,
}) => {

  return (
    <footer className="w-full mt-12 border-t border-current/10 bg-[#171613] text-neutral-300">
      {/* Trust & Guarantee Banner (Flipkart + ShopEase standard) */}
      <div className="border-b border-neutral-800/80 bg-neutral-900/60 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1600px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Express Delivery</div>
              <div className="text-[11px] opacity-65">Free Delhivery shipping on orders ₹999+</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">7-Day Replacement</div>
              <div className="text-[11px] opacity-65">Doorstep pickup & verified exchange</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">100% Genuine Gear</div>
              <div className="text-[11px] opacity-65">1-Year official manufacturer warranty</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-xs">Secure Payments</div>
              <div className="text-[11px] opacity-65">256-bit encrypted UPI, Cards & NetBanking</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Flipkart-Style Link Columns */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 text-xs">
          {/* Col 1: About */}
          <div className="space-y-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              About ShopEase
            </div>
            <ul className="space-y-2 opacity-80 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("knowledge")}
                  className="hover:text-amber-400 transition"
                >
                  About Us & Mission
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("products")}
                  className="hover:text-amber-400 transition"
                >
                  Store Catalogue
                </button>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">ShopEase Prime</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Wholesale & B2B</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Corporate Information</span>
              </li>
            </ul>
          </div>

          {/* Col 2: Help & Support */}
          <div className="space-y-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              Help & Support
            </div>
            <ul className="space-y-2 opacity-80 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("knowledge")}
                  className="hover:text-amber-400 transition"
                >
                  Payments & Invoicing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("track")}
                  className="hover:text-amber-400 transition"
                >
                  Shipping & Live Tracking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("returns")}
                  className="hover:text-amber-400 transition"
                >
                  Cancellation & Returns
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("knowledge")}
                  className="hover:text-amber-400 transition"
                >
                  Policies & FAQs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenVoiceCall?.()}
                  className="text-emerald-400 hover:underline flex items-center gap-1 font-bold"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>AI Voice Hotline</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Consumer Policy */}
          <div className="space-y-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              Consumer Policy
            </div>
            <ul className="space-y-2 opacity-80 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("returns")}
                  className="hover:text-amber-400 transition"
                >
                  7-Day Return Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("knowledge")}
                  className="hover:text-amber-400 transition"
                >
                  Terms Of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateToView?.("knowledge")}
                  className="hover:text-amber-400 transition"
                >
                  Security & Fraud Protection
                </button>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Privacy Policy</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Grievance Redressal</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Group & Operations */}
          <div className="space-y-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              Group Ecosystem
            </div>
            <ul className="space-y-2 opacity-80 text-[11px]">
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Myntra Fashion</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Cleartrip Travel</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">Shopsy Value Commerce</span>
              </li>
              <li>
                <span className="hover:text-amber-400 cursor-pointer">ResolveAI Agent Ops</span>
              </li>
            </ul>
          </div>

          {/* Col 5: 24x7 Customer Care (Flipkart Registered Address style) */}
          <div className="col-span-2 sm:col-span-1 space-y-3 border-t md:border-t-0 md:border-l border-neutral-800/80 pt-4 md:pt-0 md:pl-6">
            <div className="text-[11px] font-black uppercase tracking-wider text-neutral-400">
              24x7 Customer Care
            </div>
            <p className="text-[11px] opacity-75 leading-relaxed">
              ShopEase Support Operations, Outer Ring Road, Devarabeesanahalli Village, Bengaluru 560103, Karnataka, India.
            </p>
            <div className="space-y-1.5 pt-1 text-[11px]">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-mono text-white font-bold">1800-SHOPEASE (Toll Free)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-mono opacity-80">support@shopease.local</span>
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenAiChat?.()}
                className="w-full px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-stone-950 transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span>Launch Biraa AI Assistant</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Payment Badges Bar */}
      <div className="border-t border-neutral-800/80 py-4 px-4 sm:px-6 lg:px-8 bg-neutral-950/80">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] opacity-65">
          <div className="flex items-center gap-4">
            <span>© 2026 ShopEase.com • All Rights Reserved.</span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">CIN: U51109KA2026PTC088102</span>
          </div>

          {/* Payment Badges */}
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider font-bold">
            <span className="px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900 text-neutral-300">VISA</span>
            <span className="px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900 text-neutral-300">MASTERCARD</span>
            <span className="px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900 text-neutral-300">RUPAY</span>
            <span className="px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900 text-amber-400">UPI</span>
            <span className="px-2 py-0.5 rounded border border-neutral-800 bg-neutral-900 text-emerald-400">NETBANKING</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
