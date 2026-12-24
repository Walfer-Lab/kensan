import React from "react";
import Image from "next/image";

interface KensanMarkProps {
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

/**
 * Kensan official sitting-cat brand emblem paired with crisp sans typography.
 */
export function KensanMark({
  tone = "dark",
  size = "md",
  showWordmark = true,
  className = "",
}: KensanMarkProps) {
  const iconPx = size === "sm" ? 24 : size === "lg" ? 32 : 28;
  const wordmarkClass =
    size === "sm"
      ? "text-[1rem]"
      : size === "lg"
        ? "text-[1.375rem]"
        : "text-[1.125rem]";

  const textColor = tone === "light" ? "var(--color-obsidian-ink)" : "var(--color-ink)";

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <Image
        src="/kensan-cat.png"
        alt="Kensan logo"
        width={iconPx}
        height={iconPx}
        priority
        unoptimized
        className={`shrink-0 block object-contain ${
          tone === "light" ? "brightness-0 invert" : ""
        }`}
      />
      {showWordmark ? (
        <span
          className={`font-display font-semibold tracking-[-0.025em] leading-snug ${wordmarkClass}`}
          style={{ color: textColor }}
        >
          Kensan
        </span>
      ) : null}
    </span>
  );
}
