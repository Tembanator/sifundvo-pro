import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileSpreadsheet, GraduationCap, Settings, Users } from "lucide-react";

type ConfigurationStatusItem = {
  id: string;
  label: string;
  detail: string;
  href: string;
  status: "configured" | "action_needed";
};

const SETTINGS_STATUSES: ConfigurationStatusItem[] = [
  {
    id: "cfg-1",
    label: "School Settings",
    detail: "Logo, term dates & principal signature set",
    href: "/focal/school-settings",
    status: "configured",
  },
  {
    id: "cfg-2",
    label: "Assessments Settings",
    detail: "CA 40% / Exam 60% weighting active",
    href: "/focal/assessment-settings",
    status: "configured",
  },
  {
    id: "cfg-3",
    label: "Progression Criteria",
    detail: "Pass mark & English rule configured",
    href: "/focal/progression-criteria",
    status: "configured",
  },
  {
    id: "cfg-4",
    label: "Report Settings",
    detail: "A4 layout & comment bands enabled",
    href: "/focal/report-settings",
    status: "configured",
  },
  {
    id: "cfg-5",
    label: "Teacher Subject Allocation",
    detail: "3 subjects still unassigned in Form 2",
    href: "/focal/subject-allocation",
    status: "action_needed",
  },
  {
    id: "cfg-6",
    label: "Scoresheets per Assessment",
    detail: "Term 3 Exam scoresheets generated",
    href: "/focal/scoresheets",
    status: "configured",
  },
];

export default function KpisFocal() {
  const configuredCount = SETTINGS_STATUSES.filter(
    (s) => s.status === "configured",
  ).length;

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">
            Learners Enrolled
          </CardTitle>
          <GraduationCap className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="font-mono text-2xl font-extrabold">165</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Across 4 active class streams
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">
            Teachers &amp; Subjects
          </CardTitle>
          <Users className="h-4 w-4 text-accent" />
        </CardHeader>
        <CardContent>
          <p className="font-mono text-2xl font-extrabold text-accent">
            18 / 12
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Active teachers / subjects
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">
            Mark Submissions
          </CardTitle>
          <FileSpreadsheet className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <p className="font-mono text-2xl font-extrabold text-primary">
            28 / 32
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Scoresheets submitted (87.5%)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-xs font-medium text-muted-foreground">
            Settings Ready
          </CardTitle>
          <Settings className="h-4 w-4 text-chart-3" />
        </CardHeader>
        <CardContent>
          <p className="font-mono text-2xl font-extrabold">
            {configuredCount} / {SETTINGS_STATUSES.length}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Core rules &amp; allocations set
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
