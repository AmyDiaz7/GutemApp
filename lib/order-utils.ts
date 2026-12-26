import data from "@/lib/mock-data/data.json";
import type { Product } from "@/lib/product-utils";

export type OrderStatus =
  | "pendiente"
  | "pagado"
  | "bodega"
  | "transportando"
  | "entregado"
  | "cancelado";

export const orderStatuses: OrderStatus[] = [
  "pendiente",
  "pagado",
  "bodega",
  "transportando",
  "entregado",
  "cancelado",
];

export type DeliveryMethod = "domicilio" | "recoger";

export type Customer = {
  id: number;
  nombre: string;
  telefono: number;
  direccion: string;
};

export type OrderItem = {
  id: string;
  producto: string;
  cantidad: number;
  precioUnitario: number;
};

export type Order = {
  id: string;
  fecha: string;
  estado: OrderStatus;
  cliente: number;
  metodoEntrega: DeliveryMethod;
  detalles: OrderItem[];
};

export type AppData = {
  version: 1;
  products: Product[];
  orders: Order[];
};

export const customers: Customer[] = data.clientes;

export const orderStatusNames: Record<OrderStatus, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  bodega: "En preparación",
  transportando: "En camino",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const orderStatusColors: Record<OrderStatus, string> = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  pagado: "border-sky-200 bg-sky-50 text-sky-700",
  bodega: "border-violet-200 bg-violet-50 text-violet-700",
  transportando: "border-indigo-200 bg-indigo-50 text-indigo-700",
  entregado: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelado: "border-red-200 bg-red-50 text-red-700",
};

const productPrices = new Map(
  data.productos.map((product) => [product.sku, product.precio]),
);

// Combina cada pedido con sus detalles y guarda el precio que aparece en el archivo de datos.
export const initialAppData: AppData = {
  version: 1,
  products: data.productos,
  orders: data.pedidos.map((order) => ({
    ...order,
    estado: order.estado as OrderStatus,
    metodoEntrega: order.metodoEntrega as DeliveryMethod,
    detalles: data.detalle_pedidos
      .filter((detail) => detail.pedido === order.id)
      .map((detail) => ({
        id: detail.id,
        producto: detail.producto,
        cantidad: detail.cantidad,
        precioUnitario: productPrices.get(detail.producto) ?? 0,
      })),
  })),
};

export function getOrderTotal(order: Order) {
  return order.detalles.reduce(
    (total, item) => total + item.cantidad * item.precioUnitario,
    0,
  );
}

export function getOrderItemCount(order: Order) {
  return order.detalles.reduce((total, item) => total + item.cantidad, 0);
}

export function getOrderLabel(id: string) {

  // Usa cuatro caracteres del primer segmento para mostrar un número corto en las listas.
  const firstIdSegment = id.split("-")[0];
  return `PED-${firstIdSegment.slice(-4).toUpperCase()}`;
}

export function formatOrderDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Fecha no disponible";


  // Fija la zona horaria en Bogotá para que la fecha del pedido sea igual en cualquier equipo.
  const parts = new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Bogota",
  }).formatToParts(date);
  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${getPart("day")}/${getPart("month")}/${getPart("year")}, ${getPart("hour")}:${getPart("minute")}`;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(orderStatusNames, value)
  );
}

export function shouldRestoreOrderStock(status: OrderStatus) {

  // Evita devolver unidades si ya se entregaron, van en camino o fueron devueltas al cancelar.
  return (
    status !== "cancelado" &&
    status !== "transportando" &&
    status !== "entregado"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.sku === "string" &&
    typeof value.nombre === "string" &&
    typeof value.categoria === "string" &&
    typeof value.precio === "number" &&
    Number.isFinite(value.precio) &&
    typeof value.stock === "number" &&
    Number.isFinite(value.stock) &&
    typeof value.estado === "string"
  );
}

function isOrderItem(value: unknown): value is OrderItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.producto === "string" &&
    typeof value.cantidad === "number" &&
    Number.isInteger(value.cantidad) &&
    value.cantidad > 0 &&
    typeof value.precioUnitario === "number" &&
    Number.isFinite(value.precioUnitario) &&
    value.precioUnitario >= 0
  );
}

function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.fecha === "string" &&
    !Number.isNaN(Date.parse(value.fecha)) &&
    isOrderStatus(value.estado) &&
    typeof value.cliente === "number" &&
    Number.isFinite(value.cliente) &&
    (value.metodoEntrega === "domicilio" ||
      value.metodoEntrega === "recoger") &&
    Array.isArray(value.detalles) &&
    value.detalles.every(isOrderItem)
  );
}

export function isStoredAppData(value: unknown): value is AppData {

  // Revisa la versión y cada elemento antes de usar datos leídos del almacenamiento local.
  return (
    isRecord(value) &&
    value.version === 1 &&
    Array.isArray(value.products) &&
    value.products.every(isProduct) &&
    Array.isArray(value.orders) &&
    value.orders.every(isOrder)
  );
}
