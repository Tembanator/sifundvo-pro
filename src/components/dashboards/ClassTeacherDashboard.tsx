"use client";

import React from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserX,
  CalendarOff,
  ClipboardCheck,
  FileText,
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

type ClassTeacherDashboardProps = {
  teacherName?: string;
  assignedClass?: string;
  assignedStream?: string;
  termLabel?: string;
  totalLearners?: number;
  activeLearners?: number;
  inactiveLearners?: number;
  totalAbsentDays?: number;
};

export function ClassTeacherDashboard({
  teacherName = "Dlamini Themba Sandile",
  assignedClass = "Form 1",
  assignedStream = "Stream A",
  termLabel = "Term 1",
  totalLearners = 32,
  activeLearners = 30,
  inactiveLearners = 2,
  totalAbsentDays = 14,
}: ClassTeacherDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Class Teacher Dashboard • {assignedClass} {assignedStream}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {assignedClass} — {assignedStream} Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Class teacher:{" "}
            <span className="font-medium text-foreground">{teacherName}</span> •
            Tracking roll and {termLabel} attendance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/teacher/duties"
            className={buttonVariants({ size: "sm", className: "gap-1.5" })}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Class Duties &amp; Absent Days
          </Link>
          <Link
            href="/teacher/reports"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "gap-1.5",
            })}
          >
            <FileText className="h-3.5 w-3.5" />
            Report Cards
          </Link>
        </div>
      </div>

      {/* Stream KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" /> Class Roll
            </p>
            <p className="text-2xl font-extrabold font-mono">{totalLearners}</p>
            <p className="text-xs text-muted-foreground">
              {assignedClass} {assignedStream}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-primary" /> Active Learners
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {activeLearners}
            </p>
            <p className="text-xs text-muted-foreground">currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <UserX className="h-3.5 w-3.5 text-muted-foreground" /> Inactive
              Learners
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {inactiveLearners}
            </p>
            <p className="text-xs text-muted-foreground">on leave / inactive</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <CalendarOff className="h-3.5 w-3.5 text-primary" /> Absent Days (
              {termLabel})
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {totalAbsentDays}
            </p>
            <p className="text-xs text-muted-foreground">
              recorded for {termLabel}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Class Teacher Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Class Teacher Actions</CardTitle>
          <CardDescription>
            Scoped strictly to {assignedClass} ({assignedStream}).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">
                Learner Roster &amp; Term Absent Days
              </span>
              <Badge variant="outline" className="font-mono text-xs">
                {termLabel}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Add/edit learners, toggle active status, and enter per-term absent
              days starting at 0.
            </p>
          </div>
          <Link
            href="/teacher/duties"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "gap-1.5 shrink-0",
            })}
          >
            Go to Duties <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
