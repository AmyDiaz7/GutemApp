// Importa el componente SectionCards desde la carpeta components
import { SectionCards } from "@/components/section-cards";
// Importa el componente de la gráfica de área interactiva
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { BackToTopButton } from "@/components/back-to-top-button";

// Crea y exporta el componente principal de la página de inicio (Home)
export default function Home() {
  return (
    <div className="@container/main flex flex-1 flex-col gap-2">
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        {/* Llama al componente SectionCards, que muestra las tarjetas */}
        <SectionCards />
        <div className="px-4 lg:px-6">
          {/* Llama al componente de la gráfica interactiva */}
          <ChartAreaInteractive />
        </div>
      </div>
      <BackToTopButton />
    </div>
  );
}
