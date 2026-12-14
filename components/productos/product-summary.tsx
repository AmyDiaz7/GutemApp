import { ArrowDown, Boxes, Check } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
// Importa la función que formatea los números a un formato legible con separadores de miles y decimales.
import { numberFormatter } from "@/lib/formatters";
// Importa la constante que define el stock bajo para mostrarlo en la tarjeta correspondiente.
import { stockBajo } from "@/lib/product-utils";

// Define los datos numéricos que recibe el componente desde afuera.
type ProductSummaryProps = {
  productCount: number;
  availableCount: number;
  lowStockCount: number;
};

// Crea y exporta el componente que muestra un resumen del inventario con tres tarjetas: productos en catálogo, disponibles y stock bajo.
export function ProductSummary({
  productCount,
  availableCount,
  lowStockCount,
}: ProductSummaryProps) {
  return (
    <section
      aria-label="Resumen del inventario"
      className="grid gap-4 sm:grid-cols-3"
    >
      {/* Convierte cada cantidad a un formato de número más fácil de leer. */}
      <SummaryCard
        title="Productos en catálogo"
        value={numberFormatter.format(productCount)}
        detail="Referencias registradas"
        icon={<Boxes className="size-5" />}
        color="bg-amber-100 text-amber-800"
      />
      <SummaryCard
        title="Disponibles"
        value={numberFormatter.format(availableCount)}
        detail="Con existencias para la venta"
        icon={<Check className="size-5" />}
        color="bg-emerald-100 text-emerald-700"
      />
      {/* Usa el límite guardado en stockBajo para explicar qué se considera stock bajo. */}
      <SummaryCard
        title="Stock bajo"
        value={numberFormatter.format(lowStockCount)}
        detail={`Hasta ${numberFormatter.format(stockBajo)} unidades`}
        icon={<ArrowDown className="size-5" />}
        color="bg-orange-100 text-orange-700"
      />
    </section>
  );
}

// Crea una tarjeta reutilizable donde icon puede ser cualquier elemento de React.
function SummaryCard({
  title,
  value,
  detail,
  icon,
  color,
}: {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <Card className="rounded-2xl py-0 shadow-sm">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={`rounded-xl p-2.5 ${color}`} aria-hidden="true">
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}
