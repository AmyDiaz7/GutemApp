"use client";

import { Package } from "lucide-react";

import { ProductCatalog } from "@/components/productos/product-catalog";
import { ProductDialog } from "@/components/productos/product-dialog";
import { ProductPageActions } from "@/components/productos/product-page-actions";
import { ProductSummary } from "@/components/productos/product-summary";

// Centraliza el estado del inventario y los cálculos que usan los componentes.
import { useProductInventory } from "@/hooks/use-product-inventory";

// Organiza la pantalla y conecta los datos del inventario con sus componentes.
export default function ProductosPage() {

  // Obtiene los datos del inventario y las props y acciones para el catálogo, el diálogo y los botones.
  const {
    products,
    availableCount,
    lowStockCount,
    showScrollTop,
    catalogProps,
    dialogProps,
    openCreate,
  } = useProductInventory();

  return (

    // Aumenta el espacio inferior cuando aparece el botón fijo para volver al catálogo.
    <main
      className={`flex flex-1 flex-col gap-6 px-4 pt-4 md:px-6 lg:px-8 ${
        showScrollTop ? "pb-32" : "pb-20"
      }`}
    >
      <header>
        <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="size-4" aria-hidden="true" />
          Inventario
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Administra el catálogo y el inventario de tu ferretería.
        </p>
      </header>

      {/* Resume el total del catálogo y cuántos productos están disponibles o tienen poco stock. */}
      <ProductSummary
        productCount={products.length}
        availableCount={availableCount}
        lowStockCount={lowStockCount}
      />

      {/* Pasa al catálogo los filtros, el orden, la paginación y las acciones que preparó el hook. */}
      <ProductCatalog {...catalogProps} />

      {/* Mantiene los botones fijos; la referencia indica al botón de regreso dónde desplazarse. */}
      <ProductPageActions
        showScrollTop={showScrollTop}
        catalogTitleRef={catalogProps.catalogTitleRef}
        onCreate={openCreate}
      />

      {/* Muestra el diálogo solo si hay una acción activa: ver, crear, editar o eliminar. */}
      {dialogProps && <ProductDialog {...dialogProps} />}
    </main>
  );
}
