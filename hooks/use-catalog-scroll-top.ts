"use client";

import { useEffect, useRef, useState } from "react";

export function useCatalogScrollTop() {
  const catalogTitleRef = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    function updateScrollButton() {
      const title = catalogTitleRef.current;

      // Muestra el botón al salir el título del catálogo por la parte superior de la pantalla.
      setShowScrollTop(Boolean(title && title.getBoundingClientRect().top < 0));
    }

    window.addEventListener("scroll", updateScrollButton, { passive: true });
    updateScrollButton();

    return () => window.removeEventListener("scroll", updateScrollButton);
  }, []);

  return { catalogTitleRef, showScrollTop };
}
