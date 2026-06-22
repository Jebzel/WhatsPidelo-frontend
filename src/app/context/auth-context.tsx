import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { loginMerchant } from "@/lib/api/auth";
import { fetchMerchantMe } from "@/lib/api/me";
import { ApiError } from "@/lib/api/client";
import {
  buildDevMockSession,
  isDevMockAuthEnabled,
  isDevMockToken,
} from "@/lib/dev-mock-auth";
import { clearActiveAccountId } from "@/lib/account-session";
import {
  clearAuthSession,
  clearStoredTokenExpiry,
  getAuthDisplayName,
  getStoredMemberships,
  getStoredTokenExpiry,
  getStoredUser,
  normalizeAuthUser,
  normalizeMemberships,
  resolveTokenExpiryMs,
  setStoredMemberships,
  setStoredTokenExpiry,
  setStoredUser,
} from "@/lib/auth-session";
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/lib/api/client";
import type { AccountMembership, AuthUser } from "@/lib/types";

interface AuthContextValue {
  user: AuthUser | null;
  memberships: AccountMembership[];
  isAuthenticated: boolean;
  isLoading: boolean;
  isDevMockAuth: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<AccountMembership[]>;
  logout: () => void;
  refreshMemberships: () => Promise<AccountMembership[]>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function redirectToLogin() {
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
}

function extractMembershipsFromLogin(data: {
  memberships?: unknown;
  user?: Record<string, unknown>;
}): AccountMembership[] {
  if (data.memberships) {
    return normalizeMemberships(data.memberships);
  }
  const nested = data.user?.memberships;
  return normalizeMemberships(nested);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [memberships, setMemberships] = useState<AccountMembership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const expiryTimerRef = useRef<number | null>(null);

  const clearExpiryTimer = useCallback(() => {
    if (expiryTimerRef.current !== null) {
      window.clearTimeout(expiryTimerRef.current);
      expiryTimerRef.current = null;
    }
  }, []);

  const logout = useCallback(() => {
    clearExpiryTimer();
    clearStoredToken();
    clearAuthSession();
    clearActiveAccountId();
    setUser(null);
    setMemberships([]);
    redirectToLogin();
  }, [clearExpiryTimer]);

  const scheduleExpiry = useCallback(
    (expiryMs: number) => {
      clearExpiryTimer();
      const delay = expiryMs - Date.now();
      if (delay <= 0) {
        return;
      }
      expiryTimerRef.current = window.setTimeout(() => logout(), delay);
    },
    [clearExpiryTimer, logout],
  );

  const applySession = useCallback(
    (
      nextUser: AuthUser,
      nextMemberships: AccountMembership[],
      remember: boolean,
      token: string,
      expiresIn?: number,
    ) => {
      setStoredToken(token, remember);
      setStoredUser(nextUser, remember);
      setStoredMemberships(nextMemberships, remember);

      const expiryMs = resolveTokenExpiryMs(token, expiresIn);
      if (expiryMs && expiryMs > Date.now()) {
        setStoredTokenExpiry(expiryMs, remember);
        scheduleExpiry(expiryMs);
      } else {
        clearStoredTokenExpiry();
      }

      setUser(nextUser);
      setMemberships(nextMemberships);
    },
    [scheduleExpiry],
  );

  useEffect(() => {
    const token = getStoredToken();
    const storedUser = getStoredUser();
    const storedMemberships = getStoredMemberships();

    if (token && storedUser) {
      setUser(storedUser);
      setMemberships(storedMemberships);
      const expiryMs = getStoredTokenExpiry();
      if (expiryMs) {
        if (expiryMs <= Date.now()) {
          clearStoredToken();
          clearAuthSession();
          setUser(null);
          setMemberships([]);
        } else {
          scheduleExpiry(expiryMs);
        }
      }
    } else if (token || storedUser) {
      clearStoredToken();
      clearAuthSession();
    }

    setIsLoading(false);

    return () => clearExpiryTimer();
  }, [clearExpiryTimer, scheduleExpiry]);

  const refreshMemberships = useCallback(async () => {
    if (isDevMockToken(getStoredToken())) {
      return getStoredMemberships();
    }
    const me = await fetchMerchantMe();
    const nextUser = normalizeAuthUser(me.user as Record<string, unknown>);
    const nextMemberships = normalizeMemberships(me.memberships);
    const remember = Boolean(localStorage.getItem("whatspidelo_merchant_token"));
    setStoredUser(nextUser, remember);
    setStoredMemberships(nextMemberships, remember);
    setUser(nextUser);
    setMemberships(nextMemberships);
    return nextMemberships;
  }, []);

  const login = useCallback(
    async (email: string, password: string, remember = false) => {
      const applyDevMock = () => {
        const mock = buildDevMockSession(email.trim());
        applySession(mock.user, mock.memberships, remember, mock.token);
        return mock.memberships;
      };

      try {
        const response = await loginMerchant(email, password);
        const normalizedUser = normalizeAuthUser(
          response.user as Record<string, unknown>,
        );
        const nextMemberships = extractMembershipsFromLogin(response);

        if (nextMemberships.length === 0) {
          if (isDevMockAuthEnabled()) {
            return applyDevMock();
          }
          throw new ApiError(
            "Este usuario no tiene cuentas de comercio. Si es staff interno, usa Brou Platform en http://localhost:5173/platform/login. Si es comercio, el backend debe devolver memberships en POST /login.",
            403,
          );
        }

        applySession(
          normalizedUser,
          nextMemberships,
          remember,
          response.token,
          response.expiresIn,
        );

        return nextMemberships;
      } catch (err) {
        if (
          isDevMockAuthEnabled() &&
          err instanceof ApiError &&
          (err.status === 403 || err.status === 401)
        ) {
          return applyDevMock();
        }
        throw err;
      }
    },
    [applySession],
  );

  const isDevMockAuth = isDevMockToken(getStoredToken());

  const value = useMemo(
    () => ({
      user,
      memberships,
      isAuthenticated: Boolean(user && getStoredToken()),
      isLoading,
      isDevMockAuth,
      login,
      logout,
      refreshMemberships,
    }),
    [user, memberships, isLoading, isDevMockAuth, login, logout, refreshMemberships],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export { getAuthDisplayName };
