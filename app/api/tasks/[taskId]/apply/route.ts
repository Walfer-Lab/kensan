import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const uuidSchema = z.string().uuid();

export async function POST(
  request: Request,
  context: { params: Promise<{ taskId: string }> }
) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`apply:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const { taskId } = await context.params;
  if (!uuidSchema.safeParse(taskId).success) {
    return NextResponse.json({ error: "Invalid assignment identifier." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to reserve this engagement." }, { status: 401 });
  }

  const admin = createAdminSupabase() ?? supabase;

  const [{ data: profile, error: profileErr }, { data: task, error: taskErr }] = await Promise.all([
    admin.from("profiles").select("onboarding_completed, platform_fee_paid").eq("id", user.id).maybeSingle(),
    admin.from("tasks").select("id, status, available_slots, deadline, requires_platform_fee").eq("id", taskId).maybeSingle(),
  ]);

  if (profileErr?.code === "42501" || taskErr?.code === "42501") {
    return NextResponse.json(
      {
        error:
          "Database permission denied. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor.",
      },
      { status: 403 }
    );
  }

  if (!profile || !profile.onboarding_completed) {
    return NextResponse.json(
      { error: "Complete profile and bank setup before reserving engagements.", redirectTo: "/onboarding" },
      { status: 403 }
    );
  }

  if (!task || task.status !== "open") {
    return NextResponse.json({ error: "This engagement is no longer open." }, { status: 404 });
  }

  if (task.available_slots <= 0) {
    return NextResponse.json({ error: "All contributor slots are currently filled." }, { status: 409 });
  }

  if (task.deadline && new Date(task.deadline).getTime() <= Date.now()) {
    return NextResponse.json({ error: "The submission window has closed." }, { status: 409 });
  }

  if (task.requires_platform_fee && !profile.platform_fee_paid) {
    return NextResponse.json(
      {
        error: "Complete starter verification before applying to specialist tiers.",
        redirectTo: "/platform-fee",
      },
      { status: 403 }
    );
  }

  const { data: existingApp } = await admin
    .from("task_applications")
    .select("id, status")
    .eq("task_id", taskId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingApp) {
    return NextResponse.json({ application: existingApp, alreadyApplied: true });
  }

  // Atomic slot decrement before creating the application to prevent over-booking.
  const { data: slotClaimed, error: slotErr } = await admin
    .from("tasks")
    .update({ available_slots: task.available_slots - 1 })
    .eq("id", taskId)
    .eq("available_slots", task.available_slots)
    .gt("available_slots", 0)
    .select("available_slots")
    .maybeSingle();

  if (slotErr || !slotClaimed) {
    return NextResponse.json(
      { error: "Slots changed while booking. Refresh and try again." },
      { status: 409 }
    );
  }

  const { data: created, error: insertError } = await admin
    .from("task_applications")
    .insert({
      task_id: taskId,
      user_id: user.id,
      status: "applied",
    })
    .select("id, status")
    .single();

  if (insertError) {
    await admin
      .from("tasks")
      .update({ available_slots: task.available_slots })
      .eq("id", taskId);
    return NextResponse.json({ error: "Could not confirm engagement. Please retry." }, { status: 500 });
  }

  return NextResponse.json({ application: created });
}
