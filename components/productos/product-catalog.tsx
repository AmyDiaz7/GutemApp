// Marca este archivo como interactivo porque usa estados, eventos y APIs del navegador.
"use client";

// Usa hooks para controlar filtros y tipos de React para describir referencias y actualizadores.
import { useEffect, useId, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";

// Reúne iconos que ayudan a reconocer búsqueda, acciones, estados y navegación.
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";

// Reutiliza los controles visuales comunes de la aplicación para el catálogo.
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// Arma la navegación de páginas con botones y puntos suspensivos.
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "@/components/ui/pagination";

// Ofrece listas de selección para ordenar y elegir cuántos productos mostrar.
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Añade texto de ayuda a los botones que solo muestran un icono.
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Comparte el tipo de producto y orden, y elige qué números mostrar en la paginación.
import { getPageNumbers, type DialogMode, type Product, type SortColumn } from "@/lib/product-utils";

// Crea un filtro reutilizable que permite marcar varias opciones al mismo tiempo.
function MultiSelectFilter({
  label,
  options,
  selected,
  onChange,
  align = "start",
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  align?: "start" | "end";
}) {
  // Genera IDs únicos para que cada etiqueta quede conectada con su casilla.
  const filterId = useId();
  // Guarda el elemento desplegable para comprobar si el clic ocurrió fuera de él.
  const filterRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {

    // Registra una sola vez el clic fuera para cerrar el menú y retira el listener al desmontarlo.
    function closeFilter(event: MouseEvent) {
      // Comprueba que el clic venga de la página antes de revisar si ocurrió fuera del menú.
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

  // Quita la opción si ya estaba elegida o la agrega sin borrar las demás.
  function toggleOption(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((value) => value !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <details ref={filterRef} className="group relative">
      {/* Usa details y summary para abrir o cerrar la lista con su encabezado. */}
      <summary className="flex h-10 min-w-40 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 text-sm shadow-sm transition-colors hover:border-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span>
          {label}
          {selected.length > 0 && (
            <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-medium text-foreground">
              {/* Cuenta las opciones activas sin tener que abrir el filtro. */}
              {selected.length}
            </span>
          )}
        </span>
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {/* Alinea el menú según align; Estados queda a la derecha en pantallas grandes. */}
      <div
        className={`absolute ${align === "end" ? "left-0 lg:left-auto lg:right-0" : "left-0"} top-full z-30 mt-2 max-h-64 w-full max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg`}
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
            <span className="flex-1">{option}</span>
          </label>
        ))}
      </div>
    </details>
  );
}

// Muestra las mismas acciones con texto en móvil y con iconos en pantallas más anchas.
function ProductActions({
  product,
  onView,
  onEdit,
  onDelete,
  mobile = false,
}: {
  product: Product;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  mobile?: boolean;
}) {
  // Conserva los nombres de las acciones en móvil y ahorra espacio con iconos en escritorio.
  if (mobile) {
    return (
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 hover:!bg-foreground hover:!text-background"
          onClick={onView}
        >
          <Eye aria-hidden="true" />
          Ver
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 hover:!bg-foreground hover:!text-background"
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" />
          Editar
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" />
          Eliminar
        </Button>
      </div>
    );
  }

  return (
    <div className="flex justify-end gap-1">
      <Tooltip>
        {/* Usa el propio botón como disparador sin agregar un elemento alrededor. */}
        <TooltipTrigger asChild>
          {/* Da un nombre accesible al botón aunque su texto no esté visible. */}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Ver ${product.nombre}`}
            className="hover:!bg-foreground hover:!text-background hover:!shadow-md"
            onClick={onView}
          >
            <Eye aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>Ver producto</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Editar ${product.nombre}`}
            className="hover:!bg-foreground hover:!text-background hover:!shadow-md"
            onClick={onEdit}
          >
            <Pencil aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>Editar producto</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Eliminar ${product.nombre}`}
            className="text-destructive hover:!bg-destructive/15 hover:!text-destructive hover:!shadow-md"
            onClick={onDelete}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>Eliminar producto</TooltipContent>
      </Tooltip>
    </div>
  );
}

// Define los datos, formatos y acciones que el inventario entrega al catálogo.
export type ProductCatalogProps = {
  catalogTitleRef: RefObject<HTMLDivElement | null>;
  categories: string[];
  selectedCategories: string[];
  setSelectedCategories: Dispatch<SetStateAction<string[]>>;
  statuses: string[];
  selectedStatuses: string[];
  setSelectedStatuses: Dispatch<SetStateAction<string[]>>;
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  hasFilters: boolean;
  clearFilters: () => void;
  sortColumn: SortColumn;
  setSortColumn: Dispatch<SetStateAction<SortColumn>>;
  sortDirection: "asc" | "desc";
  setSortDirection: Dispatch<SetStateAction<"asc" | "desc">>;
  changeSort: (column: SortColumn) => void;
  resetSort: () => void;
  visibleProducts: Product[];
  sortedProducts: Product[];
  currentPage: number;
  pageCount: number;
  pageSize: number;
  setPageSize: Dispatch<SetStateAction<number>>;
  setPage: Dispatch<SetStateAction<number>>;
  firstItem: number;
  lastItem: number;
  isLowStock: (product: Product) => boolean;
  currency: Intl.NumberFormat;
  number: Intl.NumberFormat;
  statusNames: Record<string, string>;
  statusColors: Record<string, string>;
  setSelectedProduct: Dispatch<SetStateAction<Product | null>>;
  setDialog: Dispatch<SetStateAction<DialogMode>>;
  openEdit: (product: Product) => void;
};

// Presenta el inventario ya filtrado y ordenado, y envía al hook las acciones del usuario.
export function ProductCatalog({
  catalogTitleRef,
  categories,
  selectedCategories,
  setSelectedCategories,
  statuses,
  selectedStatuses,
  setSelectedStatuses,
  search,
  setSearch,
  hasFilters,
  clearFilters,
  sortColumn,
  setSortColumn,
  sortDirection,
  setSortDirection,
  changeSort,
  resetSort,
  visibleProducts,
  sortedProducts,
  currentPage,
  pageCount,
  pageSize,
  setPageSize,
  setPage,
  firstItem,
  lastItem,
  isLowStock,
  currency,
  number,
  statusNames,
  statusColors,
  setSelectedProduct,
  setDialog,
  openEdit,
}: ProductCatalogProps) {
  // Construye el encabezado; el hook invierte el orden al repetir columna o empieza ascendente al cambiarla.
  function sortHeading(column: SortColumn, title: string) {
    const isSelected = sortColumn === column;
    // Cambia el icono para indicar si la columna activa se ordena de forma ascendente o descendente.
    const SortIcon = sortDirection === "asc" ? ArrowUp : ArrowDown;

    return (
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => changeSort(column)}
          className="flex h-11 w-full items-center gap-1.5 px-4 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
          aria-label={`Ordenar por ${title}${isSelected ? `, ${sortDirection === "asc" ? "ascendente" : "descendente"}` : ""}`}
        >
          {title}
          {isSelected && <SortIcon className="size-3.5" aria-hidden="true" />}
        </button>

        {/* Ofrece restablecer solo cuando el orden no es el inicial: nombre ascendente. */}
        {isSelected && (sortColumn !== "nombre" || sortDirection !== "asc") && (
          <button
            type="button"
            aria-label="Restablecer orden"
            title="Restablecer orden"
            onClick={resetSort}
            className="mr-2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
      <Card className="gap-0 overflow-visible rounded-2xl py-0 shadow-sm">
        <div className="flex flex-col gap-4 border-b px-4 py-4 md:px-5">
          {/* Permite que el botón de regreso ubique el inicio del catálogo al desplazarse. */}
          <div ref={catalogTitleRef} className="scroll-mt-4">
            <h2 className="font-semibold">Catálogo de productos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Busca y organiza los productos de tu inventario.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              {/* El hook busca este texto en el SKU, el nombre o la categoría, sin distinguir mayúsculas. */}
              <Input
                value={search}
                onChange={(event) => {

                  // Guarda la búsqueda y vuelve a la primera página porque cambia la lista.
                  setSearch(event.currentTarget.value);
                  setPage(1);
                }}
                placeholder="Buscar por nombre, SKU o categoría..."
                aria-label="Buscar productos"
                className="h-10 rounded-xl border-border bg-background pl-9 pr-10 shadow-sm placeholder:text-muted-foreground focus-visible:border-ring"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Borrar búsqueda"
                  title="Borrar búsqueda"
                  onClick={() => {
                    // Quita el texto y vuelve al inicio para mostrar los resultados desde la primera página.
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <MultiSelectFilter
              label="Categorías"
              options={categories}
              selected={selectedCategories}
              onChange={(values) => {
                setSelectedCategories(values);

                // Evita quedar en una página que ya no existe tras aplicar el filtro.
                setPage(1);
              }}
            />
            <MultiSelectFilter
              label="Estados"
              options={statuses.map((status) => statusNames[status] ?? status)}
              selected={selectedStatuses.map(
                (status) => statusNames[status] ?? status,
              )}
              align="end"
              onChange={(values) => {

                // Convierte los nombres visibles, como "Disponible", a las claves internas del inventario.
                setSelectedStatuses(
                  values.map(
                    (value) =>
                      Object.keys(statusNames).find(
                        (key) => statusNames[key] === value,
                      ) ?? value,
                  ),
                );
                setPage(1);
              }}
            />
            {/* Mantiene el botón fuera del foco y oculto cuando no hay filtros que quitar. */}
            <div
              aria-hidden={!hasFilters}
              className={`overflow-hidden transition-[max-width,max-height,opacity,transform] duration-300 ease-in-out ${
                hasFilters
                  ? "max-h-10 max-w-44 translate-x-0 opacity-100"
                  : "pointer-events-none max-h-0 max-w-0 -translate-x-2 opacity-0"
              }`}
            >
              {/* Este botón limpia categorías y estados; la búsqueda se borra por separado. */}
              <Button
                variant="outline"
                className="h-10 rounded-xl border-destructive/25 bg-background text-destructive/80 shadow-sm hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
                onClick={clearFilters}
                disabled={!hasFilters}
                tabIndex={hasFilters ? 0 : -1}
              >
                <X aria-hidden="true" />
                Limpiar filtros
              </Button>
            </div>
          </div>
          {/* Separa el orden por columna del cambio ascendente o descendente en pantallas pequeñas. */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="text-sm text-muted-foreground">Ordenar:</span>
            <Select
              value={sortColumn}
              onValueChange={(value) => {
                if (value) {
                  // Reinicia la página porque cambiar el criterio puede cambiar el producto que aparece primero.
                  // Conserva la dirección; SortColumn describe las columnas que ofrece esta lista.
                  setSortColumn(value as SortColumn);
                  setPage(1);
                }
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
                <SelectItem value="nombre">Nombre</SelectItem>
                <SelectItem value="categoria">Categoría</SelectItem>
                <SelectItem value="precio">Precio</SelectItem>
                <SelectItem value="stock">Stock</SelectItem>
                <SelectItem value="estado">Estado</SelectItem>
              </SelectContent>
            </Select>

            {/* Invierte la dirección sin cambiar la columna por la que se ordena. */}
            <Button
              variant="outline"
              size="icon"
              className="border-border bg-background shadow-sm"
              aria-label={`Orden ${sortDirection === "asc" ? "ascendente" : "descendente"}`}
              onClick={() =>
                setSortDirection(sortDirection === "asc" ? "desc" : "asc")
              }
            >
              {sortDirection === "asc" ? <ArrowUp /> : <ArrowDown />}
            </Button>
            {(sortColumn !== "nombre" || sortDirection !== "asc") && (
              <Button
                variant="outline"
                size="icon"
                className="border-border bg-background shadow-sm"
                aria-label="Restablecer orden"
                title="Restablecer orden"
                onClick={resetSort}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        <CardContent className="p-0">
          {/* Usa una tabla en pantallas medianas y grandes para comparar varios productos por columna. */}
          <div className="hidden md:block">
            <table className="w-full table-fixed text-left text-sm">
              <colgroup>
                <col className="w-[25%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[15%]" />
                <col className="w-[13%]" />
                <col className="w-[112px]" />
              </colgroup>
              <thead className="sticky top-16 z-20 bg-background shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
                <tr>
                  <th scope="col" className="bg-background p-0 transition-colors hover:bg-muted">
                    {sortHeading("nombre", "Producto")}
                  </th>
                  <th scope="col" className="bg-background p-0 transition-colors hover:bg-muted">
                    {sortHeading("categoria", "Categoría")}
                  </th>
                  <th scope="col" className="bg-background p-0 transition-colors hover:bg-muted">
                    {sortHeading("precio", "Precio")}
                  </th>
                  <th scope="col" className="bg-background p-0 transition-colors hover:bg-muted">
                    {sortHeading("stock", "Stock")}
                  </th>
                  <th scope="col" className="bg-background p-0 transition-colors hover:bg-muted">
                    {sortHeading("estado", "Estado")}
                  </th>
                  <th
                    scope="col"
                    className="bg-background px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-muted-foreground"
                  >
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleProducts.map((product) => (
                  <tr
                    key={product.sku}
                    className="transition-colors duration-150 odd:bg-background even:bg-muted/40 hover:!bg-muted/80"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-medium">{product.nombre}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {product.sku}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">
                      {product.categoria}
                    </td>
                    <td className="px-4 py-3.5 font-medium tabular-nums">
                      {/* Formatea el precio en pesos colombianos con el formato regional recibido del hook. */}
                      {currency.format(product.precio)}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums">
                      {/* Resalta stock mayor que cero y hasta 4000; isLowStock excluye el cero. */}
                      <span
                        className={
                          isLowStock(product)
                            ? "font-medium text-orange-700"
                            : ""
                        }
                      >
                        {number.format(product.stock)}
                      </span>
                      <span className="ml-1 text-xs text-muted-foreground">
                        unid.
                      </span>
                      {isLowStock(product) && (
                        <span className="ml-2 text-xs font-medium text-orange-700">
                          · Stock bajo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {/* Muestra la etiqueta legible y el color del estado; usa un estilo neutro si falta una regla. */}
                      <Badge
                        variant="outline"
                        className={
                          statusColors[product.estado] ??
                          "border-border bg-muted text-muted-foreground"
                        }
                      >
                        <span
                          className="mr-1.5 size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {statusNames[product.estado] ?? product.estado}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {/* Guarda el producto antes de abrir el diálogo para que la acción sepa cuál usar. */}
                      <ProductActions
                        product={product}
                        onView={() => {
                          setSelectedProduct(product);
                          setDialog("view");
                        }}
                        onEdit={() => openEdit(product)}
                        onDelete={() => {
                          setSelectedProduct(product);
                          setDialog("delete");
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Repite la información como tarjetas en móvil para evitar una tabla demasiado estrecha. */}
          <div className="space-y-3 p-3 md:hidden">
            {visibleProducts.map((product) => (
              <Card
                key={product.sku}
                className="rounded-xl shadow-none ring-1 ring-border"
              >
                <CardContent className="space-y-4 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-medium leading-snug">
                        {product.nombre}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {product.sku}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        statusColors[product.estado] ??
                        "border-border bg-muted text-muted-foreground"
                      }
                    >
                      {statusNames[product.estado] ?? product.estado}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Categoría</p>
                      <p className="mt-0.5">{product.categoria}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Precio</p>
                      <p className="mt-0.5 font-medium">
                        {currency.format(product.precio)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Stock</p>
                      <p
                        className={
                          isLowStock(product)
                            ? "mt-0.5 font-medium text-orange-700"
                            : "mt-0.5"
                        }
                      >
                        {number.format(product.stock)} unidades
                        {isLowStock(product) && (
                          <span className="ml-1 text-xs">- stock bajo</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <ProductActions
                    mobile
                    product={product}
                    onView={() => {
                      setSelectedProduct(product);
                      setDialog("view");
                    }}
                    onEdit={() => openEdit(product)}
                    onDelete={() => {
                      setSelectedProduct(product);
                      setDialog("delete");
                    }}
                  />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Aparece cuando la búsqueda o los filtros dejan la página actual sin productos. */}
          {visibleProducts.length === 0 && (
            <div className="px-5 py-12 text-center">
              <Package
                className="mx-auto mb-3 size-8 text-muted-foreground/50"
                aria-hidden="true"
              />
              <p className="font-medium">No encontramos productos</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Prueba cambiando la búsqueda o los filtros.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-5">
            {/* Cuenta los resultados filtrados y ordenados, no todos los productos del inventario. */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span>
                Mostrando{" "}
                <strong className="font-medium text-foreground">
                  {firstItem}–{lastItem}
                </strong>{" "}
                de{" "}
                <strong className="font-medium text-foreground">
                  {sortedProducts.length}
                </strong>
              </span>
              <label className="flex items-center gap-2">
                Filas:
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => {
                    if (value) {
                      // Aplica el nuevo tamaño y vuelve al inicio para evitar una página fuera de rango.
                      setPageSize(Number(value));
                      setPage(1);
                    }
                  }}
                >
                  <SelectTrigger className="h-8 w-[76px] rounded-lg border-border bg-background shadow-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    align="start"
                    className="w-[var(--radix-select-trigger-width)] min-w-0"
                  >
                    {[8, 12, 20, 50].map((size) => (
                      <SelectItem key={size} value={String(size)}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>
            <div className="flex justify-end">

              {/* Anuncia la página actual; el hook conserva al menos una página cuando no hay resultados. */}
              <span className="sr-only" aria-live="polite">
                Página {currentPage} de {pageCount}
              </span>
              <Pagination
                aria-label="Paginación del catálogo"
                className="mx-0 w-full justify-end"
              >
                <PaginationContent>
                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="border-border bg-background text-foreground transition-colors hover:bg-muted disabled:bg-muted/40 disabled:text-muted-foreground disabled:opacity-70"
                      aria-label="Página anterior"
                      disabled={currentPage <= 1}
                      onClick={() => setPage(currentPage - 1)}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </Button>
                  </PaginationItem>

                  {/* Muestra todas hasta 5 páginas; con más, conserva extremos, marca la activa y resume el resto. */}
                  {getPageNumbers(currentPage, pageCount).map(
                    (pageNumber, index) =>
                      pageNumber === "ellipsis" ? (
                        <PaginationItem key={`ellipsis-${index}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      ) : (
                        <PaginationItem key={pageNumber}>
                          <Button
                            variant={
                              currentPage === pageNumber
                                ? "secondary"
                                : "outline"
                            }
                            size="icon-sm"
                            aria-label={`Ir a la página ${pageNumber}`}
                            aria-current={
                              currentPage === pageNumber ? "page" : undefined
                            }
                            onClick={() => setPage(pageNumber)}
                          >
                            {pageNumber}
                          </Button>
                        </PaginationItem>
                      ),
                  )}
                  <PaginationItem>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="border-border bg-background text-foreground transition-colors hover:bg-muted disabled:bg-muted/40 disabled:text-muted-foreground disabled:opacity-70"
                      aria-label="Página siguiente"
                      disabled={currentPage >= pageCount}
                      onClick={() => setPage(currentPage + 1)}
                    >
                      <ChevronRight aria-hidden="true" />
                    </Button>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </div>
        </CardContent>
      </Card>


  );
}
