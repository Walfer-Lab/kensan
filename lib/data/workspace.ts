import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import type {
  NotificationItem,
  ReferralSummary,
  TaskApplication,
  WalletTransaction,
} from "@/lib/types/database";

export async function queryUserWorkspace(userId: string) {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return {
      applications: [] as TaskApplication[],
      transactions: [] as WalletTransaction[],
      notifications: [] as NotificationItem[],
      referrals: [] as ReferralSummary[],
    };
  }

  try {
    const reader = createAdminSupabase() ?? supabase;
    const [appsRes, txRes, notifRes, refRes] = await Promise.all([
      reader
        .from("task_applications")
        .select("*, task:tasks(*, category:categories(id, slug, name, description))")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      reader
        .from("wallet_transactions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50),
      reader
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(40),
      reader
        .from("referrals")
        .select("*")
        .eq("referrer_id", userId)
        .order("created_at", { ascending: false }),
    ]);

    return {
      applications: (appsRes.data as TaskApplication[] | null) ?? [],
      transactions: (txRes.data as WalletTransaction[] | null) ?? [],
      notifications: (notifRes.data as NotificationItem[] | null) ?? [],
      referrals: (refRes.data as ReferralSummary[] | null) ?? [],
    };
  } catch {
    return {
      applications: [] as TaskApplication[],
      transactions: [] as WalletTransaction[],
      notifications: [] as NotificationItem[],
      referrals: [] as ReferralSummary[],
    };
  }
}
