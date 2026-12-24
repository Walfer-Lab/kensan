"use client";

import React, { useState } from "react";
import { Copy01Icon, Share08Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";

export function ReferralShare({
  referralCode,
  referralUrl,
}: {
  referralCode: string;
  referralUrl: string;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({
        title: "Copy failed",
        description: "Select and copy the link manually.",
        tone: "error",
      });
    }
  }

  const shareText = encodeURIComponent(
    `Join Kensan to complete simple photo, video, and voice tasks and get paid to your bank: ${referralUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${shareText}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(
    referralUrl
  )}&text=${encodeURIComponent("Join Kensan to complete simple phone tasks and earn payouts:")}`;

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Kensan",
          text: "Earn money doing simple tasks on your phone",
          url: referralUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    } else {
      await handleCopy();
    }
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-cotton)] p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[length:var(--text-lg)] font-display font-semibold text-[var(--color-ink)]">
            Your invite link
          </h2>
          <p className="text-[length:var(--text-sm)] text-[var(--color-ink-2)] mt-1">
            Earn 10% every time someone who signs up through your link completes a paid task.
          </p>
        </div>
        <span className="fig px-3 py-1.5 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[length:var(--text-sm)] font-semibold text-[var(--color-ink)] w-fit shrink-0">
          Code: {referralCode}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          readOnly
          value={referralUrl}
          aria-label="Your invite link"
          className="flex-1 h-10 px-3.5 rounded-[var(--radius-input)] bg-[var(--color-paper)] border border-[var(--color-rule-2)] text-[length:var(--text-sm)] fig text-[var(--color-ink)]"
        />
        <Button onClick={handleCopy} size="app" className="h-10 px-5">
          <AppIcon icon={copied ? Tick02Icon : Copy01Icon} size={16} />
          <span>{copied ? "Copied" : "Copy link"}</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2.5 pt-1">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]"
        >
          Share on WhatsApp
        </a>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary min-h-9 px-4 text-[length:var(--text-xs)]"
        >
          Share on Telegram
        </a>
        <Button variant="outline" size="sm" onClick={handleNativeShare}>
          <AppIcon icon={Share08Icon} size={14} />
          <span>More options</span>
        </Button>
      </div>
    </div>
  );
}
