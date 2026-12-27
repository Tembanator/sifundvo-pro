import { ModeToggle } from "@/components/ModeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Printer } from "lucide-react";
import Link from "next/link";

interface HeaderFocalProps {
  schoolName?: string;
  academicYear?: string | number;
}

export default function HeaderFocal({
  schoolName = "Mater Dolorosa High School",
  academicYear = 2026,
}: HeaderFocalProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <SidebarTrigger />
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-sm font-semibold truncate">{schoolName}</span>
            <span className="text-[11px] text-muted-foreground truncate">
              Focal Teacher Overview
            </span>
          </div>
          <Badge
            variant="outline"
            className="hidden sm:inline-flex font-mono text-[11px] shrink-0"
          >
            {academicYear}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <ModeToggle />
        <Button
          size="sm"
          nativeButton={false}
          render={
            <Link href="/focal/print-reports">
              <Printer className="h-3.5 w-3.5 mr-1.5" />
              Print Reports
            </Link>
          }
        />
      </div>
    </header>
  );
}
