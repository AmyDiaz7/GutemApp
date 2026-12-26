"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import type { OrderDialogProps } from "@/components/pedidos/order-dialog";
import { useAppData } from "@/components/app-data-provider";
import { useCatalogPagination } from "@/hooks/use-catalog-pagination";
import { useCatalogScrollTop } from "@/hooks/use-catalog-scroll-top";
import { useDialogTransition } from "@/hooks/use-dialog-transition";
import {
  customers,
  getOrderLabel,
  getOrderTotal,
  orderStatusNames,
  shouldRestoreOrderStock,
  type DeliveryMethod,
  type Order,
  type OrderItem,
  type OrderStatus,
} from "@/lib/order-utils";
import type { Product } from "@/lib/product-utils";

export type OrderDialogMode = "view" | "create" | "edit" | "delete" | "cancel";
export type OrderForm = {
  fecha: string;
  estado: OrderStatus;
  cliente: string;
  metodoEntrega: DeliveryMethod;
  detalles: OrderItem[];
};
export type OrderSortColumn =
  | "pedido"
  | "fecha"
  | "cliente"
  | "productos"
  | "total"
  | "estado";

export const orderSortColumns: OrderSortColumn[] = [
  "pedido",
  "fecha",
  "cliente",
  "productos",
  "total",
  "estado",
];

function getLocalDateTime(value: Date) {

  // Ajusta la fecha antes de formatearla para que el campo conserve la hora local.
  const localDate = new Date(
    value.getTime() - value.getTimezoneOffset() * 60000,
  );
  return localDate.toISOString().slice(0, 16);
}

function getOrderCounts(items: OrderItem[]) {
  // Suma las unidades por SKU para calcular cuánto stock cambia cada producto.
  return items.reduce<Record<string, number>>((counts, item) => {
    counts[item.producto] = (counts[item.producto] ?? 0) + item.cantidad;
    return counts;
  }, {});
}

function makeOrderItem(sku: string, price: number): OrderItem {
  return {
    id: crypto.randomUUID(),
    producto: sku,
    cantidad: 1,
    precioUnitario: price,
  };
}

function makeOrderForm(
  products: Product[],
  fecha = "",
  includeFirstProduct = false,
): OrderForm {
  const firstProduct = products.find((product) => product.stock > 0);

  return {
    fecha,
    estado: "pendiente",
    cliente: String(customers[0]?.id ?? ""),
    metodoEntrega: "domicilio",
    detalles:
      includeFirstProduct && firstProduct
        ? [makeOrderItem(firstProduct.sku, firstProduct.precio)]
        : [],
  };
}

function toOrderForm(order: Order): OrderForm {
  return {
    fecha: getLocalDateTime(new Date(order.fecha)),
    estado: order.estado,
    cliente: String(order.cliente),
    metodoEntrega: order.metodoEntrega,
    detalles: order.detalles.map((item) => ({ ...item })),
  };
}

