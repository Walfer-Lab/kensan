"use client";

import React from "react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "marketing" | "app" | "sm";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "app",
      loading = false,
      disabled,
      className = "",
      type = "button",
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary: "btn-primary !min-h-0",
      secondary: "btn-secondary !min-h-0",
      outline:
        "bg-[var(--color-cotton)] text-[var(--color-ink)] border border-[var(--color-rule-2)] rounded-full font-medium hover:bg-[var(--color-paper-2)] transition-colors duration-[var(--dur-micro)]",
      ghost:
        "bg-transparent text-[var(--color-ink-2)] rounded-full font-medium hover:bg-[var(--color-paper-2)] transition-colors duration-[var(--dur-micro)]",
      danger:
        "bg-[var(--color-paper)] text-[var(--color-error)] border border-[var(--color-error)]/40 rounded-full font-medium hover:bg-[var(--color-error)]/5 transition-colors duration-[var(--dur-micro)]",
    };

    const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
      marketing: "h-12 px-6 text-[length:var(--text-md)]",
      app: "h-10 px-4 text-[length:var(--text-sm)]",
      sm: "h-9 px-3.5 text-[length:var(--text-xs)]",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={`inline-flex items-center justify-center gap-2 select-none whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading ? (
          <AppIcon icon={Loading03Icon} size={16} className="animate-spin keep-motion" />
        ) : null}
        <span className="inline-flex items-center gap-2">{children}</span>
      </button>
    );
  }
);

Button.displayName = "Button";
