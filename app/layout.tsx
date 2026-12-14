// Importa los tipos necesarios para la metadata de la aplicación
import type { Metadata } from "next";
// Importa las fuentes de Google que se utilizarán en la aplicación
import { Geist, Geist_Mono, Inter } from "next/font/google";
// Importa los estilos globales de Shadcn UI y Tailwind CSS
import "./globals.css";
// Importa la función de utilidad para unir clases CSS
import { cn } from "@/lib/utils";

// Define las fuentes que se utilizarán en la aplicación y sus variables CSS
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Define la metadata de la aplicación, incluyendo el título y la descripción
export const metadata: Metadata = {
  title: "GutemApp",
  description: "Gestion de inventario y pedidos",
};

// Define el layout raíz de la aplicación que se utiliza para envolver todas las páginas y componentes.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
