"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
// Importa la función usePathname de Next.js para obtener la ruta actual
import { usePathname } from "next/navigation";

import { type LucideIcon } from "lucide-react";

import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
  }[];
}) {
  // Obtiene la ruta actual
  const pathname = usePathname();
  // Obtiene el estado del menú lateral y la función para cerrarlo en dispositivos móviles
  const { isMobile, setOpenMobile } = useSidebar();
  // Mantiene la ruta anterior para detectar cambios en la navegación
  const previousPathname = useRef(pathname);

  // Cierra el menú lateral en dispositivos móviles cuando la ruta cambia
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      if (isMobile) setOpenMobile(false);
    }
  }, [pathname, isMobile, setOpenMobile]);

  return (
    <SidebarGroup>
      <SidebarMenu>
        {/* Itera sobre los elementos de navegación y crea un elemento de menú para cada uno */}
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.url}
              tooltip={item.title}
            >
              <Link href={item.url}>
                {item.icon && <item.icon />}
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
