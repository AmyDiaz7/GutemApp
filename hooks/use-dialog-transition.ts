"use client";

import { useEffect, useState } from "react";

export function useDialogTransition<Mode extends string>() {
  const [dialog, setDialog] = useState<Mode | null>(null);
  const [isDialogClosing, setIsDialogClosing] = useState(false);

  useEffect(() => {
    if (!isDialogClosing) return;


    // Espera lo mismo que dura la animación antes de desmontar el diálogo.
    const timeoutId = window.setTimeout(() => {
      setDialog(null);
      setIsDialogClosing(false);
    }, 200);

    return () => window.clearTimeout(timeoutId);
  }, [isDialogClosing]);

  function openDialog(mode: Mode) {
    setIsDialogClosing(false);
    setDialog(mode);
  }

  function closeDialog() {

    // Omite la espera si la persona prefiere reducir las animaciones.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDialog(null);
      setIsDialogClosing(false);
    } else {
      setIsDialogClosing(true);
    }
  }

  return { dialog, isDialogClosing, openDialog, closeDialog };
}
