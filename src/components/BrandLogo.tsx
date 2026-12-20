import { BookOpen } from "lucide-react";
import React from "react";

function BrandLogo() {
  return (
    <a href="/" className="flex items-center gap-2.5 group">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
        <BookOpen className="h-5 w-5" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-foreground">
          sifundvo<span className="text-primary">-pro</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Eswatini EdTech
        </span>
      </div>
    </a>
  );
}

export default BrandLogo;
