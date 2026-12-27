"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ScopeFilter = string;

interface DashboardProps {
  // Wire these to your server component / API data
  termLabel?: string;
}

export default function FocalDashboardPage({
  termLabel = "Term 1 · 2026",
}: DashboardProps) {
  const [selectedClass, setSelectedClass] = useState<ScopeFilter>("ALL");
  const [selectedStream, setSelectedStream] = useState<ScopeFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "ready">(
    "all",
  );

  // Replace with your real data hooks/props
  const classOptions = ["Form 1", "Form 2", "Form 3", "Form 4", "Form 5"];
  const streamOptions = ["North", "South", "East", "West"];

  const printReportsHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedClass !== "ALL") params.set("class", selectedClass);
    if (selectedStream !== "ALL") params.set("stream", selectedStream);
    const qs = params.toString();
    return qs ? `/focal/print-reports?${qs}` : "/focal/print-reports";
  }, [selectedClass, selectedStream]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header & Scope Bar */}
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Focal Portal · {termLabel}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Track assessment completion, resolve missing items, and hand off
            ready classes to printing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            value={selectedClass}
            onValueChange={(val) => {
              if (!val) return;
              setSelectedClass(val);
              setSelectedStream("ALL");
            }}
          >
            <SelectTrigger className="w-36" aria-label="Filter by class">
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All classes</SelectItem>
              {classOptions.map((cls) => (
                <SelectItem key={cls} value={cls}>
                  {cls}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedStream}
            disabled={selectedClass === "ALL"}
            onValueChange={(val) => {
              if (val) setSelectedStream(val);
            }}
          >
            <SelectTrigger className="w-36" aria-label="Filter by stream">
              <SelectValue placeholder="All streams" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All streams</SelectItem>
              {streamOptions.map((str) => (
                <SelectItem key={str} value={str}>
                  {str}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Link
            href={printReportsHref}
            className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-95"
          >
            Print Reports
          </Link>
        </div>
      </header>

      {/* KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Learners in Scope"
          value="—"
          hint="Filtered by class & stream"
        />
        <KpiCard
          label="Reports Ready"
          value="—"
          hint="Complete marks & remarks"
        />
        <KpiCard
          label="Pending Actions"
          value="—"
          hint="Click to filter table"
          onClick={() => setStatusFilter("pending")}
        />
        <KpiCard
          label="Last Print Batch"
          value="—"
          hint="View history in Print Reports"
        />
      </section>

      {/* Main Workspace */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border bg-card p-5 lg:col-span-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold">Learner Readiness</h2>
              <p className="text-xs text-muted-foreground">
                Scope: {selectedClass === "ALL" ? "All classes" : selectedClass}
                {selectedStream !== "ALL" ? ` · ${selectedStream}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or admission no..."
                className="h-9 w-56 rounded-md border bg-background px-3 text-sm"
              />
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  if (v === "all" || v === "pending" || v === "ready") {
                    setStatusFilter(v);
                  }
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            Connect your learner readiness rows here, with a per-row link to{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
              /focal/print-reports?learnerId=...
            </code>
            .
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border bg-card p-5">
            <h2 className="text-base font-semibold">Action Queue</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span>Missing subject scores</span>
                <span className="font-medium">—</span>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span>Unsigned class remarks</span>
                <span className="font-medium">—</span>
              </li>
              <li className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                <span>Draft transcripts</span>
                <span className="font-medium">—</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border bg-card p-5">
            <h2 className="text-base font-semibold">Quick Links</h2>
            <div className="mt-3 grid gap-2 text-sm">
              <Link
                href="/focal/print-reports"
                className="rounded-lg border px-3 py-2 hover:bg-muted/50"
              >
                Batch &amp; Individual Print Reports
              </Link>
              <Link
                href="/focal"
                className="rounded-lg border px-3 py-2 hover:bg-muted/50"
              >
                Focal Hub Overview
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  onClick,
}: {
  label: string;
  value: string;
  hint: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border bg-card p-4 text-left transition hover:border-foreground/25"
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </button>
  );
}
