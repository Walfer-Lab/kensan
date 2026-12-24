"use client";

import React from "react";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export function ErrorBanner({
  message,
  title,
  onRetry,
  className = "",
}: {
  message: string;
  title?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`rounded-[var(--radius-input)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] px-4 py-3 flex items-start justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AppIcon
          icon={Alert02Icon}
          size={17}
          className="text-[var(--color-error)] mt-0.5 shrink-0"
        />
        <div className="flex flex-col gap-0.5 min-w-0">
          {title ? (
            <p className="text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
              {title}
            </p>
          ) : null}
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-error)] leading-snug">
            {message}
          </p>
        </div>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="shrink-0">
          Try again
        </Button>
      ) : null}
    </div>
  );
}
