"use client";

import React, { useState } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      toast({ title: "Referral link copied", description: referralUrl, tone: "success" });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({ title: "Copy failed", description: "Select and copy the URL manually.", tone: "error" });
    }
  }

  const shareText = encodeURIComponent(
    `Join Kensan to complete verified real-world mobile tasks and receive direct payouts: ${referralUrl}`
  );

  const whatsappUrl = `https://wa.me/?text=${shareText}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(
    "Join Kensan to complete real-world mobile tasks:"
  )}`;

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Kensan",
          text: "Complete verified real-world mobile tasks",
          url: referralUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    } else {
      handleCopy();
    }
  }

  return (
    <div className="cotton-stock p-6 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-[var(--text-title)] text-ink">Your personal referral link</h2>
          <p className="text-[var(--text-sm)] text-muted mt-0.5">
            Earn 10% commission on eligible approved task rewards earned by friends who sign up with this link.
          </p>
        </div>
        <span className="fig px-3 py-1.5 rounded-[var(--radius-input)] bg-paper-2 border border-rule text-[var(--text-sm)] font-semibold text-ink w-fit">
          Code: {referralCode}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          readOnly
          value={referralUrl}
          aria-label="Your referral URL"
          className="flex-1 h-11 px-3.5 rounded-[var(--radius-input)] bg-paper border border-rule-2 text-[var(--text-sm)] fig text-ink"
        />
        <Button onClick={handleCopy} size="app" className="h-11 px-5">
          {copied ? <Check className="h-4 w-4 inline mr-1.5" aria-hidden="true" /> : <Copy className="h-4 w-4 inline mr-1.5" aria-hidden="true" />}
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2.5 pt-1">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-card min-h-9 px-4 inline-flex items-center text-[var(--text-xs)] font-medium no-underline"
        >
          Share on WhatsApp
        </a>
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-card min-h-9 px-4 inline-flex items-center text-[var(--text-xs)] font-medium no-underline"
        >
          Share on Telegram
        </a>
        <Button variant="outline" size="sm" onClick={handleNativeShare}>
          <Share2 className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
          More options
        </Button>
      </div>
    </div>
  );
}
