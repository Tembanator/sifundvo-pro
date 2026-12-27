"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardCheck,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Curriculum = "OBE" | "CBE";
type SubmissionStatus = "Completed" | "In Progress" | "Not Started";

type StandaloneAssessment = {
  id: string;
  name: string;
  maxScore: number;
  dueDate: string;
};

type TeacherOption = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
};

type ObeAllocation = {
  id: string;
  allocationCode: string;
  subjectName: string;
  teacherId: string;
  className: string;
  streamName: string;
  totalLearners: number;
};

type ObeSubmissionRecord = {
  assessmentId: string;
  allocationId: string;
  submittedCount: number;
  lastUpdated: string | null;
};

type CbeStrandAllocation = {
  id: string;
  term: string;
  className: string;
  streamName: string;
  subjectName: string;
  strandName: string;
  teacherId: string;
  submittedCount: number;
  totalLearners: number;
  lastUpdated: string | null;
};

type SortKey =
  | "subjectName"
  | "strandName"
  | "teacherName"
  | "className"
  | "streamName"
  | "progress"
  | "status"
  | "lastUpdated";

type SortDirection = "asc" | "desc";

type SortState = {
  key: SortKey;
  direction: SortDirection;
};

type UnifiedRow = {
  id: string;
  allocationCode?: string;
  subjectName: string;
  strandName?: string;
  teacherName: string;
  className: string;
  streamName: string;
  submittedCount: number;
  totalLearners: number;
  percentage: number;
  status: SubmissionStatus;
  lastUpdated: string;
};

// Standalone OBE assessments — not linked to any subject, teacher, stream, or class
const OBE_ASSESSMENTS: StandaloneAssessment[] = [
  { id: "obe-asm-1", name: "Test 1", maxScore: 50, dueDate: "2026-02-20" },
  { id: "obe-asm-2", name: "Test 2", maxScore: 50, dueDate: "2026-03-13" },
  {
    id: "obe-asm-3",
    name: "Mid-Term Exam",
    maxScore: 100,
    dueDate: "2026-03-27",
  },
  {
    id: "obe-asm-4",
    name: "End of Term Exam",
    maxScore: 100,
    dueDate: "2026-04-17",
  },
];

const CBE_TERMS = ["Term 1, 2026", "Term 2, 2026", "Term 3, 2026"];
const CLASS_OPTIONS = ["Form 1", "Form 2", "Form 3", "Form 4", "Form 5"];
const STREAM_OPTIONS = ["Stream A", "Stream B", "Stream C"];
const STATUS_OPTIONS: SubmissionStatus[] = [
  "Completed",
  "In Progress",
  "Not Started",
];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const TEACHERS: TeacherOption[] = [
  {
    id: "tch-1",
    lastName: "Dlamini",
    firstName: "Themba",
    middleName: "Sandile",
  },
  { id: "tch-2", lastName: "Ndlovu", firstName: "Fikile", middleName: "Jane" },
  { id: "tch-3", lastName: "Maziya", firstName: "Sibusiso" },
  {
    id: "tch-4",
    lastName: "Shabalala",
    firstName: "Nomcebo",
    middleName: "Lindiwe",
  },
];

const OBE_ALLOCATIONS: ObeAllocation[] = [
  {
    id: "obe-a1",
    allocationCode: "ALLOC-101",
    subjectName: "Mathematics",
    teacherId: "tch-1",
    className: "Form 1",
    streamName: "Stream A",
    totalLearners: 32,
  },
  {
    id: "obe-a2",
    allocationCode: "ALLOC-102",
    subjectName: "ICT",
    teacherId: "tch-1",
    className: "Form 2",
    streamName: "Stream A",
    totalLearners: 28,
  },
  {
    id: "obe-a3",
    allocationCode: "ALLOC-103",
    subjectName: "English Language",
    teacherId: "tch-2",
    className: "Form 1",
    streamName: "Stream A",
    totalLearners: 32,
  },
  {
    id: "obe-a4",
    allocationCode: "ALLOC-104",
    subjectName: "siSwati",
    teacherId: "tch-3",
    className: "Form 1",
    streamName: "Stream B",
    totalLearners: 30,
  },
  {
    id: "obe-a5",
    allocationCode: "ALLOC-105",
    subjectName: "Physical Science",
    teacherId: "tch-4",
    className: "Form 3",
    streamName: "Stream A",
    totalLearners: 26,
  },
  {
    id: "obe-a6",
    allocationCode: "ALLOC-106",
    subjectName: "Biology",
    teacherId: "tch-2",
    className: "Form 2",
    streamName: "Stream B",
    totalLearners: 29,
  },
];

