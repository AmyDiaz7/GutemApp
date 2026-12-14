import { LogOut } from "lucide-react";
import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Crea y exporta el componente con la información del usuario y el botón de cerrar sesión.
export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  return (
    <SidebarMenu className="pb-2">
      <SidebarMenuItem>
        <div className="flex min-w-0 items-center gap-2 rounded-xl px-3 py-2 transition-[padding] duration-300 ease-in-out motion-reduce:transition-none group-data-[collapsible=icon]:px-0">
          <Avatar className="h-8 w-8 rounded-lg">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback className="rounded-lg">GT</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 max-w-48 flex-1 overflow-hidden whitespace-nowrap text-left text-sm leading-tight opacity-100 transition-[max-width,opacity] duration-300 ease-in-out motion-reduce:transition-none group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:opacity-0">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-xs">{user.email}</span>
          </div>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          aria-label="Cerrar sesión"
          tooltip="Cerrar sesión"
          className="mt-1 h-10 justify-start gap-2 px-3 text-muted-foreground transition-[width,height,padding,gap,color,background-color] duration-300 ease-in-out hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive motion-reduce:transition-none group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0"
        >
          <Link href="/">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center transition-[width,height] duration-300 ease-in-out motion-reduce:transition-none group-data-[collapsible=icon]:h-4 group-data-[collapsible=icon]:w-4">
              <LogOut aria-hidden="true" />
            </span>
            <span className="max-w-36 overflow-hidden whitespace-nowrap opacity-100 transition-[max-width,opacity] duration-300 ease-in-out motion-reduce:transition-none group-data-[collapsible=icon]:max-w-0 group-data-[collapsible=icon]:opacity-0">
              Cerrar sesión
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
