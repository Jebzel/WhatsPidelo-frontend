import {
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { Navigate, Outlet, useParams } from "react-router";
import { useAuth } from "@/app/context/auth-context";
import { setActiveAccountId } from "@/lib/account-session";
import type { AccountMembership, AccountMembershipRole } from "@/lib/types";

interface AccountContextValue {
  accountId: string;
  membership: AccountMembership;
  role: AccountMembershipRole;
}

const AccountContext = createContext<AccountContextValue | undefined>(
  undefined,
);

export function AccountProvider() {
  const { accountId = "" } = useParams<{ accountId: string }>();
  const { memberships, isLoading } = useAuth();

  const membership = useMemo(
    () => memberships.find((item) => item.accountId === accountId) ?? null,
    [memberships, accountId],
  );

  useEffect(() => {
    if (membership) {
      setActiveAccountId(accountId);
    }
  }, [accountId, membership]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Cargando cuenta…</p>
        </div>
      </div>
    );
  }

  if (!membership) {
    return <Navigate to="/account/select" replace />;
  }

  const value: AccountContextValue = {
    accountId,
    membership,
    role: membership.role,
  };

  return (
    <AccountContext.Provider value={value}>
      <Outlet />
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error("useAccount must be used within AccountProvider");
  }
  return context;
}

export function useAccountRole() {
  return useAccount().role;
}
