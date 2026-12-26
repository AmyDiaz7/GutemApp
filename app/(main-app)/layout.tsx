import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";
import {
  // Provee datos a la aplicación y mantiene sincronizado el almacenamiento local con el estado de React.
  AppDataProvider,
  AppDataStorageNotice,
} from "@/components/app-data-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppDataProvider>
      <TooltipProvider>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <AppHeader />
            <AppDataStorageNotice />
            {children}
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </AppDataProvider>
  );
}
