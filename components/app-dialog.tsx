"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";

type AppDialogProps = {
  titleId: string;
  title: string;
  description: ReactNode;
  size: "narrow" | "wide";
  isClosing: boolean;
  onClose: () => void;
  onDialogElementChange: (element: HTMLDialogElement | null) => void;
  children: ReactNode;
};

const dialogWidths = {
  narrow: "max-w-lg",
  wide: "max-w-3xl",
} as const;

export function AppDialog({
  titleId,
  title,
  description,
  size,
  isClosing,
  onClose,
  onDialogElementChange,
  children,
}: AppDialogProps) {
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(
    null,
  );
  const setDialogRef = useCallback(
    (element: HTMLDialogElement | null) => {
      setDialogElement(element);
      onDialogElementChange(element);
    },
    [onDialogElementChange],
  );

  useEffect(() => {
    if (!dialogElement) return;

    const body = document.body;
    const scrollY = window.scrollY;
    const previousOverflow = body.style.overflow;


    // Abre el diálogo nativo y evita que el fondo se desplace mientras está activo.
    dialogElement.showModal();
    body.style.overflow = "hidden";

    return () => {
      if (dialogElement.open) dialogElement.close();
      body.style.overflow = previousOverflow;

      // Devuelve la página al mismo punto después de cerrar el diálogo.
      window.scrollTo(0, scrollY);
    };
  }, [dialogElement]);

  return (
    <dialog
      ref={setDialogRef}
      aria-modal="true"
      aria-labelledby={titleId}
      className={`pointer-events-auto fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-4 backdrop:bg-black/50 motion-reduce:animate-none ${
        isClosing
          ? "animate-out fade-out-0 duration-200"
          : "animate-in fade-in-0 duration-200"
      }`}
      style={isClosing ? { animationFillMode: "forwards" } : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;

        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`mx-auto flex min-h-[calc(100dvh-2rem)] ${dialogWidths[size]} items-center justify-center`}
      >
        <section
          className={`w-full rounded-2xl bg-background p-4 shadow-xl motion-reduce:animate-none sm:p-6 ${
            isClosing
              ? "animate-out fade-out-0 zoom-out-95 duration-200 ease-in"
              : "animate-in fade-in-0 zoom-in-95 duration-200 ease-out"
          }`}
          style={isClosing ? { animationFillMode: "forwards" } : undefined}
        >
          <div className="mb-4 flex items-start justify-between gap-4 sm:mb-5">
            <div>
              <h2 id={titleId} className="text-lg font-semibold">
                {title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Cerrar"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          {children}
        </section>
      </div>
    </dialog>
  );
}
