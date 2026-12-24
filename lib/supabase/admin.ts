import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServiceRoleKey, getSupabaseConfig } from "@/lib/env";

export function createAdminSupabase(): SupabaseClient | null {
  const { url } = getSupabaseConfig();
  const serviceKey = getServiceRoleKey();
  if (!url || !serviceKey) return null;

  return createSupabaseClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
