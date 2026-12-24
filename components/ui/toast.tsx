"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import {
  Alert02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";

type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  toast: (opts: { title: string; description?: string; tone?: ToastTone }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, tone = "info" }: { title: string; description?: string; tone?: ToastTone }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setItems((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      setTimeout(() => {
        dismiss(id);
      }, 5000);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[var(--z-toast)] flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 pointer-events-none"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto rounded-[var(--radius-card)] bg-[var(--color-cotton)] p-4 flex items-start gap-3 border border-[var(--color-rule)] shadow-sm"
          >
            {item.tone === "success" ? (
              <AppIcon
                icon={CheckmarkCircle02Icon}
                size={18}
                className="text-[var(--color-success)] mt-0.5"
              />
            ) : item.tone === "error" ? (
              <AppIcon icon={Alert02Icon} size={18} className="text-[var(--color-error)] mt-0.5" />
            ) : (
              <AppIcon
                icon={InformationCircleIcon}
                size={18}
                className="text-[var(--color-ink-2)] mt-0.5"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]">{item.title}</p>
              {item.description ? (
                <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-0.5">
                  {item.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Dismiss notification"
              className="text-[var(--color-muted)] hover:text-[var(--color-ink)] cursor-pointer p-1"
            >
              <AppIcon icon={Cancel01Icon} size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
