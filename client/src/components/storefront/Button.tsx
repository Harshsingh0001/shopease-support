import React from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "lg";
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "lg",
  className = "",
  children,
  type = "button",
  ...props
}) => {
  const base =
    "inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer select-none storefront-focus-ring disabled:opacity-45 disabled:pointer-events-none";

  const variants: Record<ButtonVariant, string> = {
    primary: `${
      size === "md" ? "h-[48px] px-6" : "h-[52px] sm:h-[56px] px-7"
    } rounded-full bg-[#17181A] text-white text-[14.5px] font-medium hover:-translate-y-[1px] hover:shadow-[0_12px_28px_-10px_rgba(138,106,62,0.5)] active:scale-[0.98]`,
    secondary: `${
      size === "md" ? "h-[48px] px-6" : "h-[52px] sm:h-[56px] px-7"
    } rounded-full bg-transparent text-[#17181A] text-[14.5px] font-medium border border-[#17181A]/25 hover:border-[#8A6A3E] hover:text-[#8A6A3E] active:scale-[0.98]`,
    tertiary:
      "text-[#8A6A3E] hover:text-[#755832] text-[14px] font-medium px-1 py-1 rounded-md",
    icon:
      "w-[42px] h-[42px] rounded-full bg-white text-[#17181A] border border-[rgba(23,24,26,0.08)] hover:border-[#8A6A3E] active:scale-[0.96] shrink-0",
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
