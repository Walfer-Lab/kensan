"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight01Icon, Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";

const TRAINING_TABS = [
  {
    id: "video",
    label: "Daily Video Routines",
    title: "Teaching video AI how real life moves",
    detail:
      "AI systems rarely see unscripted human routines outside polished studio videos. Contributors record short everyday activities — preparing food, assembling tools, organizing workspaces, or commuting — to train physical-world AI understanding.",
    points: [
      "Smartphone horizontal 1080p clips",
      "Natural lighting in home or street settings",
      "Step-by-step capture checklists inside your workspace",
    ],
    image: "/images/editorial/work-studio.jpg",
    imageAlt: "Contributors collaborating and recording real-world workspace routines",
  },
  {
    id: "audio",
    label: "Voice & Languages",
    title: "Natural accents, dialects, and everyday speech",
    detail:
      "Speech models perform poorly on regional accents and everyday phrasing when trained only on synthetic audio. Contributors record short natural conversations and prompts from quiet rooms in Hindi, Tamil, Telugu, Kannada, and Indian English.",
    points: [
      "Clean recordings captured on any phone microphone",
      "Conversational prompts in your native dialect",
      "Checked quickly against clear audio guidelines",
    ],
    image: "/images/editorial/capture-audio.jpg",
    imageAlt: "Modern audio recording hardware in clean studio lighting",
  },
  {
    id: "vision",
    label: "Visual Environments",
    title: "Helping computer vision read real environments",
    detail:
      "From neighborhood storefronts and handwritten local signs to multi-object tables, real-world photographs help computer vision models handle lighting, clutter, and local context accurately.",
    points: [
      "Daylight street and environment photos",
      "Strict privacy rules excluding faces and personal documents",
      "Upfront payout published per completed photo batch",
    ],
    image: "/images/editorial/work-phone.jpg",
    imageAlt: "Person reviewing mobile capture checklist over workspace notes",
  },
] as const;

export function TrainingTabsSection() {
  const [activeId, setActiveId] = useState<string>(TRAINING_TABS[0].id);
  const current = TRAINING_TABS.find((t) => t.id === activeId) ?? TRAINING_TABS[0];

  return (
    <section className="py-16 lg:py-24 bg-[var(--color-paper)]">
      <div className="container flex flex-col gap-10">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-2.5">
          <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-ink)] mx-auto">
            How everyday activities train AI models
          </h2>
          <p className="text-[length:var(--text-md)] font-medium text-[var(--color-ink-2)]">
            Explore the core data programs contributors complete inside Kensan.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 border-b border-[var(--color-rule)]">
          {TRAINING_TABS.map((tab) => {
            const active = tab.id === current.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`pb-3.5 text-[length:var(--text-sm)] font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--color-ink)] text-[var(--color-ink)]"
                    : "border-transparent text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--color-rule)] bg-[#f4f6f8] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="text-[length:var(--text-xl)] font-display font-semibold text-[var(--color-ink)]">
              {current.title}
            </h3>
            <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] leading-relaxed">
              {current.detail}
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-2.5 pt-2 border-t border-[var(--color-rule)] text-[length:var(--text-xs)] font-medium text-[var(--color-ink)]">
              {current.points.map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] no-underline"
              >
                <span>Open workspace</span>
                <AppIcon icon={ArrowRight01Icon} size={15} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <figure className="editorial-frame aspect-[16/10] w-full rounded-xl">
              <Image
                key={current.image}
                src={current.image}
                alt={current.imageAlt}
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "What kind of everyday tasks do contributors do on Kensan?",
    a: "Contributors receive structured mobile assignments such as taking daylight photos of local places, filming short everyday hand routines or room workflows, recording spoken sentences in their regional language, and checking basic local details.",
  },
  {
    q: "How does AI training use my uploaded videos, photos, and audio?",
    a: "Your original real-world captures help machine learning and AI research teams train computer vision, speech recognition, and multimodal models to understand diverse real-world environments, objects, and accents.",
  },
  {
    q: "Do I need a professional camera or technical experience?",
    a: "No. Most tasks are designed for a standard modern smartphone and quiet indoor space. Each brief inside your workspace explains framing, duration, and quality expectations step by step.",
  },
  {
    q: "How do task payouts and verification work?",
    a: "You complete identity, address, and bank setup once inside your workspace. Every submission goes through quality review against the brief rules, and approved milestone rewards credit your wallet for direct bank transfer.",
  },
];

export function HomeFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 lg:py-24 bg-[#f7f8fa] border-t border-[var(--color-rule)]">
      <div className="container max-w-3xl flex flex-col gap-8">
        <div className="text-center flex flex-col gap-2">
          <h2 className="font-display font-semibold text-[length:var(--text-section)] text-[var(--color-ink)] mx-auto">
            Frequently asked questions
          </h2>
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-muted)]">
            Clear answers about contributor tasks, AI model training, and bank payouts.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-cotton)] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]/60 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <AppIcon
                    icon={isOpen ? Cancel01Icon : PlusSignIcon}
                    size={16}
                    className="text-[var(--color-muted)] shrink-0"
                  />
                </button>
                {isOpen ? (
                  <div className="px-5 pb-4 text-[length:var(--text-sm)] font-medium text-[var(--color-ink-2)] leading-relaxed border-t border-[var(--color-rule)]/60 pt-3">
                    {item.a}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
