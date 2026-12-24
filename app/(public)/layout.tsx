import React from "react";
import { PublicPageShell } from "@/components/layout/public-page-shell";

export default function PublicGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicPageShell>{children}</PublicPageShell>;
}
