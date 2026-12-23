"use client";

import React from "react";
import { Loader2 } from "lucide-react";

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
      primary: "btn-ink border-0 font-medium",
      secondary: "btn-card border-0 font-medium",
      outline:
        "bg-cotton text-ink border border-rule-2 rounded-[var(--radius-stock)] font-medium hover:bg-paper-2 transition-colors duration-[var(--dur-micro)]",
      ghost:
        "bg-transparent text-ink-2 rounded-[var(--radius-stock)] font-medium hover:bg-paper-2 transition-colors duration-[var(--dur-micro)]",
      danger:
        "bg-paper text-error border border-error/40 rounded-[var(--radius-stock)] font-medium hover:bg-error/5 transition-colors duration-[var(--dur-micro)]",
    };

    const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
      marketing: "min-h-12 px-6 text-[var(--text-md)]",
      app: "min-h-10 px-4 text-[var(--text-sm)]",
      sm: "min-h-8 px-3 text-[var(--text-xs)]",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={`inline-flex items-center justify-center gap-2 select-none whitespace-nowrap cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0 keep-motion" aria-hidden="true" /> : null}
        <span>{children}</span>
      </button>
    );
  }
);

Button.displayName = "Button";