const OBE_SUBMISSIONS: ObeSubmissionRecord[] = [
  // Test 1
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a1",
    submittedCount: 32,
    lastUpdated: "2026-02-18 14:22",
  },
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a2",
    submittedCount: 19,
    lastUpdated: "2026-02-19 09:10",
  },
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a3",
    submittedCount: 32,
    lastUpdated: "2026-02-17 16:45",
  },
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a4",
    submittedCount: 0,
    lastUpdated: null,
  },
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a5",
    submittedCount: 12,
    lastUpdated: "2026-02-19 11:30",
  },
  {
    assessmentId: "obe-asm-1",
    allocationId: "obe-a6",
    submittedCount: 29,
    lastUpdated: "2026-02-18 08:15",
  },
  // Test 2
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a1",
    submittedCount: 10,
    lastUpdated: "2026-03-10 10:05",
  },
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a2",
    submittedCount: 0,
    lastUpdated: null,
  },
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a3",
    submittedCount: 32,
    lastUpdated: "2026-03-11 15:40",
  },
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a4",
    submittedCount: 15,
    lastUpdated: "2026-03-12 09:00",
  },
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a5",
    submittedCount: 0,
    lastUpdated: null,
  },
  {
    assessmentId: "obe-asm-2",
    allocationId: "obe-a6",
    submittedCount: 20,
    lastUpdated: "2026-03-12 13:20",
  },
];

const CBE_ALLOCATIONS: CbeStrandAllocation[] = [
  {
    id: "cbe-1",
    term: "Term 1, 2026",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    strandName: "Number & Operations",
    teacherId: "tch-1",
    submittedCount: 32,
    totalLearners: 32,
    lastUpdated: "2026-02-20 15:10",
  },
  {
    id: "cbe-2",
    term: "Term 1, 2026",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    strandName: "Algebra & Patterns",
    teacherId: "tch-1",
    submittedCount: 24,
    totalLearners: 32,
    lastUpdated: "2026-02-22 10:45",
  },
  {
    id: "cbe-3",
    term: "Term 1, 2026",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "English Language",
    strandName: "Reading & Comprehension",
    teacherId: "tch-2",
    submittedCount: 32,
    totalLearners: 32,
    lastUpdated: "2026-02-19 13:05",
  },
  {
    id: "cbe-4",
    term: "Term 1, 2026",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "siSwati",
    strandName: "Oral Communication",
    teacherId: "tch-3",
    submittedCount: 0,
    totalLearners: 30,
    lastUpdated: null,
  },
  {
    id: "cbe-5",
    term: "Term 1, 2026",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "Biology",
    strandName: "Cellular Systems",
    teacherId: "tch-2",
    submittedCount: 18,
    totalLearners: 28,
    lastUpdated: "2026-02-25 09:30",
  },
  {
    id: "cbe-6",
    term: "Term 2, 2026",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    strandName: "Geometry & Measurement",
    teacherId: "tch-1",
    submittedCount: 12,
    totalLearners: 32,
    lastUpdated: "2026-06-05 11:20",
  },
];

