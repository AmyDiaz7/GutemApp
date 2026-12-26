// Indica que este archivo se ejecuta en el navegador para poder usar hooks de React.
"use client";

import { useState, type FormEvent } from "react";

import { useCatalogPagination } from "@/hooks/use-catalog-pagination";
import { useCatalogScrollTop } from "@/hooks/use-catalog-scroll-top";
import { useDialogTransition } from "@/hooks/use-dialog-transition";
import type { ProductCatalogProps } from "@/components/productos/product-catalog";
import type { ProductDialogProps } from "@/components/productos/product-dialog";
import { useAppData } from "@/components/app-data-provider";
// Importa los formateadores de moneda y número para mostrar los valores de manera legible.
import { copFormatter, numberFormatter } from "@/lib/formatters";
// Importa funciones y tipos relacionados con los productos, como crear un producto en blanco, obtener el siguiente SKU, verificar si hay stock bajo, y los nombres y colores de estado.
import {
  blankProduct,
  getNextSku,
  isLowStock,
  statusColors,
  statusNames,
  type DialogMode,
  type Product,
  type SortColumn,
} from "@/lib/product-utils";

// Centraliza el estado, los filtros, la paginación y las acciones del inventario de productos.
export function useProductInventory() {
  const { appData, setProducts } = useAppData();
  const products = appData.products;
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [sortColumn, setSortColumn] = useState<SortColumn>("nombre");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const { catalogTitleRef, showScrollTop } = useCatalogScrollTop();
  const {
    dialog,
    isDialogClosing,
    openDialog,
    closeDialog: closeAnimatedDialog,
  } = useDialogTransition<Exclude<DialogMode, null>>();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Product>(blankProduct);
  const [formError, setFormError] = useState("");

  // Obtiene las categorías y estados sin duplicados usando Set y los ordena alfabéticamente.
  const categories = [
    ...new Set(products.map((product) => product.categoria)),
  ].sort();
  const statuses = [
    ...new Set(products.map((product) => product.estado)),
  ].sort();
  const searchText = search.trim().toLocaleLowerCase("es");

  // Filtra los productos que coinciden con la búsqueda y con las categorías o estados seleccionados.
  const matchingProducts = products.filter((product) => {
    const matchesSearch =
      !searchText ||
      [product.sku, product.nombre, product.categoria].some((value) =>
        value.toLocaleLowerCase("es").includes(searchText),
      );

    // Combina la búsqueda y ambos filtros; cada filtro acepta cualquiera de sus opciones seleccionadas.
    const matchesCategory =
      selectedCategories.length === 0 ||
      selectedCategories.includes(product.categoria);
    const matchesStatus =
      selectedStatuses.length === 0 ||
      selectedStatuses.includes(product.estado);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Crea una copia para ordenar sin modificar la lista original, comparando números o texto en español.
  const sortedProducts = [...matchingProducts].sort((first, second) => {
    const firstValue = first[sortColumn];
    const secondValue = second[sortColumn];
    let result: number;

    if (typeof firstValue === "number" && typeof secondValue === "number") {
      result = firstValue - secondValue;
    } else {
      result = String(firstValue).localeCompare(String(secondValue), "es", {
        numeric: true,
        sensitivity: "base",
      });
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
  } = useCatalogPagination(sortedProducts.length);
  const visibleProducts = sortedProducts.slice(
    startIndex,
    endIndex,
  );
  const availableCount = products.filter(
    (product) => product.estado === "disponible",
  ).length;
  const lowStockCount = products.filter(isLowStock).length;
  const hasFilters =
    selectedCategories.length > 0 || selectedStatuses.length > 0;

  function clearFilters() {
    setSelectedCategories([]);
    setSelectedStatuses([]);
    setPage(1);
  }

  function resetSort() {
    setSortColumn("nombre");
    setSortDirection("asc");
    setPage(1);
  }

  // Invierte el orden si se elige la misma columna; si cambia de columna, empieza en orden ascendente.
  function changeSort(column: SortColumn) {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
    setPage(1);
  }

  // Prepara un formulario vacío con el siguiente código SKU disponible para crear un producto.
  function openCreate() {
    setSelectedProduct(null);
    setForm({ ...blankProduct, sku: getNextSku(products) });
    setFormError("");
    openDialog("create");
  }

  function openEdit(product: Product) {
    setSelectedProduct(product);
    setForm({ ...product });
    setFormError("");
    openDialog("edit");
  }

  // Cierra el diálogo al instante si el usuario tiene activada la preferencia de reducir animaciones.
  function closeDialog() {
    closeAnimatedDialog();
    setFormError("");
  }

  // Evita recargar la página y verifica que el código SKU no exista ya en otro producto.
  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sku = form.sku.trim().toUpperCase();
    const duplicateSku = products.some(
      (product) =>
        product.sku.toUpperCase() === sku &&
        product.sku !== selectedProduct?.sku,
    );

    if (duplicateSku) {
      setFormError("Ya existe un producto con ese código SKU.");
      return;
    }

    const savedProduct = {
      ...form,
      sku,
      nombre: form.nombre.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
    };

    // Reemplaza el producto editado o agrega el nuevo al principio de la lista.
    if (dialog === "edit" && selectedProduct) {
      setProducts(
        products.map((product) =>
          product.sku === selectedProduct.sku ? savedProduct : product,
        ),
      );
    } else {
      setProducts([savedProduct, ...products]);
    }

    setPage(1);
    closeDialog();
  }

  function deleteProduct() {
    if (!selectedProduct) return;

    // Conserva productos que ya aparecen en pedidos para no romper el historial.
    const hasOrderHistory = appData.orders.some((order) =>
      order.detalles.some((item) => item.producto === selectedProduct.sku),
    );

    if (hasOrderHistory) {
      setFormError(
        "No se puede eliminar este producto porque aparece en el historial de pedidos.",
      );
      return;
    }

    setProducts(
      products.filter((product) => product.sku !== selectedProduct.sku),
    );
    closeDialog();
  }

  // Agrupa los datos y funciones que necesita el catálogo para pasarlos juntos como propiedades.
  const catalogProps: ProductCatalogProps = {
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
    currency: copFormatter,
    number: numberFormatter,
    statusNames,
    statusColors,
    setSelectedProduct,
    openDialog,
    openEdit,
  };

  // Prepara las propiedades del diálogo solo cuando está abierto; si no, devuelve null.
  const dialogProps: ProductDialogProps | null = dialog
    ? {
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
        currency: copFormatter,
        number: numberFormatter,
      }
    : null;

  return {
    products,
    availableCount,
    lowStockCount,
    showScrollTop,
    catalogProps,
    dialogProps,
    openCreate,
  };
}
