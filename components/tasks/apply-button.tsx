"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface ApplyButtonProps {
  taskId: string;
  isAuthenticated: boolean;
  onboardingCompleted: boolean;
  existingApplication: { id: string; status: string } | null;
  availableSlots: number;
  isExpired: boolean;
}

export function ApplyButton({
  taskId,
  isAuthenticated,
  onboardingCompleted,
  existingApplication,
  availableSlots,
  isExpired,
}: ApplyButtonProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    return (
      <Link href={`/login?next=/tasks/${taskId}`} className="btn-primary w-full">
        Sign in to start
      </Link>
    );
  }

  if (!onboardingCompleted) {
    return (
      <Link href="/onboarding" className="btn-primary w-full">
        Finish profile setup first
      </Link>
    );
  }

  if (existingApplication) {
    return (
      <Link href={`/my-tasks?open=${existingApplication.id}`} className="btn-secondary w-full">
        Continue in My Tasks
      </Link>
    );
  }

  if (isExpired) {
    return (
      <Button disabled className="w-full">
        Task closed
      </Button>
    );
  }

  if (availableSlots <= 0) {
    return (
      <Button disabled className="w-full">
        All spots filled
      </Button>
    );
  }

  async function handleApply() {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks/${taskId}/apply`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.redirectTo) {
          router.push(data.redirectTo);
          return;
        }
        toast({
          title: "Couldn't start task",
          description: data.error || "Please try again in a moment.",
          tone: "error",
        });
        return;
      }

      router.push(`/my-tasks?open=${data.application?.id ?? ""}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleApply} loading={loading} size="app" className="w-full">
      {loading ? "Starting..." : "Start this task"}
    </Button>
  );
}
