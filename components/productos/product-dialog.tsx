// Indica que este componente se ejecuta en el navegador y puede usar estados y efectos de React.
"use client";

import {
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SetStateAction,
} from "react";

import { AppDialog } from "@/components/app-dialog";
import {
  DialogConfirmActions,
  DialogDetail,
  DialogField,
} from "@/components/dialog-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  type DialogMode,
  type Product,
} from "@/lib/product-utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

  return (
    <AppDialog
      titleId="product-dialog-title"
      title={
        dialog === "view"
          ? "Detalle del producto"
          : dialog === "create"
            ? "Agregar producto"
            : dialog === "edit"
              ? "Editar producto"
              : "Eliminar producto"
      }
      description={
        dialog === "view"
          ? "Información del producto en el catálogo."
          : dialog === "create"
            ? "Completa los datos para agregarlo al catálogo."
            : dialog === "edit"
              ? "Actualiza la información de este producto."
              : "Esta acción quitará el producto del catálogo."
      }
      size="narrow"
      isClosing={isDialogClosing}
      onClose={closeDialog}
      onDialogElementChange={setDialogElement}
    >
      {/* Muestra los datos del producto en modo lectura. */}
          {dialog === "view" && selectedProduct && (
            <div className="grid grid-cols-2 gap-4">
              <DialogDetail
                label="Nombre"
                value={selectedProduct.nombre}
                className="col-span-2"
              />
              <DialogDetail label="Código SKU" value={selectedProduct.sku} />
              <DialogDetail label="Categoría" value={selectedProduct.categoria} />
              <DialogDetail
                label="Precio"
                value={currency.format(selectedProduct.precio)}
              />
              <DialogDetail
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
              <DialogField
                label="Nombre del producto"
                htmlFor="product-name"
              >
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
              </DialogField>
              <div className="grid gap-4 sm:grid-cols-2">
                <DialogField label="Código SKU" htmlFor="product-sku">
                  <Input
                    id="product-sku"
                    required
                    value={form.sku}
                    onChange={(event) =>
                      setForm({ ...form, sku: event.currentTarget.value })
                    }
                    className="rounded-xl border-border bg-background shadow-sm"
                  />
                </DialogField>
                <DialogField label="Categoría" htmlFor="product-category">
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
                </DialogField>
                <DialogField label="Precio (COP)" htmlFor="product-price">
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
                </DialogField>
                <DialogField
                  label="Unidades en stock"
                  htmlFor="product-stock"
                >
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
                </DialogField>
                <DialogField
                  label="Estado"
                  htmlFor="product-status"
                  className="sm:col-span-2"
                >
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
                </DialogField>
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
              {formError && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {formError}
                </p>
              )}
              <DialogConfirmActions
                closeDialog={closeDialog}
                confirm={deleteProduct}
                cancelText="Cancelar"
                confirmText="Sí, eliminar"
                destructive
              />
            </div>
          )}
    </AppDialog>
  );
}
