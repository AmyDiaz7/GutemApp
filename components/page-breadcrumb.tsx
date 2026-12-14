"use client";

import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";

// Define un objeto que mapea las rutas a nombres de página legibles
const pageNames: Record<string, string> = {
  dashboard: "Dashboard",
  productos: "Productos",
  pedidos: "Pedidos",
};

export function PageBreadcrumb() {
  // Obtiene la ruta actual
  const pathname = usePathname();
  // Obtiene la última parte de la ruta y si no hay ninguna, utiliza "Inicio" como valor predeterminado
  const lastPart = pathname.split("/").filter(Boolean).at(-1) ?? "Inicio";
  // Busca el nombre de la página en el objeto pageNames, si no se encuentra, utiliza la última parte de la ruta
  const pageName = pageNames[lastPart] ?? lastPart;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbPage>{pageName}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
