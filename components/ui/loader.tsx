import React from "react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";

export function Spinner({
  size = 18,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <AppIcon
      icon={Loading03Icon}
      size={size}
      className={`animate-spin keep-motion text-[var(--color-muted)] ${className}`}
    />
  );
}

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[45dvh] w-full flex flex-col items-center justify-center gap-3 py-16 px-6 text-center"
    >
      <Spinner size={24} className="text-[var(--color-ink)]" />
      <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-muted)]">
        {label}
      </p>
    </div>
  );
}
