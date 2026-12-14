// Indica que este archivo se ejecuta en el navegador para poder usar hooks de React.
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import type { ProductCatalogProps } from "@/components/productos/product-catalog";
import type { ProductDialogProps } from "@/components/productos/product-dialog";
import data from "@/lib/mock-data/data.json";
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

const initialProducts: Product[] = data.productos;

// Centraliza el estado, los filtros, la paginación y las acciones del inventario de productos.
export function useProductInventory() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [sortColumn, setSortColumn] = useState<SortColumn>("nombre");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [dialog, setDialog] = useState<DialogMode>(null);

  // Controla el cierre progresivo del diálogo para dar tiempo a su animación.
  const [isDialogClosing, setIsDialogClosing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<Product>(blankProduct);
  const [formError, setFormError] = useState("");

  // Guarda una referencia al título del catálogo para detectar cuándo sale de la vista al hacer scroll.
  const catalogTitleRef = useRef<HTMLDivElement>(null);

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

  // Calcula las páginas disponibles y evita quedar en una página inexistente si cambian los filtros.
  const pageCount = Math.max(1, Math.ceil(sortedProducts.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = sortedProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const availableCount = products.filter(
    (product) => product.estado === "disponible",
  ).length;
  const lowStockCount = products.filter(isLowStock).length;
  const firstItem = sortedProducts.length
    ? (currentPage - 1) * pageSize + 1
    : 0;
  const lastItem = Math.min(currentPage * pageSize, sortedProducts.length);
  const hasFilters =
    selectedCategories.length > 0 || selectedStatuses.length > 0;

  // Espera 200 ms antes de ocultar el diálogo para que alcance a terminar su animación de cierre.
  useEffect(() => {
    if (!isDialogClosing) return;

    const timeoutId = window.setTimeout(() => {
      setDialog(null);
      setIsDialogClosing(false);
    }, 200);

    return () => window.clearTimeout(timeoutId);
  }, [isDialogClosing]);

  // Escucha el desplazamiento de la página y muestra el botón de volver arriba cuando el título desaparece.
  useEffect(() => {
    function updateScrollButton() {
      const title = catalogTitleRef.current;
      setShowScrollTop(Boolean(title && title.getBoundingClientRect().top < 0));
    }

    window.addEventListener("scroll", updateScrollButton, { passive: true });
    updateScrollButton();

    return () => window.removeEventListener("scroll", updateScrollButton);
  }, []);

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
    setDialog("create");
  }

  function openEdit(product: Product) {
    setSelectedProduct(product);
    setForm({ ...product });
    setFormError("");
    setDialog("edit");
  }

  // Cierra el diálogo al instante si el usuario tiene activada la preferencia de reducir animaciones.
  function closeDialog() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDialog(null);
      setIsDialogClosing(false);
    } else {
      setIsDialogClosing(true);
    }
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
    setDialog,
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
