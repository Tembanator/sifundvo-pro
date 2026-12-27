import React from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import SidebarFocal from "@/components/focal/sidebar/SidebarFocal";
import HeaderFocal from "@/components/focal/header/HeaderFocal";

export default function FocalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground font-sans">
        <SidebarFocal />
        <SidebarInset className="flex flex-1 flex-col min-w-0">
          <HeaderFocal />
          <div className="flex-1 min-w-0">{children}</div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
