import type { ReactNode, RefObject } from "react";
import { ArrowDown, ArrowUp, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CatalogHeading({
  title,
  description,
  headingRef,
}: {
  title: string;
  description: string;
  headingRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={headingRef} className="scroll-mt-4">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function CatalogFilterBar({
  value,
  onValueChange,
  searchLabel,
  searchPlaceholder,
  hasFilters,
  onClearFilters,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  hasFilters: boolean;
  onClearFilters: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row">
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={value}
          onChange={(event) => onValueChange(event.currentTarget.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="h-10 rounded-xl border-border bg-background pl-9 pr-10 shadow-sm placeholder:text-muted-foreground focus-visible:border-ring"
        />
        {value && (
          <button
            type="button"
            aria-label="Borrar búsqueda"
            title="Borrar búsqueda"
            onClick={() => onValueChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      {children}
      <div
        aria-hidden={!hasFilters}
        className={`min-w-0 overflow-x-clip overflow-y-visible transition-[max-width,max-height,opacity,transform] duration-300 ease-in-out ${
          hasFilters
            ? "max-h-10 max-w-44 translate-x-0 opacity-100"
            : "pointer-events-none max-h-0 max-w-0 -translate-x-2 opacity-0"
        }`}
      >
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-xl border-destructive/25 bg-background text-destructive/80 shadow-sm hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
          onClick={onClearFilters}
          disabled={!hasFilters}
          tabIndex={hasFilters ? 0 : -1}
        >
          <X aria-hidden="true" />
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
}

export type CatalogSortOption<Value extends string> = {
  value: Value;
  label: string;
};

export function CatalogMobileSort<Value extends string>({
  value,
  options,
  direction,
  defaultColumn,
  defaultDirection,
  onValueChange,
  onDirectionChange,
  onReset,
}: {
  value: Value;
  options: readonly CatalogSortOption<Value>[];
  direction: "asc" | "desc";
  defaultColumn: Value;
  defaultDirection: "asc" | "desc";
  onValueChange: (value: Value) => void;
  onDirectionChange: () => void;
  onReset: () => void;
}) {

  // Permite restablecer el orden solo después de que cambia la columna o la dirección inicial.
  const hasCustomSort =
    value !== defaultColumn || direction !== defaultDirection;

  return (
    <div className="flex items-center gap-2 md:hidden">
      <span className="text-sm text-muted-foreground">Ordenar:</span>
      <Select
        value={value}
        onValueChange={(nextValue) => {
          const option = options.find((item) => item.value === nextValue);
          if (option) onValueChange(option.value);
        }}
      >
        <SelectTrigger className="h-9 flex-1 rounded-lg border-border bg-background shadow-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="start"
          className="w-[var(--radix-select-trigger-width)] min-w-0"
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="border-border bg-background shadow-sm"
        aria-label={`Orden ${direction === "asc" ? "ascendente" : "descendente"}`}
        onClick={onDirectionChange}
      >
        {direction === "asc" ? (
          <ArrowUp aria-hidden="true" />
        ) : (
          <ArrowDown aria-hidden="true" />
        )}
      </Button>
      {hasCustomSort && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="border-border bg-background shadow-sm"
          aria-label="Restablecer orden"
          title="Restablecer orden"
          onClick={onReset}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
