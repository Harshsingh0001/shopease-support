import React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  User as UserIcon,
  Package,
  Truck,
  RotateCcw,
  LifeBuoy,
  LogOut,
  ChevronRight,
} from "lucide-react";
import type { MockUser } from "../../data/mockStorefront";

export interface ProfileMenuProps {
  user: MockUser;
  isAuthenticated?: boolean;
  onNavigate: (target: "profile" | "orders" | "track" | "returns" | "assistant" | "login") => void;
  onSignOut: () => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  user,
  isAuthenticated = true,
  onNavigate,
  onSignOut,
}) => {
  const [open, setOpen] = React.useState(false);
  const shouldReduceMotion = useReducedMotion();

  const menuRows = [
    {
      id: "profile" as const,
      title: "My profile and settings",
      description: "Personal details, addresses and preferences",
      icon: UserIcon,
    },
    {
      id: "orders" as const,
      title: "My orders",
      description: "Invoices, order status and history",
      icon: Package,
    },
    {
      id: "track" as const,
      title: "Track shipments",
      description: "Live carrier updates and delivery windows",
      icon: Truck,
    },
    {
      id: "returns" as const,
      title: "Returns and refunds",
      description: "Seven-day pickup and instant status",
      icon: RotateCcw,
    },
    {
      id: "assistant" as const,
      title: "Help and customer care",
      description: "Concierge AI assistant and support tickets",
      icon: LifeBuoy,
    },
  ];

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Account menu for ${user.name}`}
          className="w-[42px] h-[42px] rounded-full bg-[#17181A] text-white text-[13px] font-semibold flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] storefront-focus-ring"
        >
          {user.initials}
        </button>
      </DropdownMenu.Trigger>

      <AnimatePresence>
        {open && (
          <DropdownMenu.Portal forceMount>
            <DropdownMenu.Content
              align="end"
              sideOffset={10}
              asChild
            >
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -8, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -8, scale: 0.98 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "top right" }}
                className="w-[340px] max-w-[calc(100vw-24px)] rounded-[22px] bg-white border border-[rgba(23,24,26,0.14)] storefront-menu-shadow p-2 z-[90] outline-none"
              >
                {/* Header: 44px avatar, name, email (No verified badge) */}
                <div className="flex items-center gap-3 px-3 py-3 border-b border-[rgba(23,24,26,0.08)] mb-1">
                  <div className="w-[44px] h-[44px] rounded-full bg-[#17181A] text-white text-[14px] font-semibold flex items-center justify-center shrink-0">
                    {user.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-medium text-[#17181A] truncate">
                      {user.name}
                    </div>
                    <div className="text-[13px] text-[#6B6860] truncate">
                      {user.email}
                    </div>
                  </div>
                </div>

                {/* Menu Rows (56px each, 36px neutral icon tile) */}
                <div className="py-1">
                  {menuRows.map((row) => {
                    const Icon = row.icon;
                    return (
                      <DropdownMenu.Item
                        key={row.id}
                        onSelect={() => {
                          setOpen(false);
                          onNavigate(row.id);
                        }}
                        className="h-[56px] px-2.5 rounded-[14px] flex items-center gap-3 cursor-pointer outline-none transition-colors hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] data-[highlighted]:bg-[#FAF7F0] group"
                      >
                        <div className="w-[36px] h-[36px] rounded-[10px] bg-[#F5F1E9] text-[#17181A] flex items-center justify-center shrink-0 group-hover:text-[#8A6A3E] transition-colors">
                          <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-medium text-[#17181A] leading-tight truncate">
                            {row.title}
                          </div>
                          <div className="text-[12px] text-[#6B6860] leading-tight mt-0.5 truncate">
                            {row.description}
                          </div>
                        </div>
                        <ChevronRight
                          className="w-4 h-4 text-[#6B6860] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                          strokeWidth={1.5}
                        />
                      </DropdownMenu.Item>
                    );
                  })}
                </div>

                <DropdownMenu.Separator className="h-[1px] bg-[rgba(23,24,26,0.08)] my-1" />

                {/* Sign out / Sign in */}
                {isAuthenticated ? (
                  <DropdownMenu.Item
                    onSelect={() => {
                      setOpen(false);
                      onSignOut();
                    }}
                    className="h-[52px] px-2.5 rounded-[14px] flex items-center gap-3 cursor-pointer outline-none transition-colors hover:bg-[#FDF2F2] focus:bg-[#FDF2F2] data-[highlighted]:bg-[#FDF2F2]"
                  >
                    <div className="w-[36px] h-[36px] rounded-[10px] bg-[#FDECEC] text-[#B42318] flex items-center justify-center shrink-0">
                      <LogOut className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    </div>
                    <span className="text-[14px] font-medium text-[#B42318]">
                      Sign out
                    </span>
                  </DropdownMenu.Item>
                ) : (
                  <DropdownMenu.Item
                    onSelect={() => {
                      setOpen(false);
                      onNavigate("login");
                    }}
                    className="h-[52px] px-2.5 rounded-[14px] flex items-center gap-3 cursor-pointer outline-none transition-colors hover:bg-[#FAF7F0] focus:bg-[#FAF7F0]"
                  >
                    <div className="w-[36px] h-[36px] rounded-[10px] bg-[#F5F1E9] text-[#8A6A3E] flex items-center justify-center shrink-0">
                      <UserIcon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    </div>
                    <span className="text-[14px] font-medium text-[#17181A]">
                      Sign in to ShopEase
                    </span>
                  </DropdownMenu.Item>
                )}
              </motion.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        )}
      </AnimatePresence>
    </DropdownMenu.Root>
  );
};
