import { TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Crea y exporta la sección de tarjetas con información resumida del dashboard.
export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Ventas del mes</CardDescription>
          <CardTitle className="col-span-2 text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            $18.450.000
          </CardTitle>
          <CardAction className="row-span-1">
            <Badge variant="outline">
              <TrendingUp />
              +8,2%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="mt-auto min-h-11 gap-2 border-t border-border/60 pt-3 text-sm text-muted-foreground">
          <span
            className="size-1.5 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>+8,2% respecto al mes anterior</span>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Pedidos este mes</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            128
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <TrendingUp />
              +12
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="mt-auto min-h-11 gap-2 border-t border-border/60 pt-3 text-sm text-muted-foreground">
          <span
            className="size-1.5 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>+12 pedidos respecto al mes anterior</span>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Pedidos pendientes</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            14
          </CardTitle>
        </CardHeader>
        <CardFooter className="mt-auto min-h-11 gap-2 border-t border-border/60 pt-3 text-sm text-muted-foreground">
          <span
            className="size-1.5 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>Requieren seguimiento</span>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Productos agotados</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            3
          </CardTitle>
        </CardHeader>
        <CardFooter className="mt-auto min-h-11 gap-2 border-t border-border/60 pt-3 text-sm text-muted-foreground">
          <span
            className="size-1.5 shrink-0 rounded-full bg-primary"
            aria-hidden="true"
          />
          <span>Requieren reposición</span>
        </CardFooter>
      </Card>
    </div>
  );
}
