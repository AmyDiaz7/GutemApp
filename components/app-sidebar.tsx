"use client";
import * as React from "react";
import { Box, LayoutDashboard, ClipboardList } from "lucide-react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";

// Guarda los datos de ejemplo que muestran el usuario y las rutas disponibles.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Productos",
      url: "/productos",
      icon: Box,
    },
    {
      title: "Pedidos",
      url: "/pedidos",
      icon: ClipboardList,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="relative flex h-8 items-center">
          <span className="pl-3 pt-2 min-w-0 overflow-hidden whitespace-nowrap font-bold transition-opacity duration-200 ease-in-out group-data-[collapsible=icon]:opacity-0 motion-reduce:transition-none">
            Gutemberto
          </span>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-bold opacity-0 transition-opacity duration-200 ease-in-out group-data-[collapsible=icon]:opacity-100 motion-reduce:transition-none"
          >
            G
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
