"use client";

import { ClipboardList, X } from "lucide-react";

import { OrderCatalog } from "@/components/pedidos/order-catalog";
import { OrderDialog } from "@/components/pedidos/order-dialog";
import { OrderSummary } from "@/components/pedidos/order-summary";
import { CatalogPageActions } from "@/components/catalog-page-actions";
import { useOrders } from "@/hooks/use-orders";
import { getOrderTotal } from "@/lib/order-utils";

// Presenta el resumen y las acciones para administrar pedidos desde una sola página.
export default function PedidosPage() {
  const {
    allOrders,
    activeOrders,
    catalogTitleRef,
    showScrollTop,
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
    visibleOrders,
    sortedOrders,
    currentPage,
    pageCount,
    pageSize,
    setPageSize,
    setPage,
    firstItem,
    lastItem,
    notice,
    setNotice,
    dialogProps,
    openCreate,
    openOrder,
  } = useOrders();

  const pendingCount = allOrders.filter(
    (order) => order.estado === "pendiente",
  ).length;
  const deliveredCount = allOrders.filter(
    (order) => order.estado === "entregado",
  ).length;
  const salesTotal = activeOrders.reduce(
    (total, order) => total + getOrderTotal(order),
    0,
  );

  return (
    <main
      className={`flex flex-1 flex-col gap-6 px-4 pt-4 md:px-6 lg:px-8 ${
        showScrollTop ? "pb-32" : "pb-20"
      }`}
    >
      <header>
        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
          <ClipboardList className="size-4" aria-hidden="true" />
          Ventas
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Pedidos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Organiza pedidos, consulta sus detalles y mantén el inventario al día.
        </p>
      </header>

      <OrderSummary
        orderCount={activeOrders.length}
        pendingCount={pendingCount}
        deliveredCount={deliveredCount}
        salesTotal={salesTotal}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <p>{notice}</p>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => setNotice("")}
            className="shrink-0 rounded-md p-1 hover:bg-emerald-100"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <OrderCatalog
        orders={visibleOrders}
        catalogTitleRef={catalogTitleRef}
        search={search}
        setSearch={setSearch}
        selectedStatuses={selectedStatuses}
        setSelectedStatuses={setSelectedStatuses}
        hasFilters={hasFilters}
        clearFilters={clearFilters}
        sortColumn={sortColumn}
        setSortColumn={setSortColumn}
        sortDirection={sortDirection}
        setSortDirection={setSortDirection}
        changeSort={changeSort}
        resetSort={resetSort}
        currentPage={currentPage}
        pageCount={pageCount}
        pageSize={pageSize}
        setPageSize={setPageSize}
        setPage={setPage}
        firstItem={firstItem}
        lastItem={lastItem}
        totalItems={sortedOrders.length}
        onAction={openOrder}
      />

      <CatalogPageActions
        showScrollTop={showScrollTop}
        catalogTitleRef={catalogTitleRef}
        onCreate={openCreate}
        createLabel="Crear pedido"
        mobileCreateLabel="Crear"
        scrollLabel="Volver a los pedidos"
      />

      {dialogProps && <OrderDialog key={dialogProps.dialog} {...dialogProps} />}
    </main>
  );
}
