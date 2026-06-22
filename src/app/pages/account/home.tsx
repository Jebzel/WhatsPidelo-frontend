import { useQuery } from "@tanstack/react-query";
import { Store, Building2 } from "lucide-react";
import { PageTitle } from "@/app/components/page-title";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Skeleton } from "@/app/components/ui/skeleton";
import { useAccount } from "@/app/context/account-context";
import { useAuth } from "@/app/context/auth-context";
import { fetchAccount } from "@/lib/api/accounts";
import { fetchStores } from "@/lib/api/stores";
import { accountStatusClass, ACCOUNT_STATUS_LABELS, formatDate } from "@/lib/utils/format";
import type { AccountStatus } from "@/lib/types";

export default function AccountHomePage() {
  const { accountId, membership } = useAccount();
  const { isDevMockAuth } = useAuth();

  const accountLabel =
    membership.tradeName || membership.accountName || accountId;

  const accountQuery = useQuery({
    queryKey: ["account", accountId],
    queryFn: () => fetchAccount(accountId),
  });

  const storesQuery = useQuery({
    queryKey: ["stores", accountId],
    queryFn: () => fetchStores(accountId),
  });

  const account = accountQuery.data;
  const storeCount = storesQuery.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Inicio"
        description={`Resumen de ${accountLabel}.`}
      />

      {isDevMockAuth && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Modo demo activo. Si no ves datos de Monchegal, confirma con backend el{" "}
          <code className="text-xs">accountId</code> en{" "}
          <code className="text-xs">VITE_DEV_MOCK_ACCOUNT_ID</code> — en prod ese
          usuario aún no existe en la API.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Cuenta
            </CardTitle>
          </CardHeader>
          <CardContent>
            {accountQuery.isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <p className="text-2xl font-semibold">
                  {account?.tradeName || account?.legalName || accountLabel}
                </p>
                {account?.status && (
                  <span
                    className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${accountStatusClass(account.status as AccountStatus)}`}
                  >
                    {ACCOUNT_STATUS_LABELS[account.status as AccountStatus] ??
                      account.status}
                  </span>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Store className="w-4 h-4" />
              Tiendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {storesQuery.isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <p className="text-2xl font-semibold">{storeCount}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              activas en esta cuenta
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tu rol
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold capitalize">{membership.role}</p>
            {account?.billingEmail && (
              <p className="text-xs text-muted-foreground mt-1 truncate">
                {account.billingEmail}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {storesQuery.data && storesQuery.data.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tiendas recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {storesQuery.data.slice(0, 5).map((store) => (
              <div
                key={store.id}
                className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-medium">{store.nombreComercial}</p>
                  <p className="text-xs text-muted-foreground">/{store.slug}</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatDate(store.createdAt)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
