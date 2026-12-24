"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BankIcon,
  BellIcon,
  Cancel01Icon,
  ClipboardIcon,
  CreditCardIcon,
  DashboardSquare01Icon,
  IndianRupeeIcon,
  Logout01Icon,
  Menu02Icon,
  Search01Icon,
  Settings01Icon,
  Shield02Icon,
  UserGroupIcon,
  Wallet02Icon,
} from "@hugeicons/core-free-icons";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { KensanMark } from "@/components/brand/kensan-mark";
import { AppIcon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/loader";

interface AppShellProps {
  profile: Profile;
  unreadNotifications: number;
  children: React.ReactNode;
}

export function AppShell({ profile, unreadNotifications, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const showVerification = Boolean(profile.first_task_submitted_at || profile.platform_fee_paid);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: DashboardSquare01Icon },
    { href: "/tasks", label: "Browse tasks", icon: Search01Icon },
    { href: "/my-tasks", label: "My tasks", icon: ClipboardIcon },
    { href: "/wallet", label: "Payouts", icon: Wallet02Icon },
    { href: "/earnings", label: "Earnings", icon: IndianRupeeIcon },
    { href: "/referrals", label: "Referrals", icon: UserGroupIcon },
    { href: "/payment-info", label: "Bank details", icon: BankIcon },
    ...(showVerification
      ? [{ href: "/platform-fee", label: "Verification", icon: CreditCardIcon }]
      : []),
    {
      href: "/notifications",
      label: "Notifications",
      icon: BellIcon,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    { href: "/profile", label: "Settings", icon: Settings01Icon },
    ...(profile.role === "admin" || profile.role === "reviewer"
      ? [{ href: "/admin", label: "Review console", icon: Shield02Icon }]
      : []),
  ];

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex flex-col min-h-full justify-between py-5 px-3 font-medium">
      <div className="flex flex-col gap-5">
        <div className="px-2 flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            aria-label="Kensan dashboard"
            className="no-underline inline-flex items-center"
          >
            <KensanMark tone="dark" size="sm" />
          </Link>
          <Badge variant={profile.platform_fee_paid ? "success" : "neutral"}>
            {profile.platform_fee_paid ? "Verified" : "Starter"}
          </Badge>
        </div>

        <nav aria-label="Workspace menu" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/profile" &&
                (pathname === "/settings" || pathname === "/verification")) ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`min-h-10 px-3 py-1 rounded-[var(--radius-input)] flex items-center justify-between gap-2 text-[length:var(--text-sm)] font-medium no-underline transition-colors duration-[var(--dur-micro)] ${
                  active
                    ? "bg-[var(--color-cotton)] text-[var(--color-ink)] font-semibold border border-[var(--color-rule)]"
                    : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]/80 hover:text-[var(--color-ink)]"
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <AppIcon
                    icon={item.icon}
                    size={16}
                    className={active ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"}
                  />
                  <span className="truncate leading-[1.4] py-0.5">{item.label}</span>
                </span>
                {"badge" in item && typeof item.badge === "number" ? (
                  <span className="fig text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-[var(--color-ink)] text-[var(--color-paper)] leading-tight">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t border-[var(--color-rule)] flex flex-col gap-2.5 px-2">
        <div className="min-w-0">
          <p className="text-[length:var(--text-xs)] font-semibold text-[var(--color-ink)] truncate leading-[1.4]">
            {profile.full_name || "Member"}
          </p>
          <p className="text-[11px] font-medium text-[var(--color-muted)] truncate leading-[1.4]">
            {profile.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="min-h-9 px-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-cotton)] text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] inline-flex items-center gap-2 text-[length:var(--text-xs)] font-medium cursor-pointer disabled:opacity-55"
        >
          {signingOut ? <Spinner size={14} /> : <AppIcon icon={Logout01Icon} size={15} />}
          <span className="leading-[1.3]">{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col lg:flex-row bg-[var(--color-paper)] font-medium">
      <aside className="hidden lg:block w-60 shrink-0 border-r border-[var(--color-rule)] bg-[var(--color-paper-2)] lg:h-dvh lg:overflow-y-auto no-scrollbar">
        {sidebarContent}
      </aside>

      <header className="lg:hidden sticky top-0 z-[var(--z-sticky-nav)] h-14 px-4 bg-[var(--color-paper)] border-b border-[var(--color-rule)] flex items-center justify-between">
        <Link
          href="/dashboard"
          aria-label="Kensan dashboard"
          className="no-underline inline-flex items-center"
        >
          <KensanMark tone="dark" size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-cotton)] text-[var(--color-ink)] relative no-underline"
          >
            <AppIcon icon={BellIcon} size={16} />
            {unreadNotifications > 0 ? (
              <span className="fig absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-[var(--color-ink)] text-[var(--color-paper)] text-[10px] leading-tight">
                {unreadNotifications}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-cotton)] text-[var(--color-ink)] cursor-pointer"
          >
            <AppIcon icon={sidebarOpen ? Cancel01Icon : Menu02Icon} size={18} />
          </button>
        </div>
      </header>

      {sidebarOpen ? (
        <div
          className="lg:hidden fixed inset-0 z-[var(--z-modal)] bg-[var(--color-obsidian)]/45"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-68 max-w-[85vw] h-full bg-[var(--color-paper-2)] border-r border-[var(--color-rule)] overflow-y-auto no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <main id="main-content" className="flex-1 min-w-0 lg:h-dvh lg:overflow-y-auto">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}
