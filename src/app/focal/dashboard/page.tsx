import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";

import KpisFocal from "@/components/focal/main/kpis/KpisFocal";
import SettingsStatusesContainerFocal from "@/components/focal/main/settings-statuses/SettingsStatusesContainerFocal";

export default function FocalTeacherDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Focal Teacher Control Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            School Setup, Marks &amp; Reporting Status
          </h1>
          <p className="text-sm text-muted-foreground">
            Check configuration statuses, subject allocations, and mark
            submissions before printing report cards.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={
            <Link href="/focal/mark-submissions">
              Mark Submission Status
              <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
            </Link>
          }
        />
      </div>

      {/* KPIs */}
      <KpisFocal />
      {/* Settings Statuses Grid */}
      <SettingsStatusesContainerFocal />
      {/* Class Allocations, Mark Submissions & Report Readiness Table */}
      {/* <ClassesDetailsContainerFocal /> */}
    </main>
  );
}
