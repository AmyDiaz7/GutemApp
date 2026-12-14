"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

import { Button } from "@/components/ui/button";

export function BackToTopButton() {
  // Guarda si la página ya se desplazó lo suficiente para mostrar el botón.
  const [isVisible, setIsVisible] = useState(false);

  // Actualiza el estado al cargar y al desplazarse, y retira el listener al desmontar.
  useEffect(() => {
    function updateVisibility() {
      // Espera a que se recorran 320 píxeles para no mostrar el botón cerca del inicio.
      setIsVisible(window.scrollY > 320);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  // Oculta el botón hasta que se cumple el umbral de desplazamiento.
  if (!isVisible) return null;

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      aria-label="Volver arriba"
      title="Volver arriba"
      className="fixed bottom-5 right-5 z-40 size-11 rounded-full border border-border bg-background shadow-lg transition-transform hover:-translate-y-0.5 md:hidden"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      {/* Vuelve al inicio con animación en lugar de saltar de golpe. */}
      <ArrowUp aria-hidden="true" />
    </Button>
  );
}
