import { requireAuth } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { PublicacionTablonForm } from "@/components/comunicacion/publicacion-form";

export default async function NuevaPublicacionPage() {
  await requireAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva publicación"
        description="Comparte un mensaje en el tablón"
      />
      <PublicacionTablonForm />
    </div>
  );
}
