"use client";

import { useEffect, useState } from "react";

import { PageBreadcrumb } from "@/components/page-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {

  // Guarda si la página se ha desplazado para cambiar el aspecto de la cabecera.
  const [isScrolled, setIsScrolled] = useState(false);

  // Actualiza el estado al cargar y al desplazarse, y quita el evento al desmontar el componente.
  useEffect(() => {
    function updateHeaderAppearance() {
      setIsScrolled(window.scrollY > 0);
    }

    updateHeaderAppearance();
    window.addEventListener("scroll", updateHeaderAppearance, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", updateHeaderAppearance);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2 border-b border-transparent bg-background shadow-none backdrop-blur-none transition-[border-color,box-shadow,backdrop-filter] duration-300 ease-in-out motion-reduce:transition-none md:h-16 ${
        isScrolled
          ? "border-border shadow-sm backdrop-blur"
          : ""
      }`}
    >

      {/* Añade borde, sombra y desenfoque solo después de que la página se desplaza. */}
      <div className="flex items-center gap-2 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
        />
        <PageBreadcrumb />
      </div>
    </header>
  );
}
