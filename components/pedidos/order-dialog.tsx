"use client";

import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarDays, Minus, Plus, Trash2 } from "lucide-react";

import { AppDialog } from "@/components/app-dialog";
import {
  DialogConfirmActions,
  DialogDetail,
  DialogField,
} from "@/components/dialog-primitives";
import { SearchableSelect } from "@/components/searchable-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  customers,
  formatOrderDate,
  getOrderItemCount,
  getOrderLabel,
  getOrderTotal,
  isOrderStatus,
  orderStatusColors,
  orderStatusNames,
  shouldRestoreOrderStock,
  type Order,
  type OrderItem,
  type OrderStatus,
} from "@/lib/order-utils";
import { copFormatter, numberFormatter } from "@/lib/formatters";
import type { Product } from "@/lib/product-utils";
import type { OrderDialogMode, OrderForm } from "@/hooks/use-orders";

type StockChange = {
  sku: string;
  name: string;
  difference: number;
};

export type OrderDialogProps = {
  dialog: OrderDialogMode;
  isDialogClosing: boolean;
  selectedOrder: Order | null;
  form: OrderForm;
  setForm: Dispatch<SetStateAction<OrderForm>>;
  formError: string;
  products: Product[];
  stockChanges: StockChange[];
  closeDialog: () => void;
  saveOrder: (event: FormEvent<HTMLFormElement>) => void;
  cancelOrder: () => void;
  deleteOrder: () => void;
};


// Deja "cancelado" fuera de las opciones para que solo se aplique desde la acción de cancelar.
const editableStatuses: OrderStatus[] = [
  "pendiente",
  "pagado",
  "bodega",
  "transportando",
  "entregado",
];

const customerOptions = customers.map((customer) => ({
  value: String(customer.id),
  label: customer.nombre,
  description: `${customer.telefono.toLocaleString("es-CO")} · ${customer.direccion}`,
  searchText: `${customer.id} ${customer.telefono}`,
}));

const hourOptions = Array.from({ length: 24 }, (_, hour) =>
  String(hour).padStart(2, "0"),
);
const minuteOptions = Array.from({ length: 60 }, (_, minute) =>
  String(minute).padStart(2, "0"),
);

function getDateFromInput(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return undefined;

  // Usa el mediodía local para evitar que la conversión de zona horaria cambie el día elegido.
  return new Date(year, month - 1, day, 12);
}

