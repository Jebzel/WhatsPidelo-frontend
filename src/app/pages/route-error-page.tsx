import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import logo1 from "@/imports/logo1.svg";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";

function getErrorContent(error: unknown): {
  title: string;
  description: string;
  detail?: string;
} {
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      return {
        title: "Página no encontrada",
        description: "La ruta que buscas no existe o fue movida.",
        detail: error.statusText || undefined,
      };
    }
    return {
      title: `Error ${error.status}`,
      description: "No pudimos completar la acción. Intenta de nuevo.",
      detail:
        typeof error.data === "string"
          ? error.data
          : error.statusText || undefined,
    };
  }

  if (error instanceof Error) {
    return {
      title: "Algo salió mal",
      description:
        "Ocurrió un error inesperado en la aplicación. Puedes reintentar o volver al inicio.",
      detail: import.meta.env.DEV ? error.message : undefined,
    };
  }

  return {
    title: "Algo salió mal",
    description: "Ocurrió un error inesperado. Intenta de nuevo más tarde.",
  };
}

export default function RouteErrorPage() {
  const error = useRouteError();
  const { title, description, detail } = getErrorContent(error);

  return (
    <div className="min-h-screen bg-[#f5f5f7] dark:bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <img src={logo1} alt="BROU" className="h-12 mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Brou · Shop</p>
        </div>

        <Card className="shadow-lg border-border">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {description}
            </p>
            {detail && (
              <p className="text-xs font-mono text-left bg-muted rounded-lg p-3 break-all text-muted-foreground">
                {detail}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button
                type="button"
                className="bg-[#000943] hover:bg-[#000943]/90"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reintentar
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link to="/account/select">
                  <Home className="w-4 h-4 mr-2" />
                  Ir al inicio
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
