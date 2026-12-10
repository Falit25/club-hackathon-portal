import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#F7931A]/50 disabled:pointer-events-none disabled:opacity-50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-[#F7931A] text-[#040406] hover:bg-[#FF9F1C]",
  secondary:
    "border border-white/10 bg-white/[0.06] text-zinc-100 hover:bg-white/[0.1]",
  ghost: "text-zinc-400 hover:bg-white/[0.04] hover:text-white",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5",
  md: "h-11 px-5 sm:h-10",
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

export const INPUT_CLASSES =
  "h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-[#F7931A] focus:outline-none sm:h-10 sm:text-sm";

export const INPUT_ERROR_CLASSES =
  "h-11 w-full rounded-lg border border-rose-500/80 bg-white/[0.04] px-3.5 text-base text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-rose-400 focus:outline-none sm:h-10 sm:text-sm";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
