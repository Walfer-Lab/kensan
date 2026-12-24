import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/env";
import type { Category, Task } from "@/lib/types/database";

export interface QueryTasksParams {
  search?: string;
  category?: string;
  difficulty?: string;
  minReward?: number;
  maxTime?: number;
  sort?: "newest" | "highest_reward";
  page?: number;
  pageSize?: number;
}

export interface QueryTasksResult {
  configured: boolean;
  tasks: Task[];
  categories: Category[];
  total: number;
  page: number;
  pageSize: number;
}

export async function queryPublicTasks(params: QueryTasksParams = {}): Promise<QueryTasksResult> {
  const page = Math.max(1, params.page || 1);
  const pageSize = Math.min(48, Math.max(1, params.pageSize || 12));
  const { configured } = getSupabaseConfig();

  if (!configured) {
    return { configured: false, tasks: [], categories: [], total: 0, page, pageSize };
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return { configured: false, tasks: [], categories: [], total: 0, page, pageSize };
  }
  const reader = createAdminSupabase() ?? supabase;

  try {
    const { data: categoriesData } = await reader
      .from("categories")
      .select("id, slug, name, description")
      .order("name", { ascending: true });

    const categories = (categoriesData as Category[] | null) ?? [];

    let query = reader
      .from("tasks")
      .select("*, category:categories(id, slug, name, description)", { count: "exact" })
      .eq("status", "open");

    if (params.search?.trim()) {
      const term = params.search.trim().replace(/[%_]/g, "");
      query = query.or(`title.ilike.%${term}%,short_description.ilike.%${term}%`);
    }

    if (params.category?.trim()) {
      const matched = categories.find(
        (c) => c.slug === params.category || c.id === params.category
      );
      if (matched) {
        query = query.eq("category_id", matched.id);
      }
    }

    if (params.difficulty && ["starter", "standard", "specialist"].includes(params.difficulty)) {
      query = query.eq("difficulty", params.difficulty);
    }

    if (typeof params.minReward === "number" && Number.isFinite(params.minReward) && params.minReward > 0) {
      query = query.gte("reward_inr_snapshot", params.minReward);
    }

    if (typeof params.maxTime === "number" && Number.isFinite(params.maxTime) && params.maxTime > 0) {
      query = query.lte("estimated_time_minutes", params.maxTime);
    }

    if (params.sort === "highest_reward") {
      query = query.order("reward_inr_snapshot", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, count, error } = await query.range(from, to);

    if (error) {
      return { configured: true, tasks: [], categories, total: 0, page, pageSize };
    }

    return {
      configured: true,
      tasks: (data as Task[] | null) ?? [],
      categories,
      total: count ?? 0,
      page,
      pageSize,
    };
  } catch {
    return { configured: true, tasks: [], categories: [], total: 0, page, pageSize };
  }
}

export async function queryPublicTaskById(taskId: string): Promise<{
  configured: boolean;
  task: Task | null;
}> {
  const { configured } = getSupabaseConfig();
  if (!configured) {
    return { configured: false, task: null };
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return { configured: false, task: null };
  }
  const reader = createAdminSupabase() ?? supabase;

  try {
    const { data, error } = await reader
      .from("tasks")
      .select("*, category:categories(id, slug, name, description)")
      .eq("id", taskId)
      .maybeSingle();

    if (error) {
      return { configured: true, task: null };
    }

    return { configured: true, task: (data as Task | null) ?? null };
  } catch {
    return { configured: true, task: null };
  }
}
