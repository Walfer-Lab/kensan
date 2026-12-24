import React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

interface AppIconProps {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
}

export function AppIcon({
  icon,
  size = 18,
  strokeWidth = 1.75,
  className = "",
  label,
}: AppIconProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 leading-none ${className}`}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      <HugeiconsIcon
        icon={icon}
        size={size}
        color="currentColor"
        strokeWidth={strokeWidth}
        className="block shrink-0"
      />
    </span>
  );
}
