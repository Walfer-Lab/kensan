export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatUSD(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "Flexible";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

export function formatDateIN(isoDate: string | null | undefined): string {
  if (!isoDate) return "Open deadline";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Open deadline";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    open: "Open",
    active: "Active",
    paused: "Paused",
    closed: "Closed",
    applied: "Applied",
    draft: "Draft saved",
    submitted: "Submitted",
    under_review: "Under review",
    approved: "Approved",
    rejected: "Needs revision",
    paid: "Settled",
    pending: "Pending",
    processing: "Processing",
    failed: "Failed",
    available: "Available",
    verified: "Verified",
  };
  return map[status] || status.replace(/_/g, " ");
}

export function maskAccountNumber(accountNumber: string): string {
  const clean = accountNumber.replace(/\s+/g, "");
  if (clean.length <= 4) return "••••";
  return `•••• ${clean.slice(-4)}`;
}