function getDateInputValue(date: Date, currentValue: string) {

  // Conserva la hora existente cuando se cambia el día; usa 09:00 si aún no hay una hora.
  const time = currentValue.split("T")[1]?.slice(0, 5) || "09:00";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}T${time}`;
}

function getDateLabel(value: string) {
  const date = getDateFromInput(value);
  if (!date) return "Selecciona una fecha";

  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getDeleteImpactText(order: Order) {
  if (order.estado === "entregado") {
    return "Como ya fue entregado, el inventario no cambiará.";
  }

  if (order.estado === "transportando") {
    return "Como ya está en camino, el inventario no cambiará.";
  }

  if (order.estado === "cancelado") {
    return "El pedido ya estaba cancelado, así que el inventario no cambiará.";
  }

  return `Se devolverán ${numberFormatter.format(getOrderItemCount(order))} unidades reservadas al inventario.`;
}

// Muestra el detalle o el formulario del pedido con los controles compartidos de la aplicación.
export function OrderDialog({
  dialog,
  isDialogClosing,
  selectedOrder,
  form,
  setForm,
  formError,
  products,
  stockChanges,
  closeDialog,
  saveOrder,
  cancelOrder,
  deleteOrder,
}: OrderDialogProps) {
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(
    null,
  );
  const isForm = dialog === "create" || dialog === "edit";
  const selectedOrderCustomer = customers.find(
    (customer) => customer.id === selectedOrder?.cliente,
  );
  const selectedDate = getDateFromInput(form.fecha);
  const [orderHour = "09", orderMinute = "00"] = (
    form.fecha.split("T")[1]?.slice(0, 5) ?? "09:00"
  ).split(":");
  const formTotal = form.detalles.reduce(
    (total, item) => total + item.cantidad * item.precioUnitario,
    0,
  );

  // Mantiene productos ya agregados aunque su stock sea cero para poder editarlos o quitarlos.
  const availableProducts = products.filter(
    (product) =>
      product.stock > 0 ||
      form.detalles.some((item) => item.producto === product.sku),
  );
  const stockMessages = stockChanges.map((change) => {
    const units = numberFormatter.format(Math.abs(change.difference));
    const isSingleUnit = Math.abs(change.difference) === 1;
    const unitLabel = isSingleUnit ? "unidad" : "unidades";
    return change.difference < 0
      ? `Se ${isSingleUnit ? "descontará" : "descontarán"} ${units} ${unitLabel} de ${change.name}.`
      : `Se ${isSingleUnit ? "devolverá" : "devolverán"} ${units} ${unitLabel} de ${change.name} al inventario.`;
  });

  function updateItem(itemId: string, update: Partial<OrderItem>) {
    setForm((current) => ({
      ...current,
      detalles: current.detalles.map((item) =>
        item.id === itemId ? { ...item, ...update } : item,
      ),
    }));
  }

  function getAvailableQuantity(productSku: string) {
    const product = products.find((item) => item.sku === productSku);

    // Suma la cantidad actual del pedido al stock disponible para calcular el máximo al editarlo.
    const reservedQuantity =
      selectedOrder && selectedOrder.estado !== "cancelado"
        ? selectedOrder.detalles
            .filter((item) => item.producto === productSku)
            .reduce((total, item) => total + item.cantidad, 0)
        : 0;

    return (product?.stock ?? 0) + reservedQuantity;
  }

  function clampQuantity(quantity: number, maximum: number) {

    // Recorta decimales y evita cantidades menores que una unidad; además limita el valor si hay stock.
    if (!Number.isFinite(quantity)) return 1;
    return Math.min(Math.max(1, maximum), Math.max(1, Math.trunc(quantity)));
  }

  function addItem() {

    // Agrega el primer producto disponible que aún no aparece en el pedido.
    const product = availableProducts.find(
      (item) => !form.detalles.some((detail) => detail.producto === item.sku),
    );
    if (!product) return;

    setForm((current) => ({
      ...current,
      detalles: [
        ...current.detalles,
        {
          id: crypto.randomUUID(),
          producto: product.sku,
          cantidad: 1,
          precioUnitario: product.precio,
        },
      ],
    }));
  }

  function removeItem(itemId: string) {
    setForm((current) => ({
      ...current,
      detalles: current.detalles.filter((item) => item.id !== itemId),
    }));
  }

  function adjustQuantity(item: OrderItem, difference: number) {
    updateItem(item.id, {
      cantidad: clampQuantity(
        item.cantidad + difference,
        getAvailableQuantity(item.producto),
      ),
    });
  }

  function updateDate(date: Date | undefined) {
    if (!date) return;
    setForm((current) => ({
      ...current,
      fecha: getDateInputValue(date, current.fecha),
    }));
  }

  function updateTimePart(part: "hour" | "minute", value: string) {
    setForm((current) => {
      const [currentHour = "09", currentMinute = "00"] = (
        current.fecha.split("T")[1]?.slice(0, 5) ?? "09:00"
      ).split(":");
      const time =
        part === "hour"
          ? `${value}:${currentMinute}`
          : `${currentHour}:${value}`;

      return {
        ...current,
        fecha: `${current.fecha.split("T")[0] ?? ""}T${time}`,
      };
    });
  }

  const title =
    dialog === "view"
      ? "Detalle del pedido"
      : dialog === "create"
        ? "Crear pedido"
        : dialog === "edit"
          ? "Editar pedido"
          : dialog === "cancel"
            ? "Cancelar pedido"
            : "Eliminar pedido";

  return (
    <AppDialog
      titleId="order-dialog-title"
      title={title}
      description={
        dialog === "view" && selectedOrder
          ? getOrderLabel(selectedOrder.id)
          : dialog === "create"
            ? "Registra el cliente, la entrega y los productos."
            : dialog === "edit"
              ? "Los cambios de cantidades actualizarán el inventario."
              : "Revisa cómo afectará esta acción al inventario."
      }
      size="wide"
      isClosing={isDialogClosing}
      onClose={closeDialog}
      onDialogElementChange={setDialogElement}
    >
      {dialog === "view" && selectedOrder && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <DialogDetail
              label="Cliente"
              value={selectedOrderCustomer?.nombre ?? "No disponible"}
            />
            <DialogDetail
              label="Fecha"
              value={formatOrderDate(selectedOrder.fecha)}
            />
            <div>
              <p className="mb-1 text-xs text-muted-foreground">Estado</p>
              <Badge
                variant="outline"
                className={orderStatusColors[selectedOrder.estado]}
              >
                {orderStatusNames[selectedOrder.estado]}
              </Badge>
            </div>
            <DialogDetail
              label="Entrega"
              value={
                selectedOrder.metodoEntrega === "domicilio"
                  ? "A domicilio"
                  : "Recoger en tienda"
              }
            />
            <DialogDetail
              label="Teléfono"
              value={
                selectedOrderCustomer?.telefono.toLocaleString("es-CO") ??
                "No disponible"
              }
            />
            <DialogDetail
              label="Dirección"
              value={selectedOrderCustomer?.direccion ?? "No disponible"}
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="mb-3 font-medium">Productos del pedido</h3>
            {selectedOrder.detalles.length ? (
              <div className="space-y-3">
                {selectedOrder.detalles.map((item) => {
                  const product = products.find(
                    (candidate) => candidate.sku === item.producto,
                  );

                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 text-sm"
                    >
                      <div>
                        <p className="font-medium">
                          {product?.nombre ?? item.producto}
                        </p>
                        <p className="text-muted-foreground">
                          {numberFormatter.format(item.cantidad)} ×{" "}
                          {copFormatter.format(item.precioUnitario)}
                        </p>
                      </div>
                      <p className="shrink-0 font-medium">
                        {copFormatter.format(
                          item.cantidad * item.precioUnitario,
                        )}
                      </p>
                    </div>
                  );
                })}
                <div className="flex justify-between border-t pt-3 font-semibold">
                  <span>
                    {numberFormatter.format(getOrderItemCount(selectedOrder))}{" "}
                    unidades
                  </span>
                  <span>
                    {copFormatter.format(getOrderTotal(selectedOrder))}
                  </span>
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                Este pedido de ejemplo no tiene productos asociados.
              </p>
            )}
          </div>
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cerrar
            </Button>
          </div>
        </div>
      )}

      {isForm && (
        <form onSubmit={saveOrder} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <DialogField label="Cliente" htmlFor="order-customer">
              <SearchableSelect
                id="order-customer"
                label="Seleccionar cliente"
                value={form.cliente}
                options={customerOptions}
                placeholder="Selecciona un cliente"
                searchPlaceholder="Buscar por nombre, cédula o teléfono..."
                emptyMessage="No encontramos clientes."
                container={dialogElement}
                onValueChange={(cliente) => setForm({ ...form, cliente })}
              />
            </DialogField>
            <DialogField label="Fecha del pedido" htmlFor="order-date">
              <div className="grid grid-cols-[minmax(0,1fr)_8rem] gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="order-date"
                      type="button"
                      variant="outline"
                      aria-label={`Elegir fecha del pedido: ${getDateLabel(form.fecha)}`}
                      className="h-10 w-full justify-start rounded-xl border-border bg-background px-3 text-left font-normal shadow-sm"
                    >
                      <CalendarDays
                        className="mr-2 size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {getDateLabel(form.fecha)}
                      </span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    container={dialogElement}
                    align="start"
                    className="w-auto p-0"
                  >
                    <Calendar
                      mode="single"
                      locale={es}
                      labels={{
                        labelDayButton: (date, modifiers) => {
                          const dateLabel = format(
                            date,
                            "EEEE, d 'de' MMMM 'de' yyyy",
                            { locale: es },
                          );
                          const today = modifiers.today ? "Hoy, " : "";
                          const selected = modifiers.selected
                            ? ", seleccionado"
                            : "";

                          return `${today}${dateLabel}${selected}`;
                        },
                        labelNext: () => "Ir al mes siguiente",
                        labelPrevious: () => "Ir al mes anterior",
                      }}
                      selected={selectedDate}
                      onSelect={updateDate}
                    />
                  </PopoverContent>
                </Popover>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
                  <Select
                    value={orderHour}
                    onValueChange={(value) => updateTimePart("hour", value)}
                  >
                    <SelectTrigger
                      id="order-time-hour"
                      aria-label="Hora del pedido"
                      className="h-10 w-full min-w-0 justify-center gap-1 rounded-xl border-border bg-background px-1.5 shadow-sm"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      container={dialogElement}
                      position="popper"
                      align="start"
                      className="max-h-60 w-[var(--radix-select-trigger-width)] min-w-0"
                    >
                      {hourOptions.map((hour) => (
                        <SelectItem key={hour} value={hour}>
                          {hour}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span aria-hidden="true" className="text-muted-foreground">
                    :
                  </span>
                  <Select
                    value={orderMinute}
                    onValueChange={(value) => updateTimePart("minute", value)}
                  >
                    <SelectTrigger
                      id="order-time-minute"
                      aria-label="Minutos del pedido"
                      className="h-10 w-full min-w-0 justify-center gap-1 rounded-xl border-border bg-background px-1.5 shadow-sm"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      container={dialogElement}
                      position="popper"
                      align="start"
                      className="max-h-60 w-[var(--radix-select-trigger-width)] min-w-0"
                    >
                      {minuteOptions.map((minute) => (
                        <SelectItem key={minute} value={minute}>
                          {minute}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </DialogField>
            <DialogField label="Método de entrega" htmlFor="order-delivery">
              <Select
                value={form.metodoEntrega}
                onValueChange={(metodoEntrega) => {
                  if (
                    metodoEntrega === "domicilio" ||
                    metodoEntrega === "recoger"
                  ) {
                    setForm({ ...form, metodoEntrega });
                  }
                }}
              >
                <SelectTrigger
                  id="order-delivery"
                  className="h-10 w-full rounded-xl border-border bg-background shadow-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  container={dialogElement}
                  position="popper"
                  align="start"
                  className="w-[var(--radix-select-trigger-width)] min-w-0"
                >
                  <SelectItem value="domicilio">A domicilio</SelectItem>
                  <SelectItem value="recoger">Recoger en tienda</SelectItem>
                </SelectContent>
              </Select>
            </DialogField>
            <DialogField label="Estado" htmlFor="order-status">
              <Select
                value={form.estado}
                disabled={form.estado === "cancelado"}
                onValueChange={(estado) => {
                  if (isOrderStatus(estado) && estado !== "cancelado") {
                    setForm({ ...form, estado });
                  }
                }}
              >
                <SelectTrigger
                  id="order-status"
                  className="h-10 w-full rounded-xl border-border bg-background shadow-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  container={dialogElement}
                  position="popper"
                  align="start"
                  className="w-[var(--radix-select-trigger-width)] min-w-0"
                >

                  {/* Conserva la opción actual si el pedido ya está cancelado, aunque no permite elegirla en otros casos. */}
                  {form.estado === "cancelado" && (
                    <SelectItem value="cancelado">Cancelado</SelectItem>
                  )}
                  {editableStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {orderStatusNames[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </DialogField>
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-medium">Productos</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  El inventario se recalcula al guardar el pedido.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
                disabled={availableProducts.every((product) =>
                  form.detalles.some((item) => item.producto === product.sku),
                )}
              >
                <Plus aria-hidden="true" />
                Agregar
              </Button>
            </div>

            {form.detalles.length === 0 && (
              <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
                Agrega un producto para completar el pedido.
              </p>
            )}

            {form.detalles.map((item) => {
              const selectedProduct = products.find(
                (product) => product.sku === item.producto,
              );
              const availableQuantity = getAvailableQuantity(item.producto);
              const productOptions = availableProducts
                .filter(
                  (product) =>
                    !form.detalles.some(
                      (other) =>
                        other.id !== item.id && other.producto === product.sku,
                    ),
                )
                .map((product) => ({
                  value: product.sku,
                  label: product.nombre,
                  description: `${product.sku} · ${numberFormatter.format(product.stock)} disponibles · ${copFormatter.format(product.precio)}`,
                  searchText: product.categoria,
                }));

              return (
                <div
                  key={item.id}
                  className="grid gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                >
                  <DialogField label="Producto" htmlFor={`product-${item.id}`}>
                    <SearchableSelect
                      id={`product-${item.id}`}
                      label="Seleccionar producto"
                      value={item.producto}
                      options={productOptions}
                      placeholder="Selecciona un producto"
                      searchPlaceholder="Buscar por nombre, SKU o categoría..."
                      emptyMessage="No hay productos disponibles."
                      container={dialogElement}
                      onValueChange={(sku) => {
                        const product = products.find(
                          (candidate) => candidate.sku === sku,
                        );
                        if (!product) return;

                        updateItem(item.id, {
                          producto: product.sku,
                          cantidad: clampQuantity(item.cantidad, product.stock),
                          precioUnitario: product.precio,
                        });
                      }}
                    />
                  </DialogField>
                  <DialogField label="Cantidad" htmlFor={`quantity-${item.id}`}>
                    <div className="flex h-10 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Disminuir cantidad de ${selectedProduct?.nombre ?? "producto"}`}
                        disabled={item.cantidad <= 1 || availableQuantity < 1}
                        onClick={() => adjustQuantity(item, -1)}
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <Input
                        id={`quantity-${item.id}`}
                        type="number"
                        min="1"
                        max={availableQuantity}
                        step="1"
                        required
                        disabled={availableQuantity < 1}
                        value={item.cantidad}
                        aria-label={`Cantidad de ${selectedProduct?.nombre ?? "producto"}`}
                        onChange={(event) => {
                          const quantity = event.currentTarget.valueAsNumber;
                          if (!Number.isFinite(quantity)) return;

                          updateItem(item.id, {
                            cantidad: clampQuantity(
                              quantity,
                              availableQuantity,
                            ),
                          });
                        }}
                        className="h-10 w-20 rounded-xl border-border bg-background text-center tabular-nums shadow-sm"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Aumentar cantidad de ${selectedProduct?.nombre ?? "producto"}`}
                        disabled={item.cantidad >= availableQuantity}
                        onClick={() => adjustQuantity(item, 1)}
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </div>
                  </DialogField>
                  <div className="flex items-end sm:pb-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Quitar ${selectedProduct?.nombre ?? "producto"}`}
                      onClick={() => removeItem(item.id)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground sm:col-span-3">
                    <span>
                      Disponible:{" "}
                      {numberFormatter.format(availableQuantity)}{" "}
                      unidades
                    </span>
                    <span>
                      Precio unitario:{" "}
                      {copFormatter.format(item.precioUnitario)}
                    </span>
                    <span className="font-medium text-foreground">
                      Total del producto:{" "}
                      {copFormatter.format(
                        item.cantidad * item.precioUnitario,
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </section>

          <div
            aria-live="polite"
            className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground"
          >
            {stockMessages.length ? (
              <ul className="space-y-1">
                {stockMessages.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            ) : (
              <p>
                {form.estado === "cancelado"
                  ? "El pedido cancelado no cambia el inventario."
                  : "Las cantidades actuales no cambiarán el inventario al guardar."}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-sm font-medium">Total del pedido</p>
            <p className="shrink-0 font-semibold tabular-nums">
              {copFormatter.format(formTotal)}
            </p>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={closeDialog}>
              Cancelar
            </Button>
            <Button type="submit">
              {dialog === "edit" ? "Guardar cambios" : "Crear pedido"}
            </Button>
          </div>
        </form>
      )}

      {dialog === "cancel" && selectedOrder && (
        <div>
          <p className="text-sm leading-6 text-muted-foreground">
            El pedido {getOrderLabel(selectedOrder.id)} se marcará como
            cancelado.{" "}
            {shouldRestoreOrderStock(selectedOrder.estado) ? (
              <>
                Se devolverán{" "}
                <span className="font-medium text-foreground">
                  {numberFormatter.format(getOrderItemCount(selectedOrder))}{" "}
                  unidades
                </span>{" "}
                al inventario.
              </>
            ) : (
              "El inventario no cambiará porque el pedido ya está en camino."
            )}
          </p>
          <DialogConfirmActions
            closeDialog={closeDialog}
            confirm={cancelOrder}
            confirmText="Sí, cancelar pedido"
            cancelText="Volver"
          />
        </div>
      )}

      {dialog === "delete" && selectedOrder && (
        <div>
          <p className="text-sm leading-6 text-muted-foreground">
            ¿Seguro que quieres eliminar {getOrderLabel(selectedOrder.id)}?{" "}
            {getDeleteImpactText(selectedOrder)}
          </p>
          <DialogConfirmActions
            closeDialog={closeDialog}
            confirm={deleteOrder}
            confirmText="Sí, eliminar pedido"
            cancelText="Volver"
            destructive
          />
        </div>
      )}
    </AppDialog>
  );
}
