import type { AccountStatus, SubscriptionStatus } from "@/lib/types";

export function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function normalizeCurrencyCode(currency?: string): string {
  const code = currency?.trim().toUpperCase();
  if (code && /^[A-Z]{3}$/.test(code)) return code;
  return "USD";
}

export function formatCurrency(amount?: number, currency = "USD") {
  if (amount == null) return "—";
  const code = normalizeCurrencyCode(currency);
  try {
    return new Intl.NumberFormat("es-VE", { style: "currency", currency: code }).format(
      amount,
    );
  } catch {
    const formatted = new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    const label = currency?.trim().toUpperCase();
    return label ? `${formatted} ${label}` : formatted;
  }
}

export function truncateId(id: string, length = 8) {
  return id.length > length ? `${id.slice(0, length)}…` : id;
}

export const ACCOUNT_STATUS_LABELS: Record<AccountStatus, string> = {
  lead: "Lead",
  active: "Activa",
  past_due: "Morosa",
  suspended: "Suspendida",
  cancelled: "Cancelada",
};

export const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  trialing: "Trial",
  active: "Activa",
  past_due: "Morosa",
  paused: "Pausada",
  cancelled: "Cancelada",
  canceled: "Cancelada",
  expired: "Expirada",
  unpaid: "Impaga",
};

export function accountStatusClass(status: AccountStatus) {
  const map: Record<AccountStatus, string> = {
    lead: "bg-muted text-muted-foreground",
    active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    past_due: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    suspended: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
    cancelled: "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  };
  return map[status] ?? map.lead;
}

export function subscriptionStatusClass(status: SubscriptionStatus | string) {
  const map: Record<string, string> = {
    trialing: "bg-blue-100 text-blue-800",
    active: "bg-emerald-100 text-emerald-800",
    past_due: "bg-amber-100 text-amber-800",
    paused: "bg-muted text-muted-foreground",
    cancelled: "bg-gray-200 text-gray-700",
    canceled: "bg-gray-200 text-gray-700",
    expired: "bg-gray-200 text-gray-700",
    unpaid: "bg-red-100 text-red-800",
  };
  return map[status] ?? map.active;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** API a veces devuelve `fullname` en minúsculas en lugar de `fullName`. */
export function getPersonName(entity: {
  fullName?: string;
  fullname?: string;
  email?: string;
}) {
  const name = entity.fullName?.trim() || entity.fullname?.trim();
  return name || entity.email || "—";
}

const SAFE_STORE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Evita enlaces protocol-relative (`//evil.com`) desde slugs de API. */
export function getSafeStoreVitrinaPath(slug?: string): string | null {
  if (!slug || !SAFE_STORE_SLUG.test(slug)) return null;
  return `/${slug}`;
}
