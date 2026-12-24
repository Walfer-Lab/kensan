export type UserRole = "contributor" | "reviewer" | "admin";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  country: string | null;
  address_line: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  role: UserRole;
  referral_code: string;
  referred_by: string | null;
  onboarding_completed: boolean;
  identity_verified: boolean;
  bank_account_last4: string | null;
  bank_ifsc: string | null;
  bank_holder_name: string | null;
  upi_id: string | null;
  first_task_submitted_at: string | null;
  platform_fee_paid: boolean;
  wallet_balance_inr: number;
  pending_balance_inr: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export interface SubmissionField {
  id: string;
  label: string;
  type: "text" | "textarea" | "file" | "url" | "select";
  required: boolean;
  accept?: string;
  hint?: string;
}

export interface Task {
  id: string;
  title: string;
  short_description: string;
  description: string;
  instructions: string;
  category_id: string | null;
  category?: Category | null;
  difficulty: "starter" | "standard" | "specialist";
  reward_amount: number;
  reward_currency: "INR" | "USD";
  reward_inr_snapshot: number;
  usd_inr_rate: number | null;
  estimated_time_minutes: number;
  total_slots: number;
  available_slots: number;
  deadline: string | null;
  status: "open" | "paused" | "closed";
  is_starter_task: boolean;
  requires_platform_fee: boolean;
  required_equipment: string[];
  expected_deliverables: string[];
  warnings: string[];
  submission_schema: {
    fields: SubmissionField[];
  } | null;
  created_at: string;
}

export interface TaskApplication {
  id: string;
  task_id: string;
  user_id: string;
  status: "applied" | "draft" | "submitted" | "under_review" | "approved" | "rejected";
  submission_payload: Record<string, string> | null;
  reviewer_notes: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  created_at: string;
  task?: Task | null;
}

export interface WalletTransaction {
  id: string;
  user_id: string;
  type: "task_reward" | "referral_commission" | "withdrawal" | "platform_fee";
  amount_inr: number;
  status: "pending" | "approved" | "paid" | "failed";
  reference_id: string | null;
  description: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  body: string;
  read_at: string | null;
  href: string | null;
  created_at: string;
}

export interface ReferralSummary {
  id: string;
  referred_email_masked: string;
  status: string;
  commission_earned_inr: number;
  created_at: string;
}
