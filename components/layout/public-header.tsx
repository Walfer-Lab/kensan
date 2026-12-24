"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cancel01Icon, Menu02Icon } from "@hugeicons/core-free-icons";
import { KensanMark } from "@/components/brand/kensan-mark";
import { AppIcon } from "@/components/ui/icon";

const NAV_LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/referral-program", label: "Referrals" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Support" },
];

function DesktopNavLinksInner() {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex items-center py-1 text-[length:var(--text-sm)] font-medium no-underline transition-colors duration-[var(--dur-micro)] ${
              active
                ? "text-[var(--color-ink)] font-semibold"
                : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}

function DesktopNavLinksFallback() {
  return (
    <>
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="inline-flex items-center py-1 text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)] no-underline transition-colors duration-[var(--dur-micro)]"
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}

export function PublicHeader({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
  overHero?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] bg-[var(--color-paper)] border-b border-[var(--color-rule)]">
      <div className="container h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="Kensan home"
          className="no-underline shrink-0 inline-flex items-center"
        >
          <KensanMark tone="dark" size="sm" />
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          <Suspense fallback={<DesktopNavLinksFallback />}>
            <DesktopNavLinksInner />
          </Suspense>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href={isAuthenticated ? "/dashboard" : "/login"}
            className="btn-primary min-h-9 px-5 text-[length:var(--text-xs)]"
          >
            {isAuthenticated ? "Dashboard" : "Log in"}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-cotton)] text-[var(--color-ink)] cursor-pointer"
        >
          <AppIcon icon={mobileOpen ? Cancel01Icon : Menu02Icon} size={18} />
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[var(--color-rule)] bg-[var(--color-paper)] px-5 py-4 flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-[var(--radius-input)] text-[length:var(--text-sm)] font-medium text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] no-underline"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-[var(--color-rule)]">
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full text-[length:var(--text-sm)]"
            >
              {isAuthenticated ? "Dashboard" : "Log in"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
