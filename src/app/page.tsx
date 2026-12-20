"use client";

import { useState } from "react";
import {
  FileSpreadsheet,
  Sparkles,
  Clock,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Users,
  BarChart3,
  ArrowRight,
  BookOpen,
  Award,
  Layers,
  MessageSquareText,
  TrendingUp,
  FileText,
} from "lucide-react";
import Navbar from "@/components/Navbar";

const SAMPLE_SUBJECTS = [
  {
    subject: "Mathematics",
    mark: 84,
    sym: "A",
    classAvg: 62,
    remark: "Excellent grasp",
  },
  {
    subject: "English Language",
    mark: 76,
    sym: "B",
    classAvg: 65,
    remark: "Consistent work",
  },
  {
    subject: "siSwati",
    mark: 81,
    sym: "A",
    classAvg: 71,
    remark: "Strong composition",
  },
  {
    subject: "Physical Science",
    mark: 72,
    sym: "B",
    classAvg: 58,
    remark: "Good lab effort",
  },
  {
    subject: "Geography",
    mark: 79,
    sym: "B",
    classAvg: 64,
    remark: "Active participant",
  },
];

const GRADE_DISTRIBUTION = [
  { grade: "A", count: 9, color: "bg-primary", width: "21%" },
  { grade: "B", count: 16, color: "bg-accent", width: "38%" },
  { grade: "C", count: 11, color: "bg-chart-3", width: "26%" },
  { grade: "D", count: 4, color: "bg-chart-4", width: "10%" },
  { grade: "F", count: 2, color: "bg-destructive", width: "5%" },
];

const COPY_RIGHTYEAR = new Date().getFullYear();

