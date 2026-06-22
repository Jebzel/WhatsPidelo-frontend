import { getSafeHttpMessage } from "./http-errors";
import { clearAuthSession } from "@/lib/auth-session";
import { clearActiveAccountId } from "@/lib/account-session";
import { isDevMockToken } from "@/lib/dev-mock-auth";
import { getEffectiveApiToken } from "@/lib/dev-staff-api-token";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  "https://broutiendasbackend.vercel.app/api/v1";

export const TOKEN_KEY = "whatspidelo_merchant_token";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string, remember: boolean) {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getEffectiveApiToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const merchantToken = getStoredToken();
    const isMock = isDevMockToken(merchantToken);
    if (!isMock) {
      clearStoredToken();
      clearAuthSession();
      clearActiveAccountId();
    }
    if (
      !isMock &&
      !path.includes("/login") &&
      typeof window !== "undefined"
    ) {
      window.location.href = "/login";
    }
  }

  const text = await response.text();
  let data: unknown;
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      if (!response.ok) {
        throw new ApiError(
          getSafeHttpMessage(response.status, text.slice(0, 200)),
          response.status,
        );
      }
      data = undefined;
    }
  }

  if (!response.ok) {
    const rawMessage =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof (data as { message: unknown }).message === "string"
        ? (data as { message: string }).message
        : undefined;
    throw new ApiError(
      getSafeHttpMessage(response.status, rawMessage),
      response.status,
      data,
    );
  }

  return data as T;
}
