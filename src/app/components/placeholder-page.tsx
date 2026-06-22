import { PageTitle } from "@/app/components/page-title";
import { Card, CardContent } from "@/app/components/ui/card";

interface PlaceholderPageProps {
  title: string;
  description: string;
  sprint?: string;
}

export function PlaceholderPage({
  title,
  description,
  sprint = "Sprint 2+",
}: PlaceholderPageProps) {
  return (
    <div className="space-y-6">
      <PageTitle title={title} description={description} />
      <Card>
        <CardContent className="py-10 text-center space-y-2">
          <p className="text-muted-foreground text-sm">{description}</p>
          <p className="text-xs text-muted-foreground">
            Pantalla planificada para {sprint}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
