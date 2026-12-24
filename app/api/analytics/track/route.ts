import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`track:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.eventName !== "string" || !/^[a-z0-9_.:-]{2,80}$/i.test(body.eventName)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const safeProperties =
    typeof body.properties === "object" && body.properties !== null && !Array.isArray(body.properties)
      ? JSON.parse(JSON.stringify(body.properties).slice(0, 1024))
      : {};

  const supabase = await createServerSupabase();
  let userId: string | null = null;
  if (supabase) {
    const { data } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
    userId = data.user?.id ?? null;
  }

  const client = createAdminSupabase() ?? supabase;
  if (client) {
    await client
      .from("analytics_events")
      .insert({
        user_id: userId,
        event_name: body.eventName.slice(0, 80),
        properties: safeProperties,
      })
      .then(() => {});
  }

  return NextResponse.json({ ok: true });
}
