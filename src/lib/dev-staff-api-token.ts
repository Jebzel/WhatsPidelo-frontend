import { isDevMockAuthEnabled, isDevMockToken } from "@/lib/dev-mock-auth";

const TOKEN_KEY = "whatspidelo_merchant_token";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  "https://broutiendasbackend.vercel.app/api/v1";

let cachedStaffToken: string | null = null;

export function clearDevStaffApiToken() {
  cachedStaffToken = null;
}

export async function getEffectiveApiToken(): Promise<string | null> {
  const merchantToken =
    localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
  if (!merchantToken) return null;

  if (!isDevMockToken(merchantToken) || !isDevMockAuthEnabled()) {
    return merchantToken;
  }

  const email = import.meta.env.VITE_DEV_STAFF_EMAIL?.trim();
  const password = import.meta.env.VITE_DEV_STAFF_PASSWORD;
  if (!email || !password) return null;

  if (cachedStaffToken) return cachedStaffToken;

  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as { token?: string };
  cachedStaffToken = data.token ?? null;
  return cachedStaffToken;
}
