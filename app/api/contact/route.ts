import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validation/schemas";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, 6, 300_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a few minutes before retrying." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check all required fields." },
      { status: 400 }
    );
  }

  const client = createAdminSupabase() ?? (await createServerSupabase());
  if (!client) {
    return NextResponse.json(
      { error: "Support desk is temporarily unavailable. Email support@kensan.tech directly." },
      { status: 503 }
    );
  }

  const { error } = await client.from("support_inquiries").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    topic: parsed.data.topic,
    message: parsed.data.message,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not send your message right now. Please email support@kensan.tech directly." },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true });
}
