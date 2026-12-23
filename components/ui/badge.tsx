import React from "react";

export type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "error" | "ink";

export interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  const styles: Record<BadgeVariant, string> = {
    neutral: "bg-paper-2 text-ink-2 border-rule",
    accent: "bg-paper-2 text-accent-2 border-accent/50",
    success: "bg-paper-2 text-success border-success/35",
    warning: "bg-paper-2 text-ink border-rule-2",
    error: "bg-paper-2 text-error border-error/35",
    ink: "bg-board text-board-type border-board",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-input)] border text-[var(--text-xs)] font-medium whitespace-nowrap ${styles[variant]} ${className}`}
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
      return "success";
    case "rejected":
    case "failed":
    case "expired":
    case "cancelled":
      return "error";
    case "submitted":
    case "under_review":
    case "pending":
    case "processing":
    case "in_progress":
      return "accent";
    case "applied":
    case "draft":
    default:
      return "neutral";
  }
}