function formatPersonName(person: {
  lastName: string;
  firstName: string;
  middleName?: string;
}): string {
  return [
    person.lastName.trim(),
    person.firstName.trim(),
    person.middleName?.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

function getSubmissionStatus(
  submitted: number,
  total: number,
): SubmissionStatus {
  if (total <= 0 || submitted <= 0) return "Not Started";
  if (submitted >= total) return "Completed";
  return "In Progress";
}

export default function MarkSubmissionPage() {
  const [curriculum, setCurriculum] = useState<Curriculum | "">("");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStream, setFilterStream] = useState<string>("all");
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortState, setSortState] = useState<SortState>({
    key: "subjectName",
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const teacherMap = useMemo(() => {
    const map = new Map<string, TeacherOption>();
    for (const t of TEACHERS) map.set(t.id, t);
    return map;
  }, []);

  const selectedObeAssessment = useMemo(
    () => OBE_ASSESSMENTS.find((a) => a.id === selectedAssessmentId) ?? null,
    [selectedAssessmentId],
  );

  const isContextReady = useMemo(() => {
    if (curriculum === "OBE") return Boolean(selectedAssessmentId);
    if (curriculum === "CBE") return Boolean(selectedClass && selectedTerm);
    return false;
  }, [curriculum, selectedAssessmentId, selectedClass, selectedTerm]);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleCurriculumChange = (next: Curriculum) => {
    setCurriculum(next);
    setSelectedAssessmentId("");
    setSelectedClass("");
    setSelectedTerm("");
    setSearchQuery("");
    setFilterStream("all");
    setFilterSubject("all");
    setFilterStatus("all");
    setSortState({ key: "subjectName", direction: "asc" });
    setCurrentPage(1);
  };

  const baseRows = useMemo<UnifiedRow[]>(() => {
    if (!isContextReady) return [];

    if (curriculum === "OBE" && selectedObeAssessment) {
      const subMap = new Map<string, ObeSubmissionRecord>();
      for (const s of OBE_SUBMISSIONS) {
        if (s.assessmentId === selectedObeAssessment.id) {
          subMap.set(s.allocationId, s);
        }
      }

      return OBE_ALLOCATIONS.map((alloc) => {
        const record = subMap.get(alloc.id);
        const submittedCount = record?.submittedCount ?? 0;
        const percentage =
          alloc.totalLearners > 0
            ? Math.min(
                100,
                Math.round((submittedCount / alloc.totalLearners) * 100),
              )
            : 0;
        const teacher = teacherMap.get(alloc.teacherId);

        return {
          id: alloc.id,
          allocationCode: alloc.allocationCode,
          subjectName: alloc.subjectName,
          teacherName: teacher ? formatPersonName(teacher) : "Unknown Teacher",
          className: alloc.className,
          streamName: alloc.streamName,
          submittedCount,
          totalLearners: alloc.totalLearners,
          percentage,
          status: getSubmissionStatus(submittedCount, alloc.totalLearners),
          lastUpdated: record?.lastUpdated ?? "—",
        };
      });
    }

    if (curriculum === "CBE") {
      return CBE_ALLOCATIONS.filter(
        (a) => a.className === selectedClass && a.term === selectedTerm,
      ).map((alloc) => {
        const percentage =
          alloc.totalLearners > 0
            ? Math.min(
                100,
                Math.round((alloc.submittedCount / alloc.totalLearners) * 100),
              )
            : 0;
        const teacher = teacherMap.get(alloc.teacherId);

        return {
          id: alloc.id,
          subjectName: alloc.subjectName,
          strandName: alloc.strandName,
          teacherName: teacher ? formatPersonName(teacher) : "Unknown Teacher",
          className: alloc.className,
          streamName: alloc.streamName,
          submittedCount: alloc.submittedCount,
          totalLearners: alloc.totalLearners,
          percentage,
          status: getSubmissionStatus(
            alloc.submittedCount,
            alloc.totalLearners,
          ),
          lastUpdated: alloc.lastUpdated ?? "—",
        };
      });
    }

    return [];
  }, [
    curriculum,
    isContextReady,
    selectedObeAssessment,
    selectedClass,
    selectedTerm,
    teacherMap,
  ]);

  const subjectOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of baseRows) set.add(r.subjectName);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [baseRows]);

  const summaryStats = useMemo(() => {
    const total = baseRows.length;
    const completed = baseRows.filter((r) => r.status === "Completed").length;
    const inProgress = baseRows.filter(
      (r) => r.status === "In Progress",
    ).length;
    const notStarted = baseRows.filter(
      (r) => r.status === "Not Started",
    ).length;
    const totalSubmitted = baseRows.reduce(
      (sum, r) => sum + r.submittedCount,
      0,
    );
    const totalExpected = baseRows.reduce((sum, r) => sum + r.totalLearners, 0);
    const overallPct =
      totalExpected > 0
        ? Math.round((totalSubmitted / totalExpected) * 100)
        : 0;

    return {
      total,
      completed,
      inProgress,
      notStarted,
      totalSubmitted,
      totalExpected,
      overallPct,
    };
  }, [baseRows]);

  const handleSort = (key: SortKey) => {
    setSortState((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    filterStream !== "all" ||
    filterSubject !== "all" ||
    filterStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStream("all");
    setFilterSubject("all");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = baseRows.filter((row) => {
      if (filterStream !== "all" && row.streamName !== filterStream)
        return false;
      if (filterSubject !== "all" && row.subjectName !== filterSubject)
        return false;
      if (filterStatus !== "all" && row.status !== filterStatus) return false;
      if (q) {
        const hay =
          `${row.subjectName} ${row.strandName ?? ""} ${row.teacherName} ${row.className} ${row.streamName} ${row.allocationCode ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortState.key === "progress") {
        cmp = a.percentage - b.percentage;
      } else if (sortState.key === "strandName") {
        cmp = (a.strandName ?? "").localeCompare(
          b.strandName ?? "",
          undefined,
          {
            sensitivity: "base",
          },
        );
      } else {
        cmp = a[sortState.key].localeCompare(b[sortState.key], undefined, {
          sensitivity: "base",
        });
      }
      return sortState.direction === "asc" ? cmp : -cmp;
    });
  }, [
    baseRows,
    searchQuery,
    filterStream,
    filterSubject,
    filterStatus,
    sortState,
  ]);

  const totalFiltered = filteredAndSortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedRows = filteredAndSortedRows.slice(
    startIndex,
    startIndex + pageSize,
  );

  const renderSortIcon = (key: SortKey) => {
    if (sortState.key !== key) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />;
    }
    return sortState.direction === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-primary" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-primary" />
    );
  };

  const handleDownloadCsv = () => {
    if (!isContextReady) return;
    const isCbe = curriculum === "CBE";

    const headers = isCbe
      ? [
          "Curriculum",
          "Term",
          "Class",
          "Stream",
          "Subject",
          "Strand",
          "Teacher",
          "Submitted",
          "Total Learners",
          "Progress (%)",
          "Status",
          "Last Updated",
        ]
      : [
          "Curriculum",
          "Assessment",
          "Allocation Code",
          "Subject",
          "Teacher",
          "Class",
          "Stream",
          "Submitted",
          "Total Learners",
          "Progress (%)",
          "Status",
          "Last Updated",
        ];

    const rows = filteredAndSortedRows.map((r) =>
      isCbe
        ? [
            "CBE",
            selectedTerm,
            r.className,
            r.streamName,
            r.subjectName,
            r.strandName ?? "",
            r.teacherName,
            String(r.submittedCount),
            String(r.totalLearners),
            `${r.percentage}%`,
            r.status,
            r.lastUpdated,
          ]
            .map(escapeCsvCell)
            .join(",")
        : [
            "OBE",
            selectedObeAssessment?.name ?? "",
            r.allocationCode ?? "",
            r.subjectName,
            r.teacherName,
            r.className,
            r.streamName,
            String(r.submittedCount),
            String(r.totalLearners),
            `${r.percentage}%`,
            r.status,
            r.lastUpdated,
          ]
            .map(escapeCsvCell)
            .join(","),
    );

    const csv =
      "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const slug = isCbe
      ? `cbe-${selectedClass}-${selectedTerm}`
      : `obe-${selectedObeAssessment?.name ?? "assessment"}`;
    link.href = url;
    link.download = `mark-submissions-${slug.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice("Downloaded mark submission status report (CSV).");
  };

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Assessments &amp; Tracking
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Mark Submission Status
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose CBE or OBE first, then select the required scope to monitor
            mark submission progress and download the table.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          {curriculum && (
            <Badge variant="outline" className="font-mono text-xs gap-1">
              <ClipboardCheck className="h-3.5 w-3.5 text-primary" />
              {curriculum}
            </Badge>
          )}
        </div>
      </div>

      {/* Step 1 & 2: Curriculum + Mode-Specific Scope */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4 text-primary" />
            Select Curriculum &amp; Scope
          </CardTitle>
          <CardDescription>
            {curriculum === "OBE"
              ? "OBE assessments are standalone and not linked to any subject, teacher, stream, or class."
              : curriculum === "CBE"
                ? "Select both Class and Term to view CBE mark submission progress across subjects and strands."
                : "Select CBE or OBE first to reveal the next required filters."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Curriculum Selector */}
            <div className="space-y-1.5">
              <label htmlFor="curriculumSelect" className="text-sm font-medium">
                Curriculum
              </label>
              <Select
                value={curriculum}
                onValueChange={(val) => {
                  if (val === "OBE" || val === "CBE") {
                    handleCurriculumChange(val);
                  }
                }}
              >
                <SelectTrigger id="curriculumSelect" className="w-full">
                  <SelectValue placeholder="Choose CBE or OBE..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OBE">
                    OBE (Outcome-Based Education)
                  </SelectItem>
                  <SelectItem value="CBE">
                    CBE (Competency-Based Education)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* OBE: Standalone Assessment Selector */}
            {curriculum === "OBE" && (
              <div className="space-y-1.5">
                <label
                  htmlFor="obeAssessmentSelect"
                  className="text-sm font-medium"
                >
                  Assessment
                </label>
                <Select
                  value={selectedAssessmentId}
                  onValueChange={(val) => {
                    if (val) {
                      setSelectedAssessmentId(val);
                      setCurrentPage(1);
                    }
                  }}
                >
                  <SelectTrigger id="obeAssessmentSelect" className="w-full">
                    <SelectValue placeholder="Choose assessment (e.g. Test 1)..." />
                  </SelectTrigger>
                  <SelectContent>
                    {OBE_ASSESSMENTS.map((asm) => (
                      <SelectItem key={asm.id} value={asm.id}>
                        {asm.name} (Due {asm.dueDate})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* CBE: Class & Term Selectors */}
            {curriculum === "CBE" && (
              <>
                <div className="space-y-1.5">
                  <label
                    htmlFor="cbeClassSelect"
                    className="text-sm font-medium"
                  >
                    Class
                  </label>
                  <Select
                    value={selectedClass}
                    onValueChange={(val) => {
                      if (val) {
                        setSelectedClass(val);
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger id="cbeClassSelect" className="w-full">
                      <SelectValue placeholder="Choose class..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASS_OPTIONS.map((cls) => (
                        <SelectItem key={cls} value={cls}>
                          {cls}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cbeTermSelect"
                    className="text-sm font-medium"
                  >
                    Term
                  </label>
                  <Select
                    value={selectedTerm}
                    onValueChange={(val) => {
                      if (val) {
                        setSelectedTerm(val);
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger id="cbeTermSelect" className="w-full">
                      <SelectValue placeholder="Choose term..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CBE_TERMS.map((term) => (
                        <SelectItem key={term} value={term}>
                          {term}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Gated Empty State */}
      {!isContextReady ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center space-y-2">
            <ClipboardCheck className="h-10 w-10 text-muted-foreground/60 mx-auto" />
            <h2 className="text-base font-semibold">
              {!curriculum
                ? "Select CBE or OBE to begin"
                : curriculum === "OBE"
                  ? "Select an assessment to view OBE submissions"
                  : "Select both Class and Term to view CBE submissions"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {curriculum === "OBE"
                ? "Choose a standalone assessment such as Test 1 to see submission progress per allocation."
                : curriculum === "CBE"
                  ? "Choose a class and term to see mark submission progress across subjects and strands."
                  : "Start by choosing OBE or CBE above."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Overall Progress
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summaryStats.overallPct}%
                </p>
                <p className="text-xs text-muted-foreground font-mono">
                  {summaryStats.totalSubmitted} / {summaryStats.totalExpected}{" "}
                  submissions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />{" "}
                  Completed
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summaryStats.completed}
                </p>
                <p className="text-xs text-muted-foreground">
                  of {summaryStats.total} rows
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-500" /> In Progress
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summaryStats.inProgress}
                </p>
                <p className="text-xs text-muted-foreground">
                  partial submissions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 text-destructive" /> Not
                  Started
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summaryStats.notStarted}
                </p>
                <p className="text-xs text-muted-foreground">
                  no marks submitted
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Submission Status Table */}
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ClipboardCheck className="h-4 w-4 text-primary" />
                    {curriculum === "OBE"
                      ? `OBE Mark Submissions — ${selectedObeAssessment?.name}`
                      : `CBE Mark Submissions — ${selectedClass} (${selectedTerm})`}
                  </CardTitle>
                  <CardDescription>
                    {curriculum === "OBE"
                      ? "Progress per allocation (subject, teacher, class, stream, and allocation code)."
                      : "Progress across subjects, strands, teachers, classes, and streams."}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <Badge variant="outline" className="font-mono text-xs">
                    Showing {filteredAndSortedRows.length} of {baseRows.length}
                  </Badge>
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetFilters}
                      className="h-8 px-2.5 text-xs"
                    >
                      Reset Filters
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadCsv}
                    className="gap-1.5"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Download CSV
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleExportPdf}
                    className="gap-1.5"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Export PDF
                  </Button>
                </div>
              </div>

              {/* Table Filters */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
                <div className="space-y-1.5">
                  <label
                    htmlFor="subSearch"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Search
                  </label>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="subSearch"
                      placeholder="Subject, strand, teacher..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="pl-8"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="subSubjectFilter"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Subject
                  </label>
                  <Select
                    value={filterSubject}
                    onValueChange={(val) => {
                      if (val) {
                        setFilterSubject(val);
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger id="subSubjectFilter" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      {subjectOptions.map((subj) => (
                        <SelectItem key={subj} value={subj}>
                          {subj}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="subStreamFilter"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Stream
                  </label>
                  <Select
                    value={filterStream}
                    onValueChange={(val) => {
                      if (val) {
                        setFilterStream(val);
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger id="subStreamFilter" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Streams</SelectItem>
                      {STREAM_OPTIONS.map((str) => (
                        <SelectItem key={str} value={str}>
                          {str}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="subStatusFilter"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Status
                  </label>
                  <Select
                    value={filterStatus}
                    onValueChange={(val) => {
                      if (val) {
                        setFilterStatus(val);
                        setCurrentPage(1);
                      }
                    }}
                  >
                    <SelectTrigger id="subStatusFilter" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {STATUS_OPTIONS.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6">
                      <button
                        type="button"
                        onClick={() => handleSort("subjectName")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Subject {renderSortIcon("subjectName")}
                      </button>
                    </TableHead>
                    {curriculum === "CBE" && (
                      <TableHead>
                        <button
                          type="button"
                          onClick={() => handleSort("strandName")}
                          className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                        >
                          Strand {renderSortIcon("strandName")}
                        </button>
                      </TableHead>
                    )}
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("teacherName")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Teacher {renderSortIcon("teacherName")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("className")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Class &amp; Stream {renderSortIcon("className")}
                      </button>
                    </TableHead>
                    <TableHead className="min-w-[180px]">
                      <button
                        type="button"
                        onClick={() => handleSort("progress")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Progress {renderSortIcon("progress")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Status {renderSortIcon("status")}
                      </button>
                    </TableHead>
                    <TableHead className="pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort("lastUpdated")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Last Updated {renderSortIcon("lastUpdated")}
                      </button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={curriculum === "CBE" ? 7 : 6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No records match the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="pl-6">
                          <div className="font-semibold">{row.subjectName}</div>
                          {row.allocationCode && (
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {row.allocationCode}
                            </div>
                          )}
                        </TableCell>
                        {curriculum === "CBE" && (
                          <TableCell className="text-sm">
                            {row.strandName}
                          </TableCell>
                        )}
                        <TableCell>{row.teacherName}</TableCell>
                        <TableCell>
                          <div className="text-sm">{row.className}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {row.streamName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span>
                                {row.submittedCount} / {row.totalLearners}
                              </span>
                              <span className="font-semibold">
                                {row.percentage}%
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  row.status === "Completed"
                                    ? "bg-primary"
                                    : row.status === "In Progress"
                                      ? "bg-amber-500"
                                      : "bg-muted-foreground/30"
                                }`}
                                style={{ width: `${row.percentage}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              row.status === "Completed"
                                ? "default"
                                : row.status === "In Progress"
                                  ? "outline"
                                  : "secondary"
                            }
                            className="text-[11px]"
                          >
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="pr-6 text-right font-mono text-xs text-muted-foreground">
                          {row.lastUpdated}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* Pagination Footer */}
              {totalFiltered > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border px-6 py-4 print:hidden">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      Showing{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {startIndex + 1}
                      </span>{" "}
                      -{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {Math.min(startIndex + pageSize, totalFiltered)}
                      </span>{" "}
                      of{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {totalFiltered}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <label htmlFor="subPageSizeSelect" className="text-xs">
                        Rows per page:
                      </label>
                      <Select
                        value={String(pageSize)}
                        onValueChange={(val) => {
                          if (val) {
                            setPageSize(Number(val));
                            setCurrentPage(1);
                          }
                        }}
                      >
                        <SelectTrigger
                          id="subPageSizeSelect"
                          className="h-8 w-20 font-mono text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAGE_SIZE_OPTIONS.map((size) => (
                            <SelectItem
                              key={size}
                              value={String(size)}
                              className="font-mono text-xs"
                            >
                              {size}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safeCurrentPage <= 1}
                      className="gap-1"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Previous
                    </Button>
                    {Array.from(
                      { length: totalPages },
                      (_, idx) => idx + 1,
                    ).map((pageNum) => (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={
                          pageNum === safeCurrentPage ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className="h-8 w-8 p-0 font-mono text-xs"
                      >
                        {pageNum}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={safeCurrentPage >= totalPages}
                      className="gap-1"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}
