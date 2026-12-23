"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  ClipboardList,
  Wallet,
  IndianRupee,
  Users,
  Bell,
  User,
  Landmark,
  Settings,
  ShieldCheck,
  CreditCard,
  ShieldAlert,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";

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

  const showVerificationFee = Boolean(profile.first_task_submitted_at || profile.platform_fee_paid);

  const navGroups = [
    {
      label: "Workspace",
      items: [
        { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { href: "/tasks", label: "Explore tasks", icon: Compass },
        { href: "/my-tasks", label: "My tasks", icon: ClipboardList },
      ],
    },
    {
      label: "Finances",
      items: [
        { href: "/earnings", label: "Earnings", icon: IndianRupee },
        { href: "/wallet", label: "Wallet & payouts", icon: Wallet },
        { href: "/referrals", label: "Referrals", icon: Users },
        ...(showVerificationFee ? [{ href: "/platform-fee", label: "Verification fee", icon: CreditCard }] : []),
      ],
    },
    {
      label: "Account",
      items: [
        {
          href: "/notifications",
          label: "Notifications",
          icon: Bell,
          badge: unreadNotifications > 0 ? unreadNotifications : undefined,
        },
        { href: "/profile", label: "Profile", icon: User },
        { href: "/payment-info", label: "Payment details", icon: Landmark },
        { href: "/verification", label: "Verification status", icon: ShieldCheck },
        { href: "/settings", label: "Account settings", icon: Settings },
      ],
    },
  ];

  if (profile.role === "admin" || profile.role === "reviewer") {
    navGroups.push({
      label: "Administration",
      items: [{ href: "/admin", label: "Admin console", icon: ShieldAlert }],
    });
  }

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
    <div className="flex flex-col h-full justify-between py-5 px-3">
      <div className="flex flex-col gap-6">
        <div className="px-3 flex items-center justify-between">
          <Link href="/dashboard" className="text-[var(--text-lg)] font-semibold text-ink no-underline">
            Kensan
          </Link>
          <Badge variant={profile.platform_fee_paid ? "success" : "neutral"}>
            {profile.platform_fee_paid ? "Verified access" : "Starter tier"}
          </Badge>
        </div>

        <nav aria-label="Account navigation" className="flex flex-col gap-5">
          {navGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-[var(--text-xs)] font-medium text-muted">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`min-h-10 px-3 rounded-[var(--radius-input)] flex items-center justify-between gap-2 text-[var(--text-sm)] font-medium no-underline transition-colors duration-[var(--dur-micro)] ${
                      active
                        ? "bg-cotton text-ink border border-rule"
                        : "text-ink-2 hover:bg-paper-3/60 hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? "text-accent-2" : "text-muted"}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === "number" ? (
                      <span className="fig text-[var(--text-xs)] px-1.5 py-0.5 rounded bg-board text-board-type">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-rule flex flex-col gap-3 px-2">
        <div className="min-w-0">
          <p className="text-[var(--text-sm)] font-medium text-ink truncate">
            {profile.full_name || "Member"}
          </p>
          <p className="text-[var(--text-xs)] text-muted truncate">{profile.email}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="min-h-9 px-3 rounded-[var(--radius-input)] border border-rule bg-cotton text-ink-2 hover:text-ink hover:bg-paper-2 flex items-center gap-2 text-[var(--text-sm)] font-medium cursor-pointer disabled:opacity-55"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-paper">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-rule bg-paper-2 sticky top-0 h-dvh overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-[var(--z-sticky-nav)] h-14 px-4 bg-paper border-b border-rule flex items-center justify-between">
        <Link href="/dashboard" className="text-[var(--text-lg)] font-semibold text-ink no-underline">
          Kensan
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="h-10 w-10 inline-flex items-center justify-center rounded-[var(--radius-input)] border border-rule bg-cotton text-ink relative no-underline"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadNotifications > 0 ? (
              <span className="fig absolute -top-1 -right-1 px-1.5 rounded-full bg-board text-board-type text-[11px]">
                {unreadNotifications}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
            className="h-10 w-10 inline-flex items-center justify-center rounded-[var(--radius-input)] border border-rule bg-cotton text-ink cursor-pointer"
          >
            {sidebarOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="lg:hidden fixed inset-0 z-[var(--z-modal)] bg-ink/40" onClick={() => setSidebarOpen(false)}>
          <aside
            className="w-72 max-w-[85vw] h-full bg-paper-2 border-r border-rule overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
