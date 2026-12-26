"use client";

import { Ban, Eye, Package, Pencil, Trash2, Truck } from "lucide-react";
import type { Dispatch, RefObject, SetStateAction } from "react";

import { CatalogPagination } from "@/components/catalog-pagination";
import {
  CatalogFilterBar,
  CatalogHeading,
  CatalogMobileSort,
} from "@/components/catalog-controls";
import {
  CatalogRowActions,
  type CatalogRowAction,
} from "@/components/catalog-row-actions";
import { MultiSelectFilter } from "@/components/multi-select-filter";
import { SortableColumnHeading } from "@/components/sortable-column-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  formatOrderDate,
  getOrderItemCount,
  getOrderLabel,
  getOrderTotal,
  orderStatuses,
  orderStatusColors,
  orderStatusNames,
  customers,
  type Order,
  type OrderStatus,
} from "@/lib/order-utils";
import { copFormatter, numberFormatter } from "@/lib/formatters";
import type { OrderDialogMode, OrderSortColumn } from "@/hooks/use-orders";
import { orderSortColumns } from "@/hooks/use-orders";

// Relaciona cada opción de orden del programa con el texto que aparece en pantalla.
const orderSortLabels: Record<OrderSortColumn, string> = {
  pedido: "Pedido",
  fecha: "Fecha",
  cliente: "Cliente",
  productos: "Productos",
  total: "Total",
  estado: "Estado",
};

type OrderCatalogProps = {
  catalogTitleRef: RefObject<HTMLDivElement | null>;
  orders: Order[];
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  selectedStatuses: OrderStatus[];
  setSelectedStatuses: Dispatch<SetStateAction<OrderStatus[]>>;
  hasFilters: boolean;
  clearFilters: () => void;
  sortColumn: OrderSortColumn;
  setSortColumn: Dispatch<SetStateAction<OrderSortColumn>>;
  sortDirection: "asc" | "desc";
  setSortDirection: Dispatch<SetStateAction<"asc" | "desc">>;
  changeSort: (column: OrderSortColumn) => void;
  resetSort: () => void;
  currentPage: number;
  pageCount: number;
  pageSize: number;
  setPageSize: Dispatch<SetStateAction<number>>;
  setPage: Dispatch<SetStateAction<number>>;
  firstItem: number;
  lastItem: number;
  totalItems: number;
  onAction: (order: Order, action: Exclude<OrderDialogMode, "create">) => void;
};

// Presenta pedidos con búsqueda, filtros, orden, acciones y paginación.
export function OrderCatalog({
  catalogTitleRef,
  orders,
  search,
  setSearch,
  selectedStatuses,
  setSelectedStatuses,
  hasFilters,
  clearFilters,
  sortColumn,
  setSortColumn,
  sortDirection,
  setSortDirection,
  changeSort,
  resetSort,
  currentPage,
  pageCount,
  pageSize,
  setPageSize,
  setPage,
  firstItem,
  lastItem,
  totalItems,
  onAction,
}: OrderCatalogProps) {
  // Muestra la opción de restablecer solo cuando el orden deja de ser el predeterminado.
  function sortHeading(column: OrderSortColumn, title: string) {
    return (
      <SortableColumnHeading
        title={title}
        selected={sortColumn === column}
        direction={sortDirection}
        canReset={sortColumn !== "fecha" || sortDirection !== "desc"}
        onSort={() => changeSort(column)}
        onReset={resetSort}
      />
    );
  }

  return (
    <Card className="gap-0 overflow-visible rounded-2xl py-0 shadow-sm">
      <div className="flex flex-col gap-4 border-b px-4 py-4 md:px-5">
        <CatalogHeading
          title="Listado de pedidos"
          description="Busca y organiza los pedidos de tu ferretería."
          headingRef={catalogTitleRef}
        />
        {/* Reinicia la página al cambiar los resultados para no mostrar una página vacía. */}
        <CatalogFilterBar
          value={search}
          onValueChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchLabel="Buscar pedidos"
          searchPlaceholder="Buscar por número, cliente o teléfono..."
          hasFilters={hasFilters}
          onClearFilters={clearFilters}
        >
          {/* Convierte los nombres elegidos en los estados que usa el filtro. */}
          <MultiSelectFilter
            label="Estados"
            options={orderStatuses.map((status) => orderStatusNames[status])}
            selected={selectedStatuses.map(
              (status) => orderStatusNames[status],
            )}
            align="end"
            onChange={(values) => {
              setSelectedStatuses(
                orderStatuses.filter((status) =>
                  values.includes(orderStatusNames[status]),
                ),
              );
              setPage(1);
            }}
          />
        </CatalogFilterBar>
        <CatalogMobileSort
          value={sortColumn}
          options={orderSortColumns.map((column) => ({
            value: column,
            label: orderSortLabels[column],
          }))}
          direction={sortDirection}
          defaultColumn="fecha"
          defaultDirection="desc"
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
        {/* Presenta la tabla en escritorio y tarjetas en móvil para adaptar la lectura. */}
        <div className="hidden md:block">
          <table className="w-full table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[19%]" />
              <col className="w-[16%]" />
              <col className="w-[11%]" />
              <col className="w-[12%]" />
              <col className="w-[18%]" />
              <col className="w-[112px]" />
            </colgroup>
            <thead className="sticky top-16 z-20 bg-background shadow-[0_1px_3px_rgba(0,0,0,0.12)]">
              <tr>
                <SortableHeader title="Pedido">
                  {sortHeading("pedido", "Pedido")}
                </SortableHeader>
                <SortableHeader title="Cliente">
                  {sortHeading("cliente", "Cliente")}
                </SortableHeader>
                <SortableHeader title="Fecha">
                  {sortHeading("fecha", "Fecha")}
                </SortableHeader>
                <SortableHeader title="Productos">
                  {sortHeading("productos", "Productos")}
                </SortableHeader>
                <SortableHeader title="Total">
                  {sortHeading("total", "Total")}
                </SortableHeader>
                <SortableHeader title="Estado">
                  {sortHeading("estado", "Estado")}
                </SortableHeader>
                <th
                  scope="col"
                  className="bg-background px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-muted-foreground"
                >
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors duration-150 odd:bg-background even:bg-muted/40 hover:!bg-muted/80"
                >
                  <td className="px-5 py-3.5">
                    <div className="font-medium">{getOrderLabel(order.id)}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {order.metodoEntrega === "domicilio"
                        ? "A domicilio"
                        : "Recoger en tienda"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <OrderCustomer order={order} />
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground">
                    {formatOrderDate(order.fecha)}
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">
                    {numberFormatter.format(getOrderItemCount(order))} unid.
                  </td>
                  <td className="px-4 py-3.5 font-medium tabular-nums">
                    {copFormatter.format(getOrderTotal(order))}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <OrderStatusBadge status={order.estado} />
                  </td>
                  <td className="px-5 py-3.5">
                    <OrderActions order={order} onAction={onAction} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 p-3 md:hidden">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="rounded-xl shadow-none ring-1 ring-border"
            >
              <CardContent className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-medium leading-snug">
                      {getOrderLabel(order.id)}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatOrderDate(order.fecha)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.estado} />
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="col-span-2 min-w-0">
                    <p className="text-xs text-muted-foreground">Cliente</p>
                    <OrderCustomer order={order} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Productos</p>
                    <p className="mt-0.5">
                      {numberFormatter.format(getOrderItemCount(order))} unid.
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="mt-0.5 font-medium">
                      {copFormatter.format(getOrderTotal(order))}
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Truck className="size-3.5" aria-hidden="true" />
                    {order.metodoEntrega === "domicilio"
                      ? "A domicilio"
                      : "Recoger en tienda"}
                  </div>
                </div>
                <OrderActions mobile order={order} onAction={onAction} />
              </CardContent>
            </Card>
          ))}
        </div>

        {orders.length === 0 && (
          <div className="px-5 py-12 text-center">
            <Package
              className="mx-auto mb-3 size-8 text-muted-foreground/50"
              aria-hidden="true"
            />
            <p className="font-medium">No encontramos pedidos</p>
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
          resultCount={totalItems}
          resultLabel="pedidos"
          setPage={setPage}
          setPageSize={setPageSize}
        />
      </CardContent>
    </Card>
  );
}

