import React from "react";

export type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "error" | "ink";

export interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  const styles: Record<BadgeVariant, string> = {
    neutral: "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]",
    accent:
      "bg-[var(--color-accent-soft)] text-[var(--color-accent-2)] border-[var(--color-accent)]/30",
    success:
      "bg-[var(--color-accent-soft)] text-[var(--color-success)] border-[var(--color-success)]/30",
    warning: "bg-[var(--color-paper-2)] text-[var(--color-ink)] border-[var(--color-rule-2)]",
    error: "bg-[var(--color-paper)] text-[var(--color-error)] border-[var(--color-error)]/35",
    ink: "bg-[var(--color-obsidian)] text-[var(--color-obsidian-ink)] border-[var(--color-obsidian)]",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[length:var(--text-xs)] font-medium whitespace-nowrap ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function getStatusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "approved":
    case "available":
    case "paid":
    case "verified":
    case "active":
    case "open":
      return "success";
    case "rejected":
    case "failed":
    case "expired":
    case "closed":
      return "error";
    case "submitted":
    case "under_review":
    case "pending":
    case "processing":
      return "accent";
    case "applied":
    case "draft":
    default:
      return "neutral";
  }
}
