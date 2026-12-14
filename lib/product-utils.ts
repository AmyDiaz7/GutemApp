// Define la estructura que debe tener cada producto en la aplicación.
export type Product = {
  sku: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  estado: string;
};

// Limita las columnas por las que se puede ordenar la tabla.
export type SortColumn = "nombre" | "categoria" | "precio" | "stock" | "estado";

// Indica qué acción está activa en el diálogo; null significa que está cerrado.
export type DialogMode = "view" | "create" | "edit" | "delete" | null;

// Convierte el valor interno de cada estado en el texto que se muestra al usuario.
export const statusNames: Record<string, string> = {
  disponible: "Disponible",
  agotado: "Agotado",
  descontinuado: "Descontinuado",
};

// Asocia cada estado con el grupo de estilos visuales que le corresponde.
export const statusColors: Record<string, string> = {
  disponible: "border-emerald-200 bg-emerald-50 text-emerald-700",
  agotado: "border-red-200 bg-red-50 text-red-700",
  descontinuado: "border-slate-200 bg-slate-100 text-slate-600",
};

// Establece los valores iniciales para crear un producto nuevo.
export const blankProduct: Product = {
  sku: "",
  nombre: "",
  categoria: "Tornillos",
  precio: 0,
  stock: 0,
  estado: "disponible",
};

// Fija el límite de unidades a partir del cual el inventario se considera bajo.
export const stockBajo = 4000;

// Comprueba si el inventario es bajo y descarta los productos que tienen 0 unidades.
export function isLowStock(product: Product) {
  return product.stock > 0 && product.stock <= stockBajo;
}

// Genera el siguiente código SKU tomando el número más alto existente y sumándole 1.
export function getNextSku(products: Product[]) {
  const highestNumber = products.reduce((highest, product) => {
    // Extrae el número después del guion o usa 0 si el formato no tiene esa parte.
    const skuNumber = Number(product.sku.split("-")[1] || 0);
    return Math.max(highest, skuNumber);
  }, 0);

  // Rellena el número con ceros a la izquierda para mantener al menos tres dígitos.
  return `TOR-${String(highestNumber + 1).padStart(3, "0")}`;
}

// Calcula qué páginas mostrar en la paginación y dónde insertar puntos suspensivos.
export function getPageNumbers(
  currentPage: number,
  pageCount: number,
): Array<number | "ellipsis"> {
  // Muestra todas las páginas seguidas cuando hay 5 o menos en total.
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  // Mantiene las primeras cuatro páginas y la última cuando el usuario está cerca del inicio.
  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis", pageCount];
  }

  // Mantiene la primera página y las últimas cuatro cuando el usuario está cerca del final.
  if (currentPage >= pageCount - 2) {
    return [
      1,
      "ellipsis",
      pageCount - 3,
      pageCount - 2,
      pageCount - 1,
      pageCount,
    ];
  }

  // Muestra la página actual junto a sus vecinas, además de la primera y la última, en páginas intermedias.
  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    pageCount,
  ];
}