function SortableHeader({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <th
      scope="col"
      aria-label={title}
      className="bg-background p-0 transition-colors hover:bg-muted"
    >
      {children}
    </th>
  );
}

function OrderCustomer({ order }: { order: Order }) {
  // Busca los datos del cliente relacionado por su identificador.
  const customer = customers.find((item) => item.id === order.cliente);

  return (
    <>
      <div className="truncate font-medium">
        {customer?.nombre ?? "Cliente no disponible"}
      </div>
      <div className="mt-0.5 text-xs text-muted-foreground">
        {customer?.telefono.toLocaleString("es-CO") ?? `ID ${order.cliente}`}
      </div>
    </>
  );
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  // Reutiliza el nombre y el color centralizados para mantener iguales las etiquetas.
  return (
    <Badge
      variant="outline"
      className={
        `min-w-max whitespace-nowrap ${orderStatusColors[status] ?? "border-border bg-muted text-muted-foreground"}`
      }
    >
      <span
        className="mr-1.5 size-1.5 shrink-0 rounded-full bg-current"
        aria-hidden="true"
      />
      <span className="whitespace-nowrap">
        {orderStatusNames[status] ?? status}
      </span>
    </Badge>
  );
}

function OrderActions({
  order,
  onAction,
  mobile = false,
}: {
  order: Order;
  onAction: OrderCatalogProps["onAction"];
  mobile?: boolean;
}) {
  const orderLabel = getOrderLabel(order.id);
  const actions: CatalogRowAction[] = [
    {
      key: "view",
      label: "Ver",
      accessibleName: `Ver ${orderLabel}`,
      tooltip: "Ver pedido",
      icon: Eye,
      onClick: () => onAction(order, "view"),
    },
    {
      key: "edit",
      label: "Editar",
      accessibleName: `Editar ${orderLabel}`,
      tooltip: "Editar pedido",
      icon: Pencil,
      onClick: () => onAction(order, "edit"),
    },
    // Oculta cancelar cuando el pedido ya está entregado o cancelado.
    ...(order.estado !== "entregado" && order.estado !== "cancelado"
      ? [
          {
            key: "cancel",
            label: "Cancelar",
            accessibleName: `Cancelar ${orderLabel}`,
            tooltip: "Cancelar pedido",
            icon: Ban,
            onClick: () => onAction(order, "cancel"),
          },
        ]
      : []),
    {
      key: "delete",
      label: "Eliminar",
      accessibleName: `Eliminar ${orderLabel}`,
      tooltip: "Eliminar pedido",
      icon: Trash2,
      onClick: () => onAction(order, "delete"),
      destructive: true,
    },
  ];

  return (
    <CatalogRowActions
      actions={actions}
      mobile={mobile}
      mobileColumns={2}
      groupLabel={`Acciones de ${orderLabel}`}
    />
  );
}
