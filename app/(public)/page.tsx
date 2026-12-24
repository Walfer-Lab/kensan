import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight01Icon,
  Camera01Icon,
  CameraVideoIcon,
  CheckmarkCircle02Icon,
  ClipboardIcon,
  Mic01Icon,
} from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";
import { HomeFaqSection, TrainingTabsSection } from "@/components/public/home-sections";

const WHY_POINTS = [
  {
    title: "Daily activities, not complex labs",
    detail:
      "Contribute from home or your neighborhood by capturing authentic photos, routines, and spoken language.",
  },
  {
    title: "Transparent requirements upfront",
    detail:
      "Inspect exact task deliverables, estimated duration, and compensation inside your workspace before accepting.",
  },
  {
    title: "Direct bank settlement",
    detail:
      "Once your uploaded media passes review, payouts transfer directly to your verified domestic bank account.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* 1. Light Modern SaaS Grid Hero + Bento Showcase */}
      <section className="hero-grid-surface border-b border-[var(--color-rule)] pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="container flex flex-col gap-12">
          <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-4">
            <h1 className="font-display font-semibold text-[length:var(--text-display)] text-[var(--color-ink)]">
              Get Paid to Train AI With Everyday Life
            </h1>
            <p className="lead text-[var(--color-ink-2)] max-w-[50ch]">
              Kensan pays contributors to share short videos, photos, and voice clips of daily
              routines that teach modern AI models how the real world works.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/login" className="btn-primary">
                <span>Join contributor network</span>
                <AppIcon icon={ArrowRight01Icon} size={15} />
              </Link>
              <Link href="/how-it-works" className="btn-secondary">
                How it works
              </Link>
            </div>
          </div>

          {/* Clean Light Modern Bento Cards */}
          <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left stack */}
            <div className="md:col-span-3 flex flex-col gap-4">
              <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-cotton)] p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-8 w-8 rounded-lg bg-[#eef2f6] inline-flex items-center justify-center text-[var(--color-ink)]">
                    <AppIcon icon={Camera01Icon} size={16} />
                  </span>
                  <span className="h-8 w-8 rounded-lg bg-[#eef2f6] inline-flex items-center justify-center text-[var(--color-ink)]">
                    <AppIcon icon={CameraVideoIcon} size={16} />
                  </span>
                  <span className="h-8 w-8 rounded-lg bg-[#eef2f6] inline-flex items-center justify-center text-[var(--color-ink)]">
                    <AppIcon icon={Mic01Icon} size={16} />
                  </span>
                </div>
                <div>
                  <h2 className="text-[length:var(--text-md)] font-display font-semibold text-[var(--color-ink)]">
                    Mobile capture
                  </h2>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1 leading-relaxed">
                    Record photos, voice, and video directly from your smartphone.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-cotton)] p-5 flex-1 flex flex-col justify-between gap-3">
                <span className="h-8 w-8 rounded-lg bg-[#f0fdfa] text-[var(--color-accent)] inline-flex items-center justify-center">
                  <AppIcon icon={ClipboardIcon} size={16} />
                </span>
                <div>
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)]">
                    Guided daily tasks
                  </p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)] mt-1 leading-relaxed">
                    Follow structured collection briefs tailored for AI training models.
                  </p>
                </div>
              </div>
            </div>

            {/* Center tall portrait photo */}
            <div className="md:col-span-3 min-h-[280px]">
              <figure className="editorial-frame relative h-full min-h-[280px] rounded-2xl">
                <Image
                  src="/images/editorial/woman-phone.jpg"
                  alt="Person capturing daily life outdoors on a smartphone"
                  fill
                  priority
                  sizes="(min-width: 768px) 25vw, 100vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-[1]"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10,13,18,0.75) 0%, rgba(10,13,18,0.12) 55%, transparent 100%)",
                  }}
                />
                <div className="relative z-10 h-full p-4 flex flex-col justify-end text-white">
                  <span className="text-[length:var(--text-xs)] font-semibold opacity-90">
                    Everyday scenes
                  </span>
                  <p className="text-[length:var(--text-sm)] font-semibold mt-0.5">
                    Real environments &amp; movement
                  </p>
                </div>
              </figure>
            </div>

            {/* Right 2x2 Bento Group */}
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#dff2b8] border border-[#cde4a0] p-5 flex flex-col justify-between gap-4 min-h-[145px]">
                <span className="text-[length:var(--text-xs)] font-semibold text-[#1e3a1e]">
                  Human training signal
                </span>
                <div>
                  <p className="text-[length:var(--text-lg)] font-display font-semibold text-[#0f172a] leading-snug">
                    Real-world data for multimodal AI
                  </p>
                  <p className="text-[length:var(--text-xs)] text-[#2c3e2c] mt-1">
                    Authentic daily routines models cannot learn from web text.
                  </p>
                </div>
              </div>

              <div className="min-h-[145px]">
                <figure className="editorial-frame relative h-full min-h-[145px] rounded-2xl">
                  <Image
                    src="/images/editorial/audio-headphones.jpg"
                    alt="Headphones representing spoken voice and dialect datasets"
                    fill
                    sizes="(min-width: 768px) 25vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-[1]"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(10,13,18,0.72) 0%, transparent 65%)",
                    }}
                  />
                  <div className="relative z-10 h-full p-4 flex flex-col justify-end text-white">
                    <p className="text-[length:var(--text-sm)] font-semibold">
                      Voice &amp; language data
                    </p>
                  </div>
                </figure>
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-[#d5e3f2] bg-gradient-to-br from-[#e7f1fd] to-[#f8fbff] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-xs">
                  <p className="text-[length:var(--text-md)] font-display font-semibold text-[var(--color-ink)]">
                    Built for verified bank payouts
                  </p>
                  <p className="text-[length:var(--text-xs)] text-[var(--color-ink-2)] mt-1 leading-relaxed">
                    Every contributor completes identity and address setup inside a dedicated
                    workspace before submitting files.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="btn-primary min-h-9 px-4 text-[length:var(--text-xs)] shrink-0 w-fit"
                >
                  Open workspace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Centered Interactive Tab Showcase */}
      <TrainingTabsSection />

      {/* 3. Editorial Alternating Split Value Section */}
      <section className="py-16 lg:py-24 border-t border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div>
              <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-ink)]">
                Built around everyday life
              </h2>
              <p className="text-[length:var(--text-md)] font-medium text-[var(--color-ink-2)] mt-2 leading-relaxed">
                Complete real-world data tasks in your spare time and track payouts straight from
                your workspace.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {WHY_POINTS.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <AppIcon
                    icon={CheckmarkCircle02Icon}
                    size={18}
                    className="text-[var(--color-accent)] mt-0.5 shrink-0"
                  />
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-[length:var(--text-md)] font-display font-semibold text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                    <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="editorial-frame aspect-[4/3] w-full rounded-2xl">
              <Image
                src="/images/editorial/arch-future.jpg"
                alt="Modern glass facade reflecting city light trails"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <HomeFaqSection />

      {/* 5. Clean Obsidian Callout Card */}
      <section className="py-16 bg-[var(--color-paper)]">
        <div className="container">
          <div className="surface-obsidian photo-grain relative rounded-2xl overflow-hidden bg-[var(--color-obsidian)] text-[var(--color-obsidian-ink)] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <Image
              src="/images/editorial/work-interior.jpg"
              alt="Minimalist architectural interior stairwell"
              fill
              sizes="100vw"
              className="object-cover opacity-35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(90deg, color-mix(in oklab, var(--color-obsidian) 92%, transparent) 0%, color-mix(in oklab, var(--color-obsidian) 75%, transparent) 100%)",
              }}
            />
            <div className="relative z-10 max-w-lg flex flex-col gap-2">
              <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-obsidian-ink)]">
                Ready to start contributing?
              </h2>
              <p className="text-[length:var(--text-md)] font-medium text-[var(--color-obsidian-muted)]">
                Sign in with your email to open your workspace and complete verification.
              </p>
            </div>
            <Link href="/login" className="relative z-10 btn-primary shrink-0 w-fit">
              Enter workspace
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