export function useOrders() {
  const { appData, setAppData } = useAppData();
  const [search, setSearch] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<OrderStatus[]>([]);
  const [sortColumn, setSortColumn] = useState<OrderSortColumn>("fecha");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const { catalogTitleRef, showScrollTop } = useCatalogScrollTop();
  const {
    dialog,
    isDialogClosing,
    openDialog,
    closeDialog: closeAnimatedDialog,
  } = useDialogTransition<OrderDialogMode>();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<OrderForm>(() =>
    makeOrderForm(appData.products),
  );
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const stockChanges = useMemo(() => {
    if (dialog !== "create" && dialog !== "edit") return [];
    if (dialog === "edit" && selectedOrder?.estado === "cancelado") return [];

    const oldCounts =
      dialog === "edit" && selectedOrder
        ? getOrderCounts(selectedOrder.detalles)
        : {};
    const newCounts = getOrderCounts(form.detalles);
    const productSkus = new Set([
      ...Object.keys(oldCounts),
      ...Object.keys(newCounts),
    ]);

    // Compara las cantidades anteriores y nuevas: un resultado positivo devuelve stock y uno negativo lo descuenta.
    return [...productSkus].flatMap((sku) => {
      const difference = (oldCounts[sku] ?? 0) - (newCounts[sku] ?? 0);
      const product = appData.products.find((item) => item.sku === sku);

      return difference === 0 || !product
        ? []
        : [{ sku, name: product.nombre, difference }];
    });
  }, [appData.products, dialog, form.detalles, selectedOrder]);

  const searchText = search.trim().toLocaleLowerCase("es");

  // Busca por identificador, nombre o teléfono del cliente, además de su número visible de pedido.
  const matchingOrders = appData.orders.filter((order) => {
    const customer = customers.find((item) => item.id === order.cliente);
    const matchesSearch =
      !searchText ||
      [
        order.id,
        getOrderLabel(order.id),
        String(order.cliente),
        customer?.nombre ?? "",
        customer?.telefono.toString() ?? "",
      ].some((value) => value.toLocaleLowerCase("es-CO").includes(searchText));

    // Incluye cualquier estado elegido; si no se elige ninguno, conserva todos.
    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(order.estado);

    return matchesSearch && matchesStatus;
  });

  // Ordena una copia para no cambiar el orden de los pedidos guardados.
  const sortedOrders = [...matchingOrders].sort((first, second) => {
    let result = 0;

    if (sortColumn === "pedido") {
      result = getOrderLabel(first.id).localeCompare(
        getOrderLabel(second.id),
        "es",
        { numeric: true },
      );
    } else if (sortColumn === "fecha") {
      result =
        new Date(first.fecha).getTime() - new Date(second.fecha).getTime();
    } else if (sortColumn === "total") {
      result = getOrderTotal(first) - getOrderTotal(second);
    } else if (sortColumn === "productos") {
      result =
        first.detalles.reduce((total, item) => total + item.cantidad, 0) -
        second.detalles.reduce((total, item) => total + item.cantidad, 0);
    } else if (sortColumn === "estado") {
      result = orderStatusNames[first.estado].localeCompare(
        orderStatusNames[second.estado],
        "es",
      );
    } else {
      const firstCustomer =
        customers.find((customer) => customer.id === first.cliente)?.nombre ??
        "";
      const secondCustomer =
        customers.find((customer) => customer.id === second.cliente)?.nombre ??
        "";
      result = firstCustomer.localeCompare(secondCustomer, "es");
    }

    return sortDirection === "asc" ? result : -result;
  });

  const {
    pageCount,
    currentPage,
    pageSize,
    setPageSize,
    setPage,
    startIndex,
    endIndex,
    firstItem,
    lastItem,
  } = useCatalogPagination(sortedOrders.length);
  const visibleOrders = sortedOrders.slice(startIndex, endIndex);

  // Excluye cancelados porque el resumen de pedidos y ventas usa solo pedidos vigentes.
  const activeOrders = appData.orders.filter(
    (order) => order.estado !== "cancelado",
  );
  const hasFilters = selectedStatuses.length > 0;

  useEffect(() => {
    if (!notice) return;

    // Retira el aviso después de seis segundos para que no quede visible indefinidamente.
    const timeoutId = window.setTimeout(() => setNotice(""), 6000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  function clearFilters() {
    setSelectedStatuses([]);
    setPage(1);
  }

  function resetSort() {
    setSortColumn("fecha");
    setSortDirection("desc");
    setPage(1);
  }

  function changeSort(column: OrderSortColumn) {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection(column === "fecha" ? "desc" : "asc");
    }
    setPage(1);
  }

  function openCreate() {
    setSelectedOrder(null);
    setForm(
      makeOrderForm(appData.products, getLocalDateTime(new Date()), true),
    );
    setFormError("");
    openDialog("create");
  }

  function openOrder(
    order: Order,
    mode: "view" | "edit" | "delete" | "cancel",
  ) {
    setSelectedOrder(order);
    setForm(toOrderForm(order));
    setFormError("");
    openDialog(mode);
  }

  function closeDialog() {
    setFormError("");
    closeAnimatedDialog();
  }

  function saveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customerId = Number(form.cliente);

    if (!customers.some((customer) => customer.id === customerId)) {
      setFormError("Selecciona un cliente válido.");
      return;
    }

    if (!form.fecha || Number.isNaN(new Date(form.fecha).getTime())) {
      setFormError("Ingresa una fecha válida para el pedido.");
      return;
    }

    if (form.detalles.length === 0) {
      setFormError("Agrega al menos un producto al pedido.");
      return;
    }

    const seenProducts = new Set<string>();

    // Exige una sola línea por producto para que las cantidades se actualicen en un mismo lugar.
    for (const item of form.detalles) {
      if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
        setFormError(
          "Cada producto debe tener una cantidad entera mayor a cero.",
        );
        return;
      }

      if (seenProducts.has(item.producto)) {
        setFormError(
          "No repitas un producto; actualiza su cantidad en una sola línea.",
        );
        return;
      }

      seenProducts.add(item.producto);

      if (!appData.products.some((product) => product.sku === item.producto)) {
        setFormError("Uno de los productos ya no está en el catálogo.");
        return;
      }
    }

    const unavailableProduct = stockChanges.find((change) => {
      const product = appData.products.find((item) => item.sku === change.sku);
      // Comprueba solo descuentos y evita guardar si el stock actual no alcanza.
      return (
        product && change.difference < 0 && product.stock < -change.difference
      );
    });

    if (unavailableProduct) {
      const product = appData.products.find(
        (item) => item.sku === unavailableProduct.sku,
      );
      setFormError(
        `No hay existencias suficientes de ${product?.nombre ?? "este producto"} para guardar los cambios.`,
      );
      return;
    }

    const savedOrder: Order = {
      id: selectedOrder?.id ?? crypto.randomUUID(),
      fecha: new Date(form.fecha).toISOString(),
      estado: form.estado,
      cliente: customerId,
      metodoEntrega: form.metodoEntrega,
      detalles: form.detalles.map((item) => ({ ...item })),
    };
    const changesBySku = new Map(
      stockChanges.map((change) => [change.sku, change.difference]),
    );

    setAppData((current) => ({
      ...current,
      products: current.products.map((product) => {
        const difference = changesBySku.get(product.sku) ?? 0;
        if (difference === 0) return product;

        const stock = product.stock + difference;

        return {
          ...product,
          stock,
          estado:
            stock === 0
              ? "agotado"
              : product.estado === "agotado"
                ? "disponible"
                : product.estado,
        };
      }),
      orders: selectedOrder
        ? current.orders.map((order) =>
            order.id === selectedOrder.id ? savedOrder : order,
          )
        : [savedOrder, ...current.orders],
    }));

    const adjustedUnits = stockChanges.reduce(
      (total, change) => total + Math.abs(change.difference),
      0,
    );
    setNotice(
      dialog === "create"
        ? `Pedido creado. Se descontaron ${adjustedUnits} unidades del inventario.`
        : adjustedUnits
          ? `Pedido actualizado. El inventario se ajustó en ${adjustedUnits} unidades.`
          : "Pedido actualizado. El inventario no cambió.",
    );
    setPage(1);
    closeDialog();
  }

  function cancelOrder() {
    if (
      !selectedOrder ||
      selectedOrder.estado === "cancelado" ||
      selectedOrder.estado === "entregado"
    ) {
      return;
    }

    // Devuelve existencias solo en estados en que todavía estaban reservadas.
    const shouldRestoreStock = shouldRestoreOrderStock(selectedOrder.estado);
    const returnedCounts = shouldRestoreStock
      ? getOrderCounts(selectedOrder.detalles)
      : {};

    setAppData((current) => ({
      ...current,
      products: current.products.map((product) => {
        const returned = returnedCounts[product.sku] ?? 0;
        if (!returned) return product;

        return {
          ...product,
          stock: product.stock + returned,
          estado: product.estado === "agotado" ? "disponible" : product.estado,
        };
      }),
      orders: current.orders.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, estado: "cancelado" }
          : order,
      ),
    }));

    setNotice(
      shouldRestoreStock
        ? `Pedido cancelado. Se devolvieron ${selectedOrder.detalles.reduce((total, item) => total + item.cantidad, 0)} unidades al inventario.`
        : "Pedido cancelado. El inventario no cambió porque el pedido ya está en camino.",
    );
    closeDialog();
  }

  function deleteOrder() {
    if (!selectedOrder) return;

    // Aplica la misma regla de devolución que al cancelar, pero elimina el pedido del historial.
    const shouldRestoreStock = shouldRestoreOrderStock(selectedOrder.estado);
    const returnedCounts = shouldRestoreStock
      ? getOrderCounts(selectedOrder.detalles)
      : {};

    setAppData((current) => ({
      ...current,
      products: current.products.map((product) => {
        const returned = returnedCounts[product.sku] ?? 0;
        if (!returned) return product;

        return {
          ...product,
          stock: product.stock + returned,
          estado: product.estado === "agotado" ? "disponible" : product.estado,
        };
      }),
      orders: current.orders.filter((order) => order.id !== selectedOrder.id),
    }));

    let deleteNotice =
      "Pedido eliminado. El inventario no cambió porque el pedido ya estaba cancelado.";

    if (shouldRestoreStock) {
      deleteNotice =
        "Pedido eliminado. Las existencias reservadas volvieron al inventario.";
    } else if (selectedOrder.estado === "transportando") {
      deleteNotice =
        "Pedido eliminado. El inventario no cambió porque el pedido ya está en camino.";
    } else if (selectedOrder.estado === "entregado") {
      deleteNotice =
        "Pedido eliminado. El inventario no cambió porque el pedido ya fue entregado.";
    }

    setNotice(deleteNotice);
    setPage(1);
    closeDialog();
  }

  const dialogProps: OrderDialogProps | null = dialog
    ? {
        dialog,
        isDialogClosing,
        selectedOrder,
        form,
        setForm,
        formError,
        products: appData.products,
        stockChanges,
        closeDialog,
        saveOrder,
        cancelOrder,
        deleteOrder,
      }
    : null;

  return {
    orders: visibleOrders,
    allOrders: appData.orders,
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
  };
}
