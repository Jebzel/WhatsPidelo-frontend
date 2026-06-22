import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Building2, ChevronRight } from "lucide-react";
import { useAuth } from "@/app/context/auth-context";
import { PageTitle } from "@/app/components/page-title";
import { Card, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { setActiveAccountId } from "@/lib/account-session";

const ROLE_LABELS: Record<string, string> = {
  owner: "Propietario",
  admin: "Administrador",
  billing: "Facturación",
  viewer: "Solo lectura",
};

export default function AccountSelectPage() {
  const navigate = useNavigate();
  const { memberships } = useAuth();

  useEffect(() => {
    if (memberships.length === 1) {
      navigate(`/account/${memberships[0].accountId}`, { replace: true });
    }
  }, [memberships, navigate]);

  const handleSelect = (accountId: string) => {
    setActiveAccountId(accountId);
    navigate(`/account/${accountId}`);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] dark:bg-background p-4 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <PageTitle
          title="Selecciona una cuenta"
          description="Elige la cuenta de comercio con la que quieres trabajar."
        />

        {memberships.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center space-y-3">
              <p className="text-muted-foreground text-sm">
                No encontramos cuentas asociadas a tu usuario.
              </p>
              <p className="text-xs text-muted-foreground">
                El backend debe habilitar login merchant y devolver memberships en
                POST /login o GET /me.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {memberships.map((membership) => {
              const label =
                membership.tradeName ||
                membership.accountName ||
                membership.accountId;
              return (
                <Card key={membership.accountId} className="hover:shadow-md transition-shadow">
                  <CardContent className="py-5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#000943]/10 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-[#000943]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{label}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {membership.accountId}
                        </p>
                        <Badge variant="secondary" className="mt-2 text-xs">
                          {ROLE_LABELS[membership.role] ?? membership.role}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="bg-[#006BFF] hover:bg-[#006BFF]/90 shrink-0"
                      onClick={() => handleSelect(membership.accountId)}
                    >
                      Entrar
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
