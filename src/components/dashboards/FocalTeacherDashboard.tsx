"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  CalendarOff,
  FileSpreadsheet,
  FileText,
  ClipboardCheck,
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

type FocalTeacherDashboardProps = {
  teacherName?: string;
  assignedClass?: string;
  assignedStream?: string;
  termLabel?: string;
  totalLearners?: number;
  activeLearners?: number;
  totalAbsentDays?: number;
  subjectsReadyCount?: number;
  totalSubjectsCount?: number;
  reportsGeneratedCount?: number;
};

export function FocalTeacherDashboard({
  teacherName = "Dlamini Themba Sandile",
  assignedClass = "Form 1",
  assignedStream = "Stream A",
  termLabel = "Term 1",
  totalLearners = 32,
  activeLearners = 30,
  totalAbsentDays = 14,
  subjectsReadyCount = 7,
  totalSubjectsCount = 9,
  reportsGeneratedCount = 28,
}: FocalTeacherDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              Focal Teacher Dashboard • {termLabel}
            </p>
            <Badge variant="default" className="gap-1 text-[11px]">
              <ShieldCheck className="h-3 w-3" /> Focal
            </Badge>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {assignedClass} — {assignedStream} Command View
          </h1>
          <p className="text-sm text-muted-foreground">
            Focal teacher:{" "}
            <span className="font-medium text-foreground">{teacherName}</span> •
            Overseeing learner roll, attendance, subject marks, and CBE reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/teacher/duties"
            className={buttonVariants({ size: "sm", className: "gap-1.5" })}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Class Duties
          </Link>
          <Link
            href="/teacher/marks"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "gap-1.5",
            })}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Mark Entry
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

      {/* Focal KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" /> Stream Roll
            </p>
            <p className="text-2xl font-extrabold font-mono">{totalLearners}</p>
            <p className="text-xs text-muted-foreground">
              {activeLearners} active in {assignedClass} {assignedStream}
            </p>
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
              stream total for {termLabel}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <FileSpreadsheet className="h-3.5 w-3.5 text-primary" /> Subject
              Marks Ready
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {subjectsReadyCount} / {totalSubjectsCount}
            </p>
            <p className="text-xs text-muted-foreground">
              subjects submitted for {termLabel}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" /> CBE Reports
              Ready
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {reportsGeneratedCount} / {totalLearners}
            </p>
            <p className="text-xs text-muted-foreground">
              prepared for {assignedClass} {assignedStream}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Focal Responsibilities */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Class Teacher Duties</CardTitle>
            <CardDescription>
              Maintain learner roll, status, and term absent days.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/teacher/duties"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-1.5",
              })}
            >
              Manage Stream <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subject Marks</CardTitle>
            <CardDescription>
              Review and enter subject assessments for the stream.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/teacher/marks"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-1.5",
              })}
            >
              Open Mark Entry <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">CBE Report Cards</CardTitle>
            <CardDescription>
              Compile and print two-page A4 CBE learner reports.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/teacher/reports"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-1.5",
              })}
            >
              View Report Cards <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
