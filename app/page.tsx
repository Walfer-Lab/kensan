import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Camera, Video, Mic, ClipboardCheck } from "lucide-react";
import { PublicPageShell } from "@/components/layout/public-page-shell";
import { DeviceMockups } from "@/components/public/device-mockups";
import { queryPublicTasks } from "@/lib/data/tasks";
import { formatDuration, formatINR, formatUSD } from "@/lib/format";

export default async function HomePage() {
  const { tasks, configured } = await queryPublicTasks({ pageSize: 4, sort: "highest_reward" });

  return (
    <PublicPageShell>
      {/* Minimalist Mobile-First Hero with iPhone + MacBook Mockups */}
      <section className="desk-surface border-b border-rule py-12 sm:py-16 lg:py-20">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <h1 className="text-ink">
              Real-world tasks. Direct payouts.
            </h1>
            <p className="lead font-medium text-ink-2">
              Record everyday photos, audio, and video on your phone and earn per approved submission, with specialist projects up to $10,000.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login"
                className="btn-ink min-h-12 px-6 inline-flex items-center justify-center text-[var(--text-md)] font-semibold no-underline"
              >
                Continue with email
              </Link>
              <Link
                href="/tasks"
                className="btn-card min-h-12 px-6 inline-flex items-center justify-center text-[var(--text-md)] font-medium no-underline"
              >
                Explore tasks
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 pb-0 md:pb-6">
            <DeviceMockups />
          </div>
        </div>
      </section>

      {/* Minimalist Task Types with Icons + Vector Illustrations */}
      <section className="py-16 lg:py-24">
        <div className="container flex flex-col gap-10">
          <h2 className="text-ink">What you record</h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <Video className="h-4 w-4 text-accent-2 shrink-0" aria-hidden="true" />
                <span>Daily video</span>
              </div>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Short clips of routine craft and hands-on work.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <Camera className="h-4 w-4 text-accent-2 shrink-0" aria-hidden="true" />
                <span>Photos</span>
              </div>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Daytime captures of storefronts, shelves, and signage.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <Mic className="h-4 w-4 text-accent-2 shrink-0" aria-hidden="true" />
                <span>Voice audio</span>
              </div>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Spoken prompts recorded cleanly in quiet rooms.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-ink font-semibold">
                <ClipboardCheck className="h-4 w-4 text-accent-2 shrink-0" aria-hidden="true" />
                <span>Field research</span>
              </div>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Guided surveys paired with mobile photo proof.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual 3-step Illustrated Workflow */}
      <section className="py-16 lg:py-24 border-t border-rule bg-paper-2/60">
        <div className="container flex flex-col gap-10">
          <h2 className="text-ink">Mobile-first from capture to payout</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-3">
              <Image
                src="/illustrations/mobile-capture.svg"
                alt="Capture photos, audio, or video on your iPhone or mobile browser"
                width={320}
                height={220}
                className="w-full h-auto rounded-[var(--radius-card)] border border-rule"
              />
              <p className="text-[var(--text-title)] font-semibold text-ink">1. Capture on mobile</p>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Follow clear instructions and upload directly from your phone.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Image
                src="/illustrations/verify-check.svg"
                alt="Quality review checklist verification"
                width={320}
                height={220}
                className="w-full h-auto rounded-[var(--radius-card)] border border-rule"
              />
              <p className="text-[var(--text-title)] font-semibold text-ink">2. Quality check</p>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Every submission is reviewed against published task requirements.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Image
                src="/illustrations/payout-flow.svg"
                alt="Direct bank payout ledger"
                width={320}
                height={220}
                className="w-full h-auto rounded-[var(--radius-card)] border border-rule"
              />
              <p className="text-[var(--text-title)] font-semibold text-ink">3. Bank settlement</p>
              <p className="text-[var(--text-sm)] font-medium text-muted">
                Approved earnings credit to your wallet and bank account.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Open Tasks Feed */}
      <section className="py-16 lg:py-24 border-t border-rule">
        <div className="container flex flex-col gap-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-ink">Open assignments</h2>
            <Link
              href="/tasks"
              className="btn-card min-h-10 px-4 inline-flex items-center justify-center text-[var(--text-sm)] font-medium no-underline shrink-0"
            >
              View all
            </Link>
          </div>

          {!configured || tasks.length === 0 ? (
            <div className="py-6 border-y border-rule text-[var(--text-sm)] font-medium text-muted">
              {!configured
                ? "Connect your Supabase project credentials in .env.local to display live assignments."
                : "No active assignments published yet."}
            </div>
          ) : (
            <div className="divide-y divide-rule border-y border-rule">
              {tasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-underline hover:bg-paper-2/60 px-2 -mx-2 rounded-[var(--radius-input)] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-[var(--text-md)] font-semibold text-ink truncate">
                      {task.title}
                    </p>
                    <p className="text-[var(--text-xs)] font-medium text-muted mt-0.5">
                      {task.category?.name || "General"} · {formatDuration(task.estimated_time_minutes)} · {task.available_slots} slots
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="fig text-[var(--text-md)] font-semibold text-ink">
                      {formatINR(task.reward_inr_snapshot)}
                    </span>
                    {task.reward_currency === "USD" ? (
                      <span className="fig text-[var(--text-xs)] font-medium text-muted">
                        ({formatUSD(task.reward_amount)})
                      </span>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Minimalist Close */}
      <section className="py-14 border-t border-rule bg-paper-2">
        <div className="container flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-[var(--text-section)] text-ink">Start with your email</h2>
            <p className="text-[var(--text-sm)] font-medium text-muted mt-1">
              One passwordless flow to sign in or open an account.
            </p>
          </div>
          <Link
            href="/login"
            className="btn-ink min-h-12 px-6 inline-flex items-center justify-center text-[var(--text-md)] font-semibold no-underline shrink-0 w-fit"
          >
            Continue
          </Link>
        </div>
      </section>
    </PublicPageShell>
  );
}
