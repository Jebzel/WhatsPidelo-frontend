import type { AccountMembership, AuthUser, MerchantAuthUser } from "@/lib/types";

const USER_KEY = "whatspidelo_merchant_user";
const MEMBERSHIPS_KEY = "whatspidelo_merchant_memberships";
const EXPIRY_KEY = "whatspidelo_merchant_token_exp";

type UserStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const MEMBERSHIP_ROLES = new Set([
  "owner",
  "admin",
  "billing",
  "viewer",
]);

function getUserStorage(remember: boolean): UserStorage {
  return remember ? localStorage : sessionStorage;
}

function readJsonFromStorage<T>(key: string): T | null {
  for (const storage of [localStorage, sessionStorage]) {
    const raw = storage.getItem(key);
    if (!raw) continue;
    try {
      return JSON.parse(raw) as T;
    } catch {
      storage.removeItem(key);
    }
  }
  return null;
}

export function normalizeAuthUser(raw: Record<string, unknown>): AuthUser {
  const fullname = String(raw.fullname ?? raw.fullName ?? "").trim();
  const nameParts = fullname.split(/\s+/).filter(Boolean);
  const firstName = String(raw.firstName ?? nameParts[0] ?? "");
  const lastName = String(
    raw.lastName ?? (nameParts.length > 1 ? nameParts.slice(1).join(" ") : ""),
  );

  const userIdRaw = raw.userId ?? raw.id;
  const userId =
    typeof userIdRaw === "number"
      ? userIdRaw
      : Number.parseInt(String(userIdRaw ?? "0"), 10) || 0;

  return {
    userId,
    username: String(raw.username ?? raw.email ?? ""),
    firstName,
    lastName,
    email: String(raw.email ?? raw.username ?? ""),
    roles: String(raw.roles ?? ""),
  };
}

export function normalizeMembership(raw: Record<string, unknown>): AccountMembership | null {
  const accountId = String(raw.accountId ?? raw.account_id ?? "").trim();
  if (!accountId) return null;

  const roleRaw = String(raw.role ?? raw.roleCode ?? "viewer").toLowerCase();
  const role = MEMBERSHIP_ROLES.has(roleRaw)
    ? (roleRaw as AccountMembership["role"])
    : "viewer";

  return {
    accountId,
    role,
    accountName: String(raw.accountName ?? raw.account_name ?? raw.tradeName ?? "").trim() || undefined,
    tradeName: String(raw.tradeName ?? raw.trade_name ?? "").trim() || undefined,
  };
}

export function normalizeMemberships(data: unknown): AccountMembership[] {
  if (!Array.isArray(data)) return [];
  return data
    .map((item) =>
      item && typeof item === "object"
        ? normalizeMembership(item as Record<string, unknown>)
        : null,
    )
    .filter((item): item is AccountMembership => item !== null);
}

export function getAuthDisplayName(user: AuthUser): string {
  const name = `${user.firstName} ${user.lastName}`.trim();
  return name || user.email || user.username || "Comercio";
}

export function getStoredUser(): AuthUser | null {
  const raw = readJsonFromStorage<Record<string, unknown>>(USER_KEY);
  return raw ? normalizeAuthUser(raw) : null;
}

export function getStoredMemberships(): AccountMembership[] {
  return normalizeMemberships(readJsonFromStorage<unknown>(MEMBERSHIPS_KEY));
}

export function getStoredMerchantUser(): MerchantAuthUser | null {
  const user = getStoredUser();
  if (!user) return null;
  return {
    ...user,
    memberships: getStoredMemberships(),
  };
}

export function setStoredUser(user: AuthUser, remember: boolean) {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
  getUserStorage(remember).setItem(USER_KEY, JSON.stringify(user));
}

export function setStoredMemberships(
  memberships: AccountMembership[],
  remember: boolean,
) {
  localStorage.removeItem(MEMBERSHIPS_KEY);
  sessionStorage.removeItem(MEMBERSHIPS_KEY);
  getUserStorage(remember).setItem(MEMBERSHIPS_KEY, JSON.stringify(memberships));
}

export function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function clearStoredMemberships() {
  localStorage.removeItem(MEMBERSHIPS_KEY);
  sessionStorage.removeItem(MEMBERSHIPS_KEY);
}

export function resolveTokenExpiryMs(
  token: string,
  expiresIn?: number,
): number | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? "")) as {
      exp?: number;
    };
    if (typeof payload.exp === "number") {
      return payload.exp * 1000;
    }
  } catch {
    // fall through
  }

  if (typeof expiresIn !== "number" || !Number.isFinite(expiresIn)) {
    return null;
  }

  if (expiresIn > 1_000_000_000) {
    return expiresIn * 1000;
  }

  return Date.now() + expiresIn * 1000;
}

export function setStoredTokenExpiry(expiryMs: number, remember: boolean) {
  localStorage.removeItem(EXPIRY_KEY);
  sessionStorage.removeItem(EXPIRY_KEY);
  getUserStorage(remember).setItem(EXPIRY_KEY, String(expiryMs));
}

export function getStoredTokenExpiry(): number | null {
  for (const storage of [localStorage, sessionStorage]) {
    const raw = storage.getItem(EXPIRY_KEY);
    if (!raw) continue;
    const value = Number.parseInt(raw, 10);
    if (Number.isFinite(value)) return value;
  }
  return null;
}

export function clearStoredTokenExpiry() {
  localStorage.removeItem(EXPIRY_KEY);
  sessionStorage.removeItem(EXPIRY_KEY);
}

export function clearAuthSession() {
  clearStoredUser();
  clearStoredMemberships();
  clearStoredTokenExpiry();
}

export function resolvePostLoginPath(memberships: AccountMembership[]): string {
  if (memberships.length === 0) return "/account/select";
  if (memberships.length === 1) return `/account/${memberships[0].accountId}`;
  return "/account/select";
}
