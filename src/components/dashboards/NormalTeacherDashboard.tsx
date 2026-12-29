"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export type SubjectAllocationSummary = {
  id: string;
  subjectName: string;
  className: string;
  streamName: string;
  learnersCount: number;
  marksEntered: number;
};

type NormalTeacherDashboardProps = {
  teacherName?: string;
  termLabel?: string;
  allocations?: SubjectAllocationSummary[];
};

const DEFAULT_ALLOCATIONS: SubjectAllocationSummary[] = [
  {
    id: "alloc-1",
    subjectName: "Mathematics",
    className: "Form 1",
    streamName: "Stream A",
    learnersCount: 34,
    marksEntered: 34,
  },
  {
    id: "alloc-2",
    subjectName: "ICT",
    className: "Form 2",
    streamName: "Stream B",
    learnersCount: 30,
    marksEntered: 22,
  },
  {
    id: "alloc-3",
    subjectName: "ICT",
    className: "Form 3",
    streamName: "Stream A",
    learnersCount: 28,
    marksEntered: 0,
  },
];

export function NormalTeacherDashboard({
  teacherName = "Dlamini Themba Sandile",
  termLabel = "Term 1",
  allocations = DEFAULT_ALLOCATIONS,
}: NormalTeacherDashboardProps) {
  const totalLearners = allocations.reduce(
    (sum, a) => sum + a.learnersCount,
    0,
  );
  const totalEntered = allocations.reduce((sum, a) => sum + a.marksEntered, 0);
  const completionRate =
    totalLearners > 0 ? Math.round((totalEntered / totalLearners) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Subject Teacher Dashboard • {termLabel}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {teacherName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your assigned subjects and complete learner mark entry for{" "}
            <span className="font-medium text-foreground">{termLabel}</span>.
          </p>
        </div>
        <Link
          href="/teacher/marks"
          className={buttonVariants({ size: "sm", className: "gap-1.5 w-fit" })}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Enter Marks
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-primary" /> Assigned Classes
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {allocations.length}
            </p>
            <p className="text-xs text-muted-foreground">
              across {totalLearners} total learners
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Marks
              Recorded
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {totalEntered} / {totalLearners}
            </p>
            <p className="text-xs text-muted-foreground">
              {completionRate}% completed in {termLabel}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" /> Pending
              Entries
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {Math.max(0, totalLearners - totalEntered)}
            </p>
            <p className="text-xs text-muted-foreground">
              learner scores remaining
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Allocated Subjects */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Subject Allocations</CardTitle>
          <CardDescription>
            Jump directly into mark entry for each assigned class and stream.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {allocations.map((item) => {
            const done = item.marksEntered >= item.learnersCount;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-border p-4 space-y-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">
                      {item.subjectName}
                    </span>
                    <Badge variant={done ? "default" : "secondary"}>
                      {done ? "Complete" : "In Progress"}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">
                    {item.className} • {item.streamName}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
                  <span className="font-mono text-muted-foreground">
                    {item.marksEntered}/{item.learnersCount} entered
                  </span>
                  <Link
                    href="/teacher/marks"
                    className="font-medium text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Open <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
