import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Clock, ArrowUpRight } from "lucide-react";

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

export default function SettingsStatusesContainer() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings &amp; Setup Statuses</CardTitle>
        <CardDescription>
          Status of school rules, assessment weights, progression criteria, and
          allocations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SETTINGS_STATUSES.map((item) => {
            const isReady = item.status === "configured";
            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-4 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {item.detail}
                  </p>
                </div>

                {isReady ? (
                  <Badge variant="default" className="shrink-0 gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Set
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="shrink-0 gap-1">
                    <AlertCircle className="h-3 w-3 text-accent" />
                    Action
                  </Badge>
                )}
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
