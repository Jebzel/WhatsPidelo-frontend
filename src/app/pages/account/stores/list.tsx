import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Store } from "lucide-react";
import { PageTitle } from "@/app/components/page-title";
import { EmptyState } from "@/app/components/empty-state";
import { Input } from "@/app/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/ui/table";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Card, CardContent } from "@/app/components/ui/card";
import { useAccount } from "@/app/context/account-context";
import { useAuth } from "@/app/context/auth-context";
import { fetchStores } from "@/lib/api/stores";
import { formatDate } from "@/lib/utils/format";

export default function AccountStoresPage() {
  const { accountId } = useAccount();
  const { isDevMockAuth } = useAuth();
  const [search, setSearch] = useState("");

  const storesQuery = useQuery({
    queryKey: ["stores", accountId],
    queryFn: () => fetchStores(accountId),
  });

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return (storesQuery.data ?? []).filter(
      (store) =>
        !q ||
        store.nombreComercial.toLowerCase().includes(q) ||
        store.slug.toLowerCase().includes(q) ||
        store.email.toLowerCase().includes(q),
    );
  }, [storesQuery.data, search]);

  return (
    <div className="space-y-6">
      <PageTitle
        title="Mis tiendas"
        description="Tiendas asociadas a tu cuenta."
      />

      {isDevMockAuth && (
        <p className="text-xs text-muted-foreground">
          Modo demo: lectura vía API staff hasta login merchant real.
        </p>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar nombre, slug, email…"
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {storesQuery.isLoading ? (
        <Card>
          <CardContent className="p-6 space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </CardContent>
        </Card>
      ) : storesQuery.isError ? (
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={Store}
              title="No pudimos cargar las tiendas"
              description="Verifica VITE_DEV_STAFF_EMAIL/PASSWORD en .env.local (modo demo) o que el backend acepte tu token merchant."
            />
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <EmptyState
              icon={Store}
              title="Sin tiendas en esta cuenta"
              description={
                isDevMockAuth
                  ? "En prod no existe aún el usuario Monchegal. Ajusta VITE_DEV_MOCK_ACCOUNT_ID al UUID real de la cuenta o pide a backend que cree el owner y devuelva memberships."
                  : "Esta cuenta no tiene tiendas registradas en la API."
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tienda</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Creada</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((store) => (
                <TableRow key={store.id}>
                  <TableCell className="font-medium">
                    {store.nombreComercial}
                  </TableCell>
                  <TableCell>{store.slug}</TableCell>
                  <TableCell>{store.email}</TableCell>
                  <TableCell>{formatDate(store.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
