// src/app/(dashboard)/dashboard/layout.tsx
"use client";

import Link from "next/link";

import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarFooter,
} from "@/components/ui/sidebar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen flex bg-background">
        {/* Provider para manejar todo el Sidebar */}
        <SidebarProvider>
          {/* Sidebar principal */}
          <Sidebar className="bg-sidebar text-sidebar-foreground">
            <SidebarHeader>
              <h1 className="font-semibold text-lg px-2">Mi Dashboard</h1>
            </SidebarHeader>

            <SidebarSeparator />

            <SidebarContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>Inicio</SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton>Dashboard</SidebarMenuButton>
                </SidebarMenuItem>

                <Link href="/dashboard/usuarios">
                  <SidebarMenuItem>
                    <SidebarMenuButton>Usuarios</SidebarMenuButton>
                  </SidebarMenuItem>
                </Link>

                <SidebarMenuItem>
                  <SidebarMenuButton>Configuración</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarContent>

            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>Cerrar Sesión</SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>

          {/* Contenido principal */}
          <SidebarInset>
            <div className="p-4 flex items-center gap-4 border-b">
              {/* Botón para abrir/cerrar el sidebar */}
              <SidebarTrigger />
              <h2 className="text-xl font-semibold">Panel Principal</h2>
            </div>

            {/* Aquí se renderiza lo que tengas en page.tsx */}
            <div className="p-6">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </body>
    </html>
  );
}
