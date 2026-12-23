import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "cotton" | "bordered" | "well";
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  variant = "bordered",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  const variantClasses: Record<NonNullable<CardProps["variant"]>, string> = {
    cotton: "cotton-stock",
    bordered: "bg-cotton border border-rule rounded-[var(--radius-card)]",
    well: "bg-paper-2 rounded-[var(--radius-card)]",
  };

  const padClasses: Record<NonNullable<CardProps["padding"]>, string> = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div className={`${variantClasses[variant]} ${padClasses[padding]} ${className}`} {...props}>
      {children}
    </div>
  );
}
