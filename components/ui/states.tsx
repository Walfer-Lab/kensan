import React from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-10 px-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="max-w-xl">
        <h3 className="text-[length:var(--text-title)] font-display font-semibold text-[var(--color-ink)]">
          {title}
        </h3>
        <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] mt-1.5 leading-relaxed">
          {description}
        </p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
