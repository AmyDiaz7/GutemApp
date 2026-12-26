// Marca este archivo como interactivo porque usa estados, eventos y APIs del navegador.
"use client";

// Usa tipos de React para describir las referencias y los actualizadores del catálogo.
import type { Dispatch, RefObject, SetStateAction } from "react";

// Reúne iconos que ayudan a reconocer búsqueda, acciones, estados y navegación.
import { Eye, Package, Pencil, Trash2 } from "lucide-react";

// Reutiliza los controles visuales comunes de la aplicación para el catálogo.
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { CatalogPagination } from "@/components/catalog-pagination";
import {
  CatalogFilterBar,
  CatalogHeading,
  CatalogMobileSort,
} from "@/components/catalog-controls";
import { CatalogRowActions } from "@/components/catalog-row-actions";
import { MultiSelectFilter } from "@/components/multi-select-filter";
import { SortableColumnHeading } from "@/components/sortable-column-heading";

// Comparte los tipos de producto, orden y diálogo con el inventario.
import {
  type DialogMode,
  type Product,
  type SortColumn,
} from "@/lib/product-utils";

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
  return (
    <CatalogRowActions
      mobile={mobile}
      actions={[
        {
          key: "view",
          label: "Ver",
          accessibleName: `Ver ${product.nombre}`,
          tooltip: "Ver producto",
          icon: Eye,
          onClick: onView,
        },
        {
          key: "edit",
          label: "Editar",
          accessibleName: `Editar ${product.nombre}`,
          tooltip: "Editar producto",
          icon: Pencil,
          onClick: onEdit,
        },
        {
          key: "delete",
          label: "Eliminar",
          accessibleName: `Eliminar ${product.nombre}`,
          tooltip: "Eliminar producto",
          icon: Trash2,
          onClick: onDelete,
          destructive: true,
        },
      ]}
    />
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
  openDialog: (dialog: Exclude<DialogMode, null>) => void;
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
  openDialog,
  openEdit,
}: ProductCatalogProps) {
  return (
    <Card className="gap-0 overflow-visible rounded-2xl py-0 shadow-sm">
      <div className="flex flex-col gap-4 border-b px-4 py-4 md:px-5">
        <CatalogHeading
          title="Catálogo de productos"
          description="Busca y organiza los productos de tu inventario."
          headingRef={catalogTitleRef}
        />
        <CatalogFilterBar
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchLabel="Buscar productos"
          searchPlaceholder="Buscar por nombre, SKU o categoría..."
          hasFilters={hasFilters}
          onClearFilters={clearFilters}
        >
          <MultiSelectFilter
            label="Categorías"
            options={categories}
            selected={selectedCategories}
            onChange={(values) => {
              setSelectedCategories(values);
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
        </CatalogFilterBar>
        <CatalogMobileSort
          value={sortColumn}
          options={[
            { value: "nombre", label: "Nombre" },
            { value: "categoria", label: "Categoría" },
            { value: "precio", label: "Precio" },
            { value: "stock", label: "Stock" },
            { value: "estado", label: "Estado" },
          ]}
          direction={sortDirection}
          defaultColumn="nombre"
          defaultDirection="asc"
          onValueChange={(column) => {
            setSortColumn(column);
            setPage(1);
          }}
          onDirectionChange={() =>
            setSortDirection(sortDirection === "asc" ? "desc" : "asc")
          }
          onReset={resetSort}
        />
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
                <th
                  scope="col"
                  className="bg-background p-0 transition-colors hover:bg-muted"
                >
                  <SortableColumnHeading
                    title="Producto"
                    selected={sortColumn === "nombre"}
                    direction={sortDirection}
                    canReset={
                      sortColumn !== "nombre" || sortDirection !== "asc"
                    }
                    onSort={() => changeSort("nombre")}
                    onReset={resetSort}
                  />
                </th>
                <th
                  scope="col"
                  className="bg-background p-0 transition-colors hover:bg-muted"
                >
                  <SortableColumnHeading
                    title="Categoría"
                    selected={sortColumn === "categoria"}
                    direction={sortDirection}
                    canReset={
                      sortColumn !== "nombre" || sortDirection !== "asc"
                    }
                    onSort={() => changeSort("categoria")}
                    onReset={resetSort}
                  />
                </th>
                <th
                  scope="col"
                  className="bg-background p-0 transition-colors hover:bg-muted"
                >
                  <SortableColumnHeading
                    title="Precio"
                    selected={sortColumn === "precio"}
                    direction={sortDirection}
                    canReset={
                      sortColumn !== "nombre" || sortDirection !== "asc"
                    }
                    onSort={() => changeSort("precio")}
                    onReset={resetSort}
                  />
                </th>
                <th
                  scope="col"
                  className="bg-background p-0 transition-colors hover:bg-muted"
                >
                  <SortableColumnHeading
                    title="Stock"
                    selected={sortColumn === "stock"}
                    direction={sortDirection}
                    canReset={
                      sortColumn !== "nombre" || sortDirection !== "asc"
                    }
                    onSort={() => changeSort("stock")}
                    onReset={resetSort}
                  />
                </th>
                <th
                  scope="col"
                  className="bg-background p-0 transition-colors hover:bg-muted"
                >
                  <SortableColumnHeading
                    title="Estado"
                    selected={sortColumn === "estado"}
                    direction={sortDirection}
                    canReset={
                      sortColumn !== "nombre" || sortDirection !== "asc"
                    }
                    onSort={() => changeSort("estado")}
                    onReset={resetSort}
                  />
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
                        isLowStock(product) ? "font-medium text-orange-700" : ""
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
                        openDialog("view");
                      }}
                      onEdit={() => openEdit(product)}
                      onDelete={() => {
                        setSelectedProduct(product);
                        openDialog("delete");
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
                    openDialog("view");
                  }}
                  onEdit={() => openEdit(product)}
                  onDelete={() => {
                    setSelectedProduct(product);
                    openDialog("delete");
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

        <CatalogPagination
          currentPage={currentPage}
          firstItem={firstItem}
          lastItem={lastItem}
          pageCount={pageCount}
          pageSize={pageSize}
          resultCount={sortedProducts.length}
          setPage={setPage}
          setPageSize={setPageSize}
        />
      </CardContent>
    </Card>
  );
}
