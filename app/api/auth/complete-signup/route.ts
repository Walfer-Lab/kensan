import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { ensureContributorProfile } from "@/lib/auth/profile-setup";

export async function POST() {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ redirectTo: "/dashboard" }, { status: 200 });
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return NextResponse.json({ error: "Authentication session missing." }, { status: 401 });
  }

  const result = await ensureContributorProfile(supabase, user);
  return NextResponse.json(result);
}