export default function LandingPage() {
  const [previewTab, setPreviewTab] = useState<"report" | "analytics">(
    "report",
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20 selection:text-primary transition-colors duration-200">
      {/* Navigation */}
      <Navbar />
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-[700px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute top-40 right-0 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-foreground shadow-xs">
                <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
                Built for Eswatini Primary &amp; High Schools
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                Stop spending weekends writing{" "}
                <span className="text-primary">report cards.</span>
              </h1>

              <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg lg:mx-0">
                <strong>sifundvo-pro</strong> offloads the heavy lifting of
                end-of-term reporting. Enter marks once—automatically calculate
                totals, class positions, pass/fail symbols, teacher comments,
                and print-ready PDF report cards in minutes.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <a
                  href="/register"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:opacity-95 transition-opacity"
                >
                  Create School Account
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-xs hover:bg-muted transition-colors"
                >
                  See How It Works
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-3 text-xs text-muted-foreground font-mono">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  ECP / EPC / JCE / EGCSE Ready
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Instant Class Analytics
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  A4 Print-Ready PDFs
                </span>
              </div>
            </div>

            {/* Interactive Preview Card: Toggle between Report Card & Class Analytics */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xl">
                {/* Switcher Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4 mb-4">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                      Interactive Preview • Form 3B
                    </p>
                    <h3 className="text-base font-bold text-foreground">
                      Term 3, 2026 Reporting Workspace
                    </h3>
                  </div>

                  {/* Tab Pills */}
                  <div className="inline-flex rounded-lg border border-border bg-background p-1 self-start sm:self-auto">
                    <button
                      onClick={() => setPreviewTab("report")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        previewTab === "report"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Report Card
                    </button>
                    <button
                      onClick={() => setPreviewTab("analytics")}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        previewTab === "analytics"
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      Class Analytics
                    </button>
                  </div>
                </div>

                {previewTab === "report" ? (
                  <div className="space-y-4">
                    {/* Learner Info Row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg bg-sidebar p-3 border border-border/60">
                      <div>
                        <p className="text-[11px] text-muted-foreground">
                          Learner
                        </p>
                        <p className="text-sm font-semibold text-foreground">
                          Thandeka Dlamini
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground">
                          Attendance
                        </p>
                        <p className="font-mono text-sm font-medium text-foreground">
                          58 / 60 days
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground">
                          Average
                        </p>
                        <p className="font-mono text-sm font-bold text-primary">
                          78.4%
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-muted-foreground">
                          Position
                        </p>
                        <p className="font-mono text-sm font-bold text-foreground">
                          3 / 42
                        </p>
                      </div>
                    </div>

                    {/* Subject Table with Class Avg comparison */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-border text-[11px] font-mono uppercase text-muted-foreground">
                            <th className="pb-2">Subject</th>
                            <th className="pb-2 text-right">Mark</th>
                            <th className="pb-2 text-right hidden sm:table-cell">
                              Class Avg
                            </th>
                            <th className="pb-2 text-center">Sym</th>
                            <th className="pb-2 hidden sm:table-cell">
                              Remark
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60 text-foreground">
                          {SAMPLE_SUBJECTS.map((row) => (
                            <tr
                              key={row.subject}
                              className="hover:bg-muted/40 transition-colors"
                            >
                              <td className="py-2.5 font-medium">
                                {row.subject}
                              </td>
                              <td className="py-2.5 text-right font-mono font-semibold">
                                {row.mark}%
                              </td>
                              <td className="py-2.5 text-right font-mono text-xs text-muted-foreground hidden sm:table-cell">
                                {row.classAvg}%
                              </td>
                              <td className="py-2.5 text-center">
                                <span
                                  className={`inline-block w-6 rounded px-1 py-0.5 text-xs font-bold ${
                                    row.sym === "A"
                                      ? "bg-primary/15 text-primary"
                                      : "bg-accent/15 text-accent"
                                  }`}
                                >
                                  {row.sym}
                                </span>
                              </td>
                              <td className="py-2.5 hidden sm:table-cell text-xs text-muted-foreground">
                                {row.remark}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Generated Comment Box */}
                    <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
                      <p className="text-[11px] font-mono font-semibold text-primary uppercase mb-1 flex items-center gap-1.5">
                        <MessageSquareText className="h-3.5 w-3.5" />
                        Auto-Suggested Class Teacher Comment
                      </p>
                      <p className="text-xs text-foreground/90 leading-relaxed">
                        &ldquo;Thandeka performed above the class average in
                        every subject this term. Keep up the sharp focus in
                        Mathematics and siSwati to reach the top of Form
                        3B.&rdquo;
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Quick KPI Strip */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg border border-border/60 bg-sidebar p-3 text-center">
                        <p className="text-[11px] text-muted-foreground">
                          Pass Rate
                        </p>
                        <p className="font-mono text-2xl font-extrabold text-primary">
                          95.2%
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          40 / 42 learners
                        </p>
                      </div>
                      <div className="rounded-lg border border-border/60 bg-sidebar p-3 text-center">
                        <p className="text-[11px] text-muted-foreground">
                          Class Mean
                        </p>
                        <p className="font-mono text-2xl font-extrabold text-foreground">
                          64.8%
                        </p>
                        <p className="text-[10px] text-accent font-medium">
                          +3.1% vs Term 2
                        </p>
                      </div>
                      <div className="rounded-lg border border-border/60 bg-sidebar p-3 text-center">
                        <p className="text-[11px] text-muted-foreground">
                          Top Subject
                        </p>
                        <p className="font-mono text-lg font-extrabold text-foreground mt-1">
                          siSwati
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          71% mean
                        </p>
                      </div>
                    </div>

                    {/* Visual Symbol Distribution */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-medium text-foreground">
                        <span>Overall Symbol Distribution (42 Learners)</span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          Term 3
                        </span>
                      </div>
                      <div className="space-y-2">
                        {GRADE_DISTRIBUTION.map((item) => (
                          <div
                            key={item.grade}
                            className="flex items-center gap-3"
                          >
                            <span className="w-5 font-mono text-xs font-bold text-foreground">
                              {item.grade}
                            </span>
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                              <div
                                className={`h-full rounded-full ${item.color} transition-all duration-500`}
                                style={{ width: item.width }}
                              />
                            </div>
                            <span className="w-16 text-right font-mono text-xs text-muted-foreground">
                              {item.count} ({item.width})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actionable Insight Callout */}
                    <div className="rounded-lg border border-accent/30 bg-accent/10 p-3 flex items-start gap-2.5">
                      <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                      <p className="text-xs text-foreground/90 leading-relaxed">
                        <strong>HoD Insight:</strong> 2 learners need
                        intervention in Physical Science before final exams.
                        Export their remedial list with one click.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats / Workload Relief Banner */}
      <section className="border-y border-border bg-card py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
            <div>
              <p className="font-mono text-3xl font-extrabold text-primary">
                85%
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Less time spent tallying marks
              </p>
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-primary">
                0
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Manual calculation errors
              </p>
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-primary">
                1-Click
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Batch PDF report generation
              </p>
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-primary">
                100%
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Custom school letterhead &amp; logo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Built to take reporting stress off teachers&apos; desks
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              No more late nights with calculators, Excel formulas that break,
              or rewriting the same comments 45 times.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: FileSpreadsheet,
                title: "Spreadsheet-Fast Mark Entry",
                desc: "Type marks just like Excel—or paste directly from your existing mark sheet. Auto-saves every keystroke.",
              },
              {
                icon: BarChart3,
                title: "Instant Ranking & Averages",
                desc: "Class totals, subject averages, weighted test/exam splits, and learner positions recalculate automatically.",
              },
              {
                icon: MessageSquareText,
                title: "Smart Comment Bank",
                desc: "Generate thoughtful, individualized teacher and principal comments based on each learner's performance band.",
              },
              {
                icon: Printer,
                title: "Print-Ready A4 PDFs",
                desc: "Download a single class bundle with your school crest, motto, signature lines, and term dates neatly formatted.",
              },
              {
                icon: Layers,
                title: "Head Teacher Approval Flow",
                desc: "Subject teachers submit marks, class teachers verify attendance, and principals sign off before printing.",
              },
              {
                icon: ShieldCheck,
                title: "Secure Term Archives",
                desc: "Every past term is safely stored so you can pull up a learner's historical progress in seconds.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group rounded-lg border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-border bg-sidebar/70 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              From raw marks to printed reports in 3 steps
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Designed so any teacher can use it comfortably on day one—no IT
              training required.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Set up classes & subjects",
                desc: "Import your learner roster once. Choose your school's grading scale, pass mark rules, and test/exam weighting.",
                icon: Users,
              },
              {
                step: "02",
                title: "Teachers enter marks",
                desc: "Each subject teacher logs in and enters marks only for their assigned subjects. Totals and positions update live.",
                icon: Clock,
              },
              {
                step: "03",
                title: "Print & hand out reports",
                desc: "Generate clean, uniform report cards for the entire stream in one click, ready for stamping and parent collection.",
                icon: Award,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-xl font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curriculum Compatibility */}
      <section id="curriculum" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-8 sm:p-10 shadow-md">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  Tailored for Eswatini
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Supports every grading rule your school uses
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Whether you run a primary school in Manzini, a high school in
                  Hhohho, or a combined school in Lubombo or Shiselweni,{" "}
                  <strong>sifundvo-pro</strong> adapts to your exact report card
                  rules.
                </p>
              </div>
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {[
                  "English Pass Rules",
                  "Best 6 / Best 7 Totals",
                  "Custom Symbol Ranges",
                  "Attendance & Conduct",
                  "Opening & Closing Dates",
                  "Promotion / Repeat Status",
                ].map((rule) => (
                  <div
                    key={rule}
                    className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                    {rule}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-xl sm:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Give your teachers their weekends back this term.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-primary-foreground/85">
              Set up your school in under 10 minutes and experience the calmest
              end-of-term closing you&apos;ve ever had.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="/register"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-card px-6 py-3 text-sm font-semibold text-primary shadow-md hover:opacity-95 transition-opacity"
              >
                Create School Account
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/demo"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md border border-primary-foreground/30 bg-primary-foreground/10 px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-foreground/20 transition-colors"
              >
                Request Live Demo
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-foreground">
              sifundvo<span className="text-primary">-pro</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {COPY_RIGHTYEAR} sifundvo-pro. Built with care for educators
            in Eswatini.
          </p>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <a href="#features" className="hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-foreground">
              How It Works
            </a>
            <a href="/privacy" className="hover:text-foreground">
              Privacy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
