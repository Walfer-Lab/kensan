import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { submissionSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Service unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const limit = checkRateLimit(`sub:${user.id}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many save attempts. Please slow down." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid submission data." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase() ?? supabase;
  const { data: app, error: fetchErr } = await admin
    .from("task_applications")
    .select("id, user_id, task_id, status")
    .eq("id", parsed.data.applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchErr) {
    return NextResponse.json(
      {
        error:
          fetchErr.code === "42501"
            ? "Database permission denied on task_applications table. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor."
            : "Could not load assignment record.",
      },
      { status: fetchErr.code === "42501" ? 403 : 500 }
    );
  }

  if (!app) {
    return NextResponse.json({ error: "Assignment record not found." }, { status: 404 });
  }

  if (["submitted", "under_review", "approved"].includes(app.status)) {
    return NextResponse.json(
      { error: "This submission is already locked for review and cannot be overwritten." },
      { status: 409 }
    );
  }

  const nextStatus = parsed.data.mode === "submit" ? "submitted" : "draft";
  const now = new Date().toISOString();

  const { error } = await admin
    .from("task_applications")
    .update({
      status: nextStatus,
      submission_payload: parsed.data.payload,
      submitted_at: parsed.data.mode === "submit" ? now : null,
    })
    .eq("id", app.id);

  if (error) {
    return NextResponse.json(
      {
        error:
          error.code === "42501"
            ? "Database permission denied on task_applications table. Run supabase/migrations/003_permissions_and_rls_fix.sql in Supabase SQL Editor."
            : "Could not save submission.",
      },
      { status: error.code === "42501" ? 403 : 500 }
    );
  }

  if (parsed.data.mode === "submit") {
    const { data: prof } = await admin
      .from("profiles")
      .select("first_task_submitted_at")
      .eq("id", user.id)
      .maybeSingle();

    if (prof && !prof.first_task_submitted_at) {
      await admin
        .from("profiles")
        .update({ first_task_submitted_at: now })
        .eq("id", user.id);
    }
  }

  return NextResponse.json({ ok: true, status: nextStatus });
}
