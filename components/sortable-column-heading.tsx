import { ArrowDown, ArrowUp, X } from "lucide-react";

type SortableColumnHeadingProps = {
  title: string;
  selected: boolean;
  direction: "asc" | "desc";
  canReset: boolean;
  onSort: () => void;
  onReset: () => void;
};

// Muestra el orden activo y permite restablecerlo desde el encabezado.
export function SortableColumnHeading({
  title,
  selected,
  direction,
  canReset,
  onSort,
  onReset,
}: SortableColumnHeadingProps) {
  const SortIcon = direction === "asc" ? ArrowUp : ArrowDown;

  return (
    <div className="flex items-center">
      <button
        type="button"
        onClick={onSort}
        className="flex h-11 w-full items-center gap-1.5 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
        aria-label={`Ordenar por ${title}${selected ? `, ${direction === "asc" ? "ascendente" : "descendente"}` : ""}`}
      >
        {title}
        {selected && <SortIcon className="size-3.5" aria-hidden="true" />}
      </button>
      {selected && canReset && (
        <button
          type="button"
          aria-label="Restablecer orden"
          title="Restablecer orden"
          onClick={onReset}
          className="mr-2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
