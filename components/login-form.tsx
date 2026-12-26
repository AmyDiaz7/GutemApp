// Utiliza la directiva "use client" para indicar que este componente se ejecuta en el cliente y puede usar hooks de React.
"use client";

// Permite cambiar de pantalla sin recargar la aplicación.
import { useRouter } from "next/navigation";

// Combina las clases de estilo base con las que recibe el formulario.
import { cn } from "cn";

// Muestra el logo usando el componente de imágenes de Next.js.
import Image from "next/image";

// Importa los componentes de la interfaz de usuario (ShadCN) para crear el formulario.
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

// Crea y exporta el formulario de inicio de sesión.
export default function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Evita que el envío recargue la página.
    event.preventDefault();

    // Comprueba los campos obligatorios y el formato del correo antes de continuar.
    if (!event.currentTarget.checkValidity()) return;

    // Continúa al panel tras la validación del navegador; aquí no se comprueba la identidad.
    router.push("/dashboard");
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="m-1">
            <div className="flex items-center gap-2 font-medium justify-center">
              {/* Prioriza la carga del logo porque aparece en la pantalla inicial. */}
              <Image
                src="/logo.png"
                alt="Logo Gutemberto"
                width={80}
                height={80}
                preload
                className="size-10 object-contain -my-8 -ml-3 -mr-1"
              />
              <span className="text-xl font-bold text-primary">Gutemberto</span>
            </div>
          </CardTitle>
          <CardDescription>
            Inicia sesion con tu usuario para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Correo</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ejemplo@gutembero.com"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Contraserña</FieldLabel>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                />
              </Field>
              <Field>
                <Button type="submit" className="cursor-pointer">
                  Ingresar
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
