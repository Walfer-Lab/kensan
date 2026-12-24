export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return {
    url: url || null,
    anonKey: anonKey || null,
    configured: Boolean(url && anonKey),
  };
}

export function getServiceRoleKey(): string | null {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

export function getBankEncryptionKey(): string | null {
  const key = process.env.BANK_ENCRYPTION_KEY?.trim();
  return key && key.length >= 16 ? key : null;
}

export function getCashfreeConfig() {
  const appId = process.env.CASHFREE_APP_ID?.trim();
  const secretKey = process.env.CASHFREE_SECRET_KEY?.trim();
  const webhookSecret = process.env.CASHFREE_WEBHOOK_SECRET?.trim() || secretKey;
  const env = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
  const baseUrl =
    env === "production"
      ? "https://api.cashfree.com/pg"
      : "https://sandbox.cashfree.com/pg";

  const isPlaceholder =
    !appId ||
    !secretKey ||
    /your|placeholder|example|changeme/i.test(appId) ||
    /your|placeholder|example|changeme/i.test(secretKey);

  return {
    appId: appId || null,
    secretKey: secretKey || null,
    webhookSecret: webhookSecret || null,
    env,
    baseUrl,
    configured: !isPlaceholder,
  };
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/+$/, "");
  return "http://localhost:3000";
}
