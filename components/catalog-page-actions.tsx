import { ArrowUp, Plus } from "lucide-react";
// Importa RefObject de React para tipar la referencia al título del catálogo.
import type { RefObject } from "react";

import { Button } from "@/components/ui/button";

// Define los datos que recibe el componente para mostrar acciones flotantes.
type CatalogPageActionsProps = {
  showScrollTop: boolean;
  catalogTitleRef: RefObject<HTMLDivElement | null>;
  onCreate: () => void;
  createLabel?: string;
  mobileCreateLabel?: string;
  scrollLabel?: string;
};

// Muestra los botones flotantes fijos en la esquina inferior derecha de la pantalla.
export function CatalogPageActions({
  showScrollTop,
  catalogTitleRef,
  onCreate,
  createLabel = "Agregar producto",
  mobileCreateLabel = "Agregar",
  scrollLabel = "Volver al catálogo",
}: CatalogPageActionsProps) {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Muestra el botón para volver arriba solo cuando showScrollTop es verdadero. */}
      {showScrollTop && (
        <Button
          variant="secondary"
          size="icon"
          aria-label={scrollLabel}
          title={scrollLabel}
          className="size-11 rounded-full border border-border bg-background shadow-lg transition-transform hover:-translate-y-0.5"
          // Lleva la pantalla de forma suave hasta el título del catálogo si la referencia existe.
          onClick={() =>
            catalogTitleRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }
        >
          <ArrowUp aria-hidden="true" />
        </Button>
      )}
      <Button
        type="button"
        onClick={onCreate}
        className="h-12 gap-2 rounded-full px-5 shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:!bg-[color-mix(in_oklch,var(--primary),var(--foreground)_8%)]"
      >
        <Plus aria-hidden="true" />
        {/* Muestra el texto completo en pantallas grandes y uno más corto en móviles para ahorrar espacio. */}
        <span className="hidden sm:inline">{createLabel}</span>
        <span className="sm:hidden">{mobileCreateLabel}</span>
      </Button>
    </div>
  );
}
