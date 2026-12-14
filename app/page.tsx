// Importa el componente de imágenes de Next.js para mostrar imágenes optimizadas.
import Image from "next/image";

// Importa el componente de formulario de inicio de sesión.
import LoginForm from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      {/* Muestra la imagen de fondo con un efecto de desenfoque y escala de grises. */}
      <Image
        src="/login-background.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover grayscale blur-sm"
      />
      {/* Muestra una capa de color negro con opacidad del 75% para mejorar la legibilidad del formulario. */}
      <div className="absolute inset-0 bg-black/75" />
      <div className="flex w-full max-w-sm flex-col gap-6 z-10">
        <LoginForm />
      </div>
    </main>
  );
}
