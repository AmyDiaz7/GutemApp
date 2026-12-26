import { ClipboardList, Clock3, DollarSign } from "lucide-react";

import { SummaryCard } from "@/components/summary-card";
import { copFormatter, numberFormatter } from "@/lib/formatters";

type OrderSummaryProps = {
  orderCount: number;
  pendingCount: number;
  deliveredCount: number;
  salesTotal: number;
};

// Resume los pedidos activos, los pendientes, los entregados y el valor registrado.
export function OrderSummary({
  orderCount,
  pendingCount,
  deliveredCount,
  salesTotal,
}: OrderSummaryProps) {
  return (
    <section
      aria-label="Resumen de pedidos"
      className="grid gap-4 sm:grid-cols-3"
    >
      <SummaryCard
        title="Pedidos registrados"
        value={numberFormatter.format(orderCount)}
        detail={`${numberFormatter.format(deliveredCount)} entregados`}
        icon={<ClipboardList className="size-5" />}
        color="bg-sky-100 text-sky-700"
      />
      <SummaryCard
        title="Pendientes"
        value={numberFormatter.format(pendingCount)}
        detail="Requieren seguimiento"
        icon={<Clock3 className="size-5" />}
        color="bg-amber-100 text-amber-800"
      />
      <SummaryCard
        title="Valor de pedidos"
        value={copFormatter.format(salesTotal)}
        detail="Pedidos no cancelados"
        icon={<DollarSign className="size-5" />}
        color="bg-violet-100 text-violet-700"
      />
    </section>
  );
}
