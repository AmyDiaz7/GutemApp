// Utiliza la directiva "use client" para indicar que este componente se ejecuta en el cliente y puede usar hooks de React.
"use client";

// Importa React para guardar la opción elegida y las piezas para dibujar el gráfico.
import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

// Importa los datos del gráfico.
import { chartData } from "@/lib/dashboard-data";

// Importa una función que convierte los valores a pesos colombianos.
import { formatCOP } from "@/lib/formatters";

// Importa una función que indica si la pantalla es pequeña.
import { useIsMobile } from "@/hooks/use-mobile";

// Importa las partes de la tarjeta y el contenedor que organiza el gráfico.
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

// Importa dos formas de elegir el período según el espacio disponible.
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// Relaciona las ventas con el nombre y el color que aparecen en el gráfico.
const chartConfig = {
  ventas: {
    label: "Ventas",
    color: "var(--primary)",
  },
} satisfies ChartConfig;

// Crea y exporta el gráfico junto con sus controles de período.
export function ChartAreaInteractive() {
  // Detecta si la pantalla mide menos de 768 píxeles de ancho.
  const isMobile = useIsMobile();

  // Guarda el período elegido; null significa que todavía no se ha cambiado la opción.
  const [selectedTimeRange, setSelectedTimeRange] = React.useState<
    string | null
  >(null);
  // Elige 7 días en móvil o 90 días en otras pantallas si aún no hay una elección.
  const timeRange = selectedTimeRange ?? (isMobile ? "7d" : "90d");

  // Calcula la fecha inicial y conserva solo las ventas desde esa fecha hasta el final.
  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date);
    // Usa el último día de los datos de ejemplo como punto final del período para el ejemplo.
    const referenceDate = new Date("2024-06-30");
    // Resta los días del período elegido para saber desde qué fecha mostrar ventas.
    let daysToSubtract = 90;
    if (timeRange === "30d") {
      daysToSubtract = 30;
    } else if (timeRange === "7d") {
      daysToSubtract = 7;
    }
    const startDate = new Date(referenceDate);
    startDate.setDate(startDate.getDate() - daysToSubtract);
    // Conserva las fechas iguales o posteriores al inicio y descarta las anteriores.
    return date >= startDate;
  });

  // Presenta la tarjeta con sus controles y el gráfico.
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Ventas Totales</CardTitle>
        <CardDescription>
          {/* Muestra una descripción más completa cuando hay espacio en la tarjeta. */}
          <span className="hidden @[540px]/card:block">
            Ventas de los últimos{" "}
            {timeRange === "90d"
              ? "3 meses"
              : timeRange === "30d"
                ? "30 días"
                : "7 días"}
          </span>
          {/* Usa un texto más corto en tarjetas estrechas para que no se desborde. */}
          <span className="@[540px]/card:hidden">
            Últimos{" "}
            {timeRange === "90d"
              ? "3 meses"
              : timeRange === "30d"
                ? "30 días"
                : "7 días"}
          </span>
        </CardDescription>
        <CardAction>
          {/* Muestra botones para elegir el período en pantallas grandes. */}
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setSelectedTimeRange}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            <ToggleGroupItem value="90d">Últimos 3 meses</ToggleGroupItem>
            <ToggleGroupItem value="30d">Últimos 30 días</ToggleGroupItem>
            <ToggleGroupItem value="7d">Últimos 7 días</ToggleGroupItem>
          </ToggleGroup>
          {/* Muestra una lista para elegir el período en pantallas pequeñas. */}
          <Select value={timeRange} onValueChange={setSelectedTimeRange}>
            <SelectTrigger
              className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Últimos 3 meses" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                Últimos 3 meses
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Últimos 30 días
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Últimos 7 días
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {/* Aplica los colores definidos y adapta el gráfico al espacio disponible. */}
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          {/* Dibuja las ventas usando solo las fechas del período elegido. */}
          <AreaChart data={filteredData}>
            {/* Define un degradado vertical que empieza más fuerte arriba y se desvanece abajo. */}
            <defs>
              <linearGradient id="fillVentas" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-ventas)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-ventas)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            {/* Agrega líneas horizontales para ayudar a comparar los valores. */}
            <CartesianGrid vertical={false} />
            {/* Muestra las fechas abajo y las convierte a un formato corto en español. */}
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                // Agrega una hora a la fecha para que JavaScript la lea en hora local.
                const date = new Date(`${value}T00:00:00`);
                // Escribe el mes abreviado y el día usando el formato de Colombia.
                return date.toLocaleDateString("es-CO", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            {/* Muestra la fecha y el valor en pesos cuando se pasa el cursor por los datos. */}
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  // Utiliza labelFormatter para formatear la etiqueta del tooltip.
                  labelFormatter={(value) => {
                    // Convierte la fecha del dato a hora local para mostrar el día correcto.
                    const date = new Date(`${value}T00:00:00`);

                    // Muestra el mes abreviado y el día como en las etiquetas del eje.
                    return date.toLocaleDateString("es-CO", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  // Utiliza formatter para formatear el valor del tooltip.
                  formatter={(value) => (
                    <>
                      <span className="text-muted-foreground">Ventas</span>
                      {/* Muestra el valor en pesos Colombianos. */}
                      <span className="font-mono font-medium text-foreground tabular-nums">
                        {formatCOP(Number(value))}
                      </span>
                    </>
                  )}
                />
              }
            />
            {/* Dibuja las ventas con una línea curva y rellena debajo usando el degradado. */}
            <Area
              dataKey="ventas"
              type="natural"
              fill="url(#fillVentas)"
              stroke="var(--color-ventas)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
