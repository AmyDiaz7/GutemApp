// Indica que este componente se ejecuta en el navegador y puede usar estados y efectos de React.
"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SetStateAction,
} from "react";
import { X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type DialogMode, type Product } from "@/lib/product-utils";

// Define los datos y funciones que recibe la ventana, asegurando que siempre tenga un modo activo.
export type ProductDialogProps = {
  dialog: Exclude<DialogMode, null>;
  isDialogClosing: boolean;
  selectedProduct: Product | null;
  form: Product;
  setForm: Dispatch<SetStateAction<Product>>;
  formError: string;
  closeDialog: () => void;
  saveProduct: (event: FormEvent<HTMLFormElement>) => void;
  deleteProduct: () => void;
  categories: string[];
  statusNames: Record<string, string>;
  statusColors: Record<string, string>;
  currency: Intl.NumberFormat;
  number: Intl.NumberFormat;
};

// Muestra la ventana modal para ver, crear, editar o eliminar un producto.
export function ProductDialog({
  dialog,
  isDialogClosing,
  selectedProduct,
  form,
  setForm,
  formError,
  closeDialog,
  saveProduct,
  deleteProduct,
  categories,
  statusNames,
  statusColors,
  currency,
  number,
}: ProductDialogProps) {
  // Guarda qué lista desplegable está abierta para que solo haya una a la vez.
  const [openSelect, setOpenSelect] = useState<"category" | "status" | null>(
    null,
  );
  // Recuerda qué lista se acaba de cerrar para evitar que el clic siguiente la vuelva a abrir.
  const closingSelectRef = useRef<"category" | "status" | null>(null);
  // Guarda el elemento HTML <dialog> para abrirlo como modal y montar las listas dentro de él.
  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(
    null,
  );

  // Cierra la lista desplegable al tocarla si ya estaba abierta y frena el comportamiento por defecto.
  function handleSelectPointerDown(
    event: PointerEvent<HTMLButtonElement>,
    select: "category" | "status",
  ) {
    if (openSelect !== select) return;

    closingSelectRef.current = select;
    setOpenSelect(null);
    event.preventDefault();
  }

  // Cancela el clic posterior al cierre de la lista para que no se abra otra vez por accidente.
  function handleSelectClick(
    event: MouseEvent<HTMLButtonElement>,
    select: "category" | "status",
  ) {
    if (closingSelectRef.current !== select) return;

    closingSelectRef.current = null;
    event.preventDefault();
  }

  // Cierra la lista desplegable con teclado cuando ya está abierta y se pulsan teclas de apertura.
  function handleSelectKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    select: "category" | "status",
  ) {
    if (
      openSelect === select &&
      ["Enter", " ", "ArrowDown"].includes(event.key)
    ) {
      setOpenSelect(null);
      event.preventDefault();
    }
  }

  // Abre la ventana como modal nativo, bloquea el scroll de fondo y restaura todo al cerrarse.
  useEffect(() => {
    if (!dialogElement) return;

    const body = document.body;
    // Guarda la posición y el estilo actual para devolver la página al mismo punto al cerrar.
    const scrollY = window.scrollY;
    const previousOverflow = body.style.overflow;

    dialogElement.showModal();
    body.style.overflow = "hidden";

    return () => {
      if (dialogElement.open) dialogElement.close();
      body.style.overflow = previousOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [dialogElement]);

  return (
    <dialog
      ref={setDialogElement}
      aria-modal="true"
      aria-labelledby="product-dialog-title"
      className={`pointer-events-auto fixed inset-0 z-50 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-4 backdrop:bg-black/50 motion-reduce:animate-none ${
        isDialogClosing
          ? "animate-out fade-out-0 duration-200"
          : "animate-in fade-in-0 duration-200"
      }`}
      // Mantiene el estado final de la animación de salida para evitar un parpadeo al cerrar.
      style={isDialogClosing ? { animationFillMode: "forwards" } : undefined}
      // Impide que la tecla Escape cierre el modal nativo sin pasar por el cierre controlado.
      onCancel={(event) => {
        event.preventDefault();
      }}
    >
      <div className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-lg items-center justify-center">
        <div
          className={`w-full rounded-2xl bg-background p-4 shadow-xl motion-reduce:animate-none sm:p-6 ${
            isDialogClosing
              ? "animate-out fade-out-0 zoom-out-95 duration-200 ease-in"
              : "animate-in fade-in-0 zoom-in-95 duration-200 ease-out"
          }`}
          style={
            isDialogClosing ? { animationFillMode: "forwards" } : undefined
          }
        >
          <div className="mb-4 flex items-start justify-between gap-4 sm:mb-5">
            <div>
              {/* Cambia el título y la descripción según la acción elegida. */}
              <h2 id="product-dialog-title" className="text-lg font-semibold">
                {dialog === "view" && "Detalle del producto"}
                {dialog === "create" && "Agregar producto"}
                {dialog === "edit" && "Editar producto"}
                {dialog === "delete" && "Eliminar producto"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {dialog === "view" &&
                  "Información del producto en el catálogo."}
                {dialog === "create" &&
                  "Completa los datos para agregarlo al catálogo."}
                {dialog === "edit" &&
                  "Actualiza la información de este producto."}
                {dialog === "delete" &&
                  "Esta acción quitará el producto del catálogo."}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Cerrar"
              onClick={closeDialog}
            >
              <X aria-hidden="true" />
            </Button>
          </div>

          {/* Muestra los datos del producto en modo lectura. */}
          {dialog === "view" && selectedProduct && (
            <div className="grid grid-cols-2 gap-4">
              <Detail
                label="Nombre"
                value={selectedProduct.nombre}
                className="col-span-2"
              />
              <Detail label="Código SKU" value={selectedProduct.sku} />
              <Detail label="Categoría" value={selectedProduct.categoria} />
              <Detail
                label="Precio"
                value={currency.format(selectedProduct.precio)}
              />
              <Detail
                label="Stock"
                value={`${number.format(selectedProduct.stock)} unidades`}
              />
              <div className="col-span-2">
                <p className="mb-1 text-xs text-muted-foreground">Estado</p>
                {/* Busca el color y nombre legible del estado, o usa el valor original si no existe. */}
                <Badge
                  variant="outline"
                  className={statusColors[selectedProduct.estado] ?? ""}
                >
                  {statusNames[selectedProduct.estado] ??
                    selectedProduct.estado}
                </Badge>
              </div>
              <div className="col-span-2 flex justify-end pt-2">
                <Button variant="outline" onClick={closeDialog}>
                  Cerrar
                </Button>
              </div>
            </div>
          )}

          {/* Reutiliza el mismo formulario para crear un producto nuevo o editar uno existente. */}
          {(dialog === "create" || dialog === "edit") && (
            <form onSubmit={saveProduct} className="space-y-4">
              <div>
                <label
                  htmlFor="product-name"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Nombre del producto
                </label>
                <Input
                  id="product-name"
                  required
                  value={form.nombre}
                  onChange={(event) =>
                    setForm({ ...form, nombre: event.currentTarget.value })
                  }
                  placeholder='Ej. Tornillo galvanizado 1/2"'
                  className="rounded-xl border-border bg-background shadow-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-sku"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Código SKU
                  </label>
                  <Input
                    id="product-sku"
                    required
                    value={form.sku}
                    onChange={(event) =>
                      setForm({ ...form, sku: event.currentTarget.value })
                    }
                    className="rounded-xl border-border bg-background shadow-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-category"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Categoría
                  </label>
                  <Select
                    open={openSelect === "category"}
                    onOpenChange={(open) =>
                      setOpenSelect(open ? "category" : null)
                    }
                    value={form.categoria}
                    onValueChange={(value) =>
                      value && setForm({ ...form, categoria: value })
                    }
                  >
                    <SelectTrigger
                      id="product-category"
                      className="h-10 w-full rounded-xl border-border bg-background shadow-sm"
                      onPointerDown={(event) =>
                        handleSelectPointerDown(event, "category")
                      }
                      onPointerCancel={() => {
                        closingSelectRef.current = null;
                      }}
                      onClick={(event) => handleSelectClick(event, "category")}
                      onKeyDown={(event) =>
                        handleSelectKeyDown(event, "category")
                      }
                    >
                      <SelectValue />
                    </SelectTrigger>
                    {/* Monta las opciones dentro del <dialog> para que queden visibles encima del modal. */}
                    <SelectContent
                      container={dialogElement}
                      position="popper"
                      align="start"
                      className="w-[var(--radix-select-trigger-width)] min-w-0"
                    >
                      {/* Agrega "Otros" a la lista y usa Set para evitar categorías repetidas. */}
                      {[...new Set([...categories, "Otros"])].map(
                        (category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label
                    htmlFor="product-price"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Precio (COP)
                  </label>
                  <Input
                    id="product-price"
                    type="number"
                    min="0"
                    required
                    value={form.precio}
                    // Convierte el texto del campo a número antes de actualizar el estado.
                    onChange={(event) =>
                      setForm({
                        ...form,
                        precio: Number(event.currentTarget.value),
                      })
                    }
                    className="rounded-xl border-border bg-background shadow-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="product-stock"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Unidades en stock
                  </label>
                  <Input
                    id="product-stock"
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        stock: Number(event.currentTarget.value),
                      })
                    }
                    className="rounded-xl border-border bg-background shadow-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="product-status"
                    className="mb-1.5 block text-sm font-medium"
                  >
                    Estado
                  </label>
                  <Select
                    open={openSelect === "status"}
                    onOpenChange={(open) =>
                      setOpenSelect(open ? "status" : null)
                    }
                    value={form.estado}
                    onValueChange={(value) =>
                      value && setForm({ ...form, estado: value })
                    }
                  >
                    <SelectTrigger
                      id="product-status"
                      className="h-10 w-full rounded-xl border-border bg-background shadow-sm"
                      onPointerDown={(event) =>
                        handleSelectPointerDown(event, "status")
                      }
                      onPointerCancel={() => {
                        closingSelectRef.current = null;
                      }}
                      onClick={(event) => handleSelectClick(event, "status")}
                      onKeyDown={(event) =>
                        handleSelectKeyDown(event, "status")
                      }
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      container={dialogElement}
                      position="popper"
                      align="start"
                      className="w-[var(--radix-select-trigger-width)] min-w-0"
                    >
                      {/* Convierte el objeto de estados en pares clave-nombre para crear cada opción. */}
                      {Object.entries(statusNames).map(([status, name]) => (
                        <SelectItem key={status} value={status}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {/* Muestra el mensaje de error solo cuando hay una validación fallida. */}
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
                  {dialog === "edit" ? "Guardar cambios" : "Agregar producto"}
                </Button>
              </div>
            </form>
          )}

          {/* Muestra la confirmación antes de borrar el producto seleccionado. */}
          {dialog === "delete" && selectedProduct && (
            <div>
              <p className="text-sm leading-6 text-muted-foreground">
                ¿Seguro que quieres eliminar{" "}
                <span className="font-medium text-foreground">
                  {selectedProduct.nombre}
                </span>
                ? No se podrá recuperar.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="outline" onClick={closeDialog}>
                  Cancelar
                </Button>
                <Button variant="destructive" onClick={deleteProduct}>
                  Sí, eliminar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

// Muestra un dato individual del producto con su etiqueta y valor.
function Detail({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
