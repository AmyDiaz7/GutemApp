"use client";

import { useEffect, useId, useRef } from "react";
import { ChevronDown } from "lucide-react";

type MultiSelectFilterProps = {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  align?: "start" | "end";
};

// Permite elegir varias opciones con el mismo menú en productos y pedidos.
export function MultiSelectFilter({
  label,
  options,
  selected,
  onChange,
  align = "start",
}: MultiSelectFilterProps) {
  const filterId = useId();
  const filterRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {

    // Cierra el menú al hacer clic fuera y retira el evento cuando el filtro desaparece.
    function closeFilter(event: globalThis.MouseEvent) {
      if (
        filterRef.current &&
        event.target instanceof Node &&
        !filterRef.current.contains(event.target)
      ) {
        filterRef.current.open = false;
      }
    }

    document.addEventListener("mousedown", closeFilter);
    return () => document.removeEventListener("mousedown", closeFilter);
  }, []);

  // Agrega o quita solo la opción elegida y conserva las demás selecciones.
  function toggleOption(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((value) => value !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <details ref={filterRef} className="group relative">
      <summary className="flex h-10 min-w-40 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 text-sm shadow-sm transition-colors hover:border-foreground/30 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span>
          {label}
          {selected.length > 0 && (
            <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-medium text-foreground">
              {selected.length}
            </span>
          )}
        </span>
        <ChevronDown
          className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div
        className={`absolute ${align === "end" ? "left-0 lg:left-auto lg:right-0" : "left-0"} top-full z-30 mt-2 max-h-64 w-full min-w-48 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg`}
      >
        {options.map((option) => (
          <label
            key={option}
            htmlFor={`${filterId}-${option}`}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-muted"
          >
            <input
              id={`${filterId}-${option}`}
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggleOption(option)}
              className="size-4 cursor-pointer accent-primary"
            />
            <span className="flex-1 whitespace-nowrap">{option}</span>
          </label>
        ))}
      </div>
    </details>
  );
}
