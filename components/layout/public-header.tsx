"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/tasks", label: "Explore tasks" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/referral-program", label: "Referrals" },
  { href: "/about", label: "About" },
];

function DesktopNavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`text-[var(--text-sm)] font-medium no-underline transition-colors duration-[var(--dur-micro)] ${
              active ? "text-ink underline underline-offset-4 decoration-accent-2" : "text-muted hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function DesktopNavLinksStatic() {
  return (
    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-[var(--text-sm)] font-medium text-muted hover:text-ink no-underline"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function PublicHeader({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] bg-paper/95 backdrop-blur-sm border-b border-rule">
      <div className="container h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="Kensan home"
          className="text-[var(--text-lg)] font-semibold tracking-tight text-ink no-underline"
        >
          Kensan
        </Link>

        <Suspense fallback={<DesktopNavLinksStatic />}>
          <DesktopNavLinks />
        </Suspense>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="btn-ink min-h-10 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-semibold no-underline"
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="btn-ink min-h-10 px-5 inline-flex items-center justify-center text-[var(--text-sm)] font-semibold no-underline"
            >
              Continue
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-[var(--radius-input)] border border-rule bg-cotton text-ink cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-rule bg-paper px-4 py-4 flex flex-col gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-3 rounded-[var(--radius-input)] text-[var(--text-md)] font-medium text-ink hover:bg-paper-2 no-underline"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-rule">
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="btn-ink min-h-11 px-4 w-full inline-flex items-center justify-center text-[var(--text-md)] font-semibold no-underline"
            >
              {isAuthenticated ? "Dashboard" : "Continue with email"}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
