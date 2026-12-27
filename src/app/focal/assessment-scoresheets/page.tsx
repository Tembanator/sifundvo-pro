"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  ExternalLink,
  X,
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

type ProgressStatus = "Pass" | "Fail" | "Pending";

type Assessment = {
  id: string;
  name: string;
  term: string;
  maxScore: number;
};

type TeacherOption = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
};

type Learner = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  className: string;
  streamName: string;
};

type ClassSubjectAllocation = {
  id: string;
  teacherId: string;
  className: string;
  streamName: string;
  subjectName: string;
  learnerIds: string[];
};

type MarkRecord = {
  assessmentId: string;
  allocationId: string;
  learnerId: string;
  score: number | null;
};

type SortKey =
  | "position"
  | "learnerName"
  | "className"
  | "allocationsCount"
  | "average"
  | "progressStatus"
  | "subject";

type SortDirection = "asc" | "desc";

type SortState = {
  key: SortKey;
  subjectName?: string;
  direction: SortDirection;
};

type LearnerAllocationDetail = {
  allocationId: string;
  subjectName: string;
  streamName: string;
  teacherName: string;
  score: number | null;
};

type ScoresheetRow = {
  learnerId: string;
  learnerName: string;
  className: string;
  streamName: string;
  allocationsCount: number;
  submittedCount: number;
  average: number | null;
  progressStatus: ProgressStatus;
  subjectMarks: Record<string, number | null>;
  allocationDetails: LearnerAllocationDetail[];
  position: number | null;
};

const ASSESSMENTS: Assessment[] = [
  { id: "asm-1", name: "Test 1", term: "Term 1, 2026", maxScore: 50 },
  { id: "asm-2", name: "Test 2", term: "Term 1, 2026", maxScore: 50 },
  { id: "asm-3", name: "Mid-Term Exam", term: "Term 1, 2026", maxScore: 100 },
];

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

const CLASS_OPTIONS = ["Form 1", "Form 2", "Form 3", "Form 4", "Form 5"];
const STREAM_OPTIONS = ["Stream A", "Stream B", "Stream C"];
const PROGRESS_OPTIONS: ProgressStatus[] = ["Pass", "Fail", "Pending"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];
const PASS_THRESHOLD_RATIO = 0.5;

const LEARNERS: Learner[] = [
  {
    id: "lrn-1",
    lastName: "Dlamini",
    firstName: "Sipho",
    middleName: "Mandla",
    className: "Form 1",
    streamName: "Stream A",
  },
  {
    id: "lrn-2",
    lastName: "Nkambule",
    firstName: "Nothando",
    className: "Form 1",
    streamName: "Stream A",
  },
  {
    id: "lrn-3",
    lastName: "Simelane",
    firstName: "Lindiwe",
    middleName: "Grace",
    className: "Form 1",
    streamName: "Stream A",
  },
  {
    id: "lrn-4",
    lastName: "Zwane",
    firstName: "Bongani",
    middleName: "Thabo",
    className: "Form 1",
    streamName: "Stream B",
  },
  {
    id: "lrn-5",
    lastName: "Mamba",
    firstName: "Zanele",
    middleName: "Phiwayinkhosi",
    className: "Form 2",
    streamName: "Stream A",
  },
  {
    id: "lrn-6",
    lastName: "Ndlovu",
    firstName: "Muzi",
    className: "Form 2",
    streamName: "Stream A",
  },
  {
    id: "lrn-7",
    lastName: "Maziya",
    firstName: "Phiwo",
    className: "Form 3",
    streamName: "Stream A",
  },
];

const ALLOCATIONS: ClassSubjectAllocation[] = [
  {
    id: "alloc-f1a-math",
    teacherId: "tch-1",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    learnerIds: ["lrn-1", "lrn-2", "lrn-3"],
  },
  {
    id: "alloc-f1a-eng",
    teacherId: "tch-2",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "English Language",
    learnerIds: ["lrn-1", "lrn-2", "lrn-3"],
  },
  {
    id: "alloc-f1a-ict",
    teacherId: "tch-1",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "ICT",
    learnerIds: ["lrn-1", "lrn-3"],
  },
  {
    id: "alloc-f1b-math",
    teacherId: "tch-1",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "Mathematics",
    learnerIds: ["lrn-4"],
  },
  {
    id: "alloc-f1b-sis",
    teacherId: "tch-3",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "siSwati",
    learnerIds: ["lrn-4"],
  },
  {
    id: "alloc-f2a-bio",
    teacherId: "tch-2",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "Biology",
    learnerIds: ["lrn-5", "lrn-6"],
  },
  {
    id: "alloc-f2a-phy",
    teacherId: "tch-4",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "Physical Science",
    learnerIds: ["lrn-5", "lrn-6"],
  },
  {
    id: "alloc-f3a-math",
    teacherId: "tch-1",
    className: "Form 3",
    streamName: "Stream A",
    subjectName: "Mathematics",
    learnerIds: ["lrn-7"],
  },
];

const MARKS: MarkRecord[] = [
  // Test 1 — Form 1
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-math",
    learnerId: "lrn-1",
    score: 42,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-eng",
    learnerId: "lrn-1",
    score: 38,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-ict",
    learnerId: "lrn-1",
    score: 46,
  },

  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-math",
    learnerId: "lrn-2",
    score: 20,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-eng",
    learnerId: "lrn-2",
    score: 22,
  },

  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-math",
    learnerId: "lrn-3",
    score: null,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-eng",
    learnerId: "lrn-3",
    score: null,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1a-ict",
    learnerId: "lrn-3",
    score: null,
  },

  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1b-math",
    learnerId: "lrn-4",
    score: 42,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f1b-sis",
    learnerId: "lrn-4",
    score: 39,
  },

  // Test 2 — Form 1
  {
    assessmentId: "asm-2",
    allocationId: "alloc-f1a-math",
    learnerId: "lrn-1",
    score: 45,
  },
  {
    assessmentId: "asm-2",
    allocationId: "alloc-f1a-eng",
    learnerId: "lrn-1",
    score: 41,
  },
  {
    assessmentId: "asm-2",
    allocationId: "alloc-f1a-ict",
    learnerId: "lrn-1",
    score: 44,
  },

  {
    assessmentId: "asm-2",
    allocationId: "alloc-f1a-math",
    learnerId: "lrn-2",
    score: 38,
  },
  {
    assessmentId: "asm-2",
    allocationId: "alloc-f1a-eng",
    learnerId: "lrn-2",
    score: 36,
  },

  // Form 2
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f2a-bio",
    learnerId: "lrn-5",
    score: 44,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f2a-phy",
    learnerId: "lrn-5",
    score: 41,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f2a-bio",
    learnerId: "lrn-6",
    score: 21,
  },
  {
    assessmentId: "asm-1",
    allocationId: "alloc-f2a-phy",
    learnerId: "lrn-6",
    score: null,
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

function getProgressStatus(
  average: number | null,
  maxScore: number,
): ProgressStatus {
  if (average === null) return "Pending";
  const passMark = maxScore * PASS_THRESHOLD_RATIO;
  return average >= passMark ? "Pass" : "Fail";
}

export default function AssessmentScoresheetPage() {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeLearnerRow, setActiveLearnerRow] =
    useState<ScoresheetRow | null>(null);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStream, setFilterStream] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortState, setSortState] = useState<SortState>({
    key: "position",
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const isReady = Boolean(selectedAssessmentId && selectedClass);

  const selectedAssessment = useMemo(
    () => ASSESSMENTS.find((a) => a.id === selectedAssessmentId) ?? null,
    [selectedAssessmentId],
  );

  const teacherMap = useMemo(() => {
    const map = new Map<string, TeacherOption>();
    for (const t of TEACHERS) map.set(t.id, t);
    return map;
  }, []);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  // All subjects taken in the selected class
  const classSubjects = useMemo(() => {
    if (!selectedClass) return [];
    const set = new Set<string>();
    for (const alloc of ALLOCATIONS) {
      if (alloc.className === selectedClass) {
        set.add(alloc.subjectName);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [selectedClass]);

  // Lookup map for O(1) mark retrieval
  const marksMap = useMemo(() => {
    const map = new Map<string, number | null>();
    for (const m of MARKS) {
      map.set(`${m.assessmentId}:${m.allocationId}:${m.learnerId}`, m.score);
    }
    return map;
  }, []);

  // Build scoresheet rows with competition ranking (positions)
  const scoresheetRows = useMemo<ScoresheetRow[]>(() => {
    if (!selectedAssessment || !selectedClass) return [];

    const classAllocations = ALLOCATIONS.filter(
      (a) => a.className === selectedClass,
    );
    const classLearners = LEARNERS.filter((l) => l.className === selectedClass);

    const rawRows: ScoresheetRow[] = classLearners.map((learner) => {
      const learnerAllocations = classAllocations.filter((a) =>
        a.learnerIds.includes(learner.id),
      );

      const subjectMarks: Record<string, number | null> = {};
      for (const subj of classSubjects) {
        subjectMarks[subj] = null;
      }

      let submittedCount = 0;
      let scoreSum = 0;

      const allocationDetails: LearnerAllocationDetail[] =
        learnerAllocations.map((alloc) => {
          const key = `${selectedAssessment.id}:${alloc.id}:${learner.id}`;
          const score = marksMap.get(key) ?? null;
          if (score !== null && score !== undefined) {
            subjectMarks[alloc.subjectName] = score;
            submittedCount += 1;
            scoreSum += score;
          }
          const teacher = teacherMap.get(alloc.teacherId);
          return {
            allocationId: alloc.id,
            subjectName: alloc.subjectName,
            streamName: alloc.streamName,
            teacherName: teacher
              ? formatPersonName(teacher)
              : "Unknown Teacher",
            score,
          };
        });

      const allocationsCount = learnerAllocations.length;
      const average =
        submittedCount > 0
          ? Number((scoreSum / submittedCount).toFixed(1))
          : null;
      const progressStatus = getProgressStatus(
        average,
        selectedAssessment.maxScore,
      );

      return {
        learnerId: learner.id,
        learnerName: formatPersonName(learner),
        className: learner.className,
        streamName: learner.streamName,
        allocationsCount,
        submittedCount,
        average,
        progressStatus,
        subjectMarks,
        allocationDetails,
        position: null,
      };
    });

    // Compute competition position by average (descending) without mutating originals
    const positionByLearnerId = new Map<string, number>();
    const ranked = [...rawRows]
      .filter((r) => r.average !== null)
      .sort((a, b) => (b.average ?? -1) - (a.average ?? -1));

    let currentRank = 0;
    let prevAvg: number | null = null;
    for (let i = 0; i < ranked.length; i++) {
      const row = ranked[i];
      if (row.average !== prevAvg) {
        currentRank = i + 1;
        prevAvg = row.average;
      }
      positionByLearnerId.set(row.learnerId, currentRank);
    }

    return rawRows.map((row) => ({
      ...row,
      position: positionByLearnerId.get(row.learnerId) ?? null,
    }));
  }, [selectedAssessment, selectedClass, classSubjects, marksMap, teacherMap]);

  const summary = useMemo(() => {
    const totalLearners = scoresheetRows.length;
    const passed = scoresheetRows.filter(
      (r) => r.progressStatus === "Pass",
    ).length;
    const failed = scoresheetRows.filter(
      (r) => r.progressStatus === "Fail",
    ).length;
    const averages = scoresheetRows
      .map((r) => r.average)
      .filter((v): v is number => v !== null);
    const classAverage =
      averages.length > 0
        ? (averages.reduce((sum, v) => sum + v, 0) / averages.length).toFixed(1)
        : "—";
    return { totalLearners, passed, failed, classAverage };
  }, [scoresheetRows]);

  const handleSort = (key: SortKey, subjectName?: string) => {
    setSortState((prev) => {
      const isSame = prev.key === key && prev.subjectName === subjectName;
      if (isSame) {
        return {
          key,
          subjectName,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      const defaultDir: SortDirection =
        key === "average" || key === "subject" ? "desc" : "asc";
      return { key, subjectName, direction: defaultDir };
    });
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    filterStream !== "all" ||
    filterStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStream("all");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const filteredAndSortedRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = scoresheetRows.filter((row) => {
      if (filterStream !== "all" && row.streamName !== filterStream)
        return false;
      if (filterStatus !== "all" && row.progressStatus !== filterStatus)
        return false;
      if (q && !row.learnerName.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortState.key === "position") {
        const posA = a.position ?? Number.MAX_SAFE_INTEGER;
        const posB = b.position ?? Number.MAX_SAFE_INTEGER;
        cmp = posA - posB;
      } else if (sortState.key === "allocationsCount") {
        cmp = a.allocationsCount - b.allocationsCount;
      } else if (sortState.key === "average") {
        const avgA = a.average ?? -1;
        const avgB = b.average ?? -1;
        cmp = avgA - avgB;
      } else if (sortState.key === "subject" && sortState.subjectName) {
        const valA = a.subjectMarks[sortState.subjectName] ?? -1;
        const valB = b.subjectMarks[sortState.subjectName] ?? -1;
        cmp = valA - valB;
      } else if (sortState.key === "learnerName") {
        cmp = a.learnerName.localeCompare(b.learnerName, undefined, {
          sensitivity: "base",
        });
      } else if (sortState.key === "className") {
        cmp = a.className.localeCompare(b.className, undefined, {
          sensitivity: "base",
        });
      } else if (sortState.key === "progressStatus") {
        cmp = a.progressStatus.localeCompare(b.progressStatus, undefined, {
          sensitivity: "base",
        });
      }
      return sortState.direction === "asc" ? cmp : -cmp;
    });
  }, [scoresheetRows, searchQuery, filterStream, filterStatus, sortState]);

  const totalFiltered = filteredAndSortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedRows = filteredAndSortedRows.slice(
    startIndex,
    startIndex + pageSize,
  );

  const renderSortIcon = (key: SortKey, subjectName?: string) => {
    const isActive =
      sortState.key === key && sortState.subjectName === subjectName;
    if (!isActive) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />;
    }
    return sortState.direction === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-primary" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-primary" />
    );
  };

  const handleDownloadCsv = () => {
    if (!selectedAssessment || !selectedClass) return;
    const headers = [
      "Position",
      "Learner Name",
      "Class",
      "Stream",
      "Subject Allocations",
      "Submitted Marks",
      "Teachers Involved",
      "Average",
      "Progress Status",
      ...classSubjects,
    ];
    const rows = filteredAndSortedRows.map((r) => {
      const subjectCells = classSubjects.map((subj) => {
        const mark = r.subjectMarks[subj];
        return mark === null || mark === undefined ? "" : String(mark);
      });
      const teachersSummary = Array.from(
        new Set(
          r.allocationDetails.map((d) => `${d.subjectName}: ${d.teacherName}`),
        ),
      ).join("; ");
      return [
        r.position === null ? "" : String(r.position),
        r.learnerName,
        r.className,
        r.streamName,
        String(r.allocationsCount),
        String(r.submittedCount),
        teachersSummary,
        r.average === null ? "" : String(r.average),
        r.progressStatus,
        ...subjectCells,
      ]
        .map(escapeCsvCell)
        .join(",");
    });
    const csv =
      "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const slug = `${selectedClass}-${selectedAssessment.name}`
      .toLowerCase()
      .replace(/\s+/g, "-");
    link.href = url;
    link.download = `scoresheet-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(
      `Downloaded ${selectedClass} ${selectedAssessment.name} scoresheet (CSV).`,
    );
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
            Assessments &amp; Results
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assessment Scoresheet
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose an assessment and class to view learner averages, pass/fail
            status, positions, subject allocation counts, subject marks, and
            download the scoresheet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          {isReady && selectedAssessment && (
            <Badge variant="outline" className="font-mono text-xs gap-1">
              <ClipboardList className="h-3.5 w-3.5 text-primary" />
              {selectedClass} • {selectedAssessment.name}
            </Badge>
          )}
        </div>
      </div>

      {/* Step 1: Select Assessment & Class */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-primary" />
            Select Assessment &amp; Class
          </CardTitle>
          <CardDescription>
            Both selections are required before the class scoresheet is
            generated. Pass mark is 50% of max score.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="scoreAssessmentSelect"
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
                <SelectTrigger id="scoreAssessmentSelect" className="w-full">
                  <SelectValue placeholder="Choose assessment..." />
                </SelectTrigger>
                <SelectContent>
                  {ASSESSMENTS.map((asm) => (
                    <SelectItem key={asm.id} value={asm.id}>
                      {asm.name} ({asm.term}, max {asm.maxScore})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="scoreClassSelect" className="text-sm font-medium">
                Class
              </label>
              <Select
                value={selectedClass}
                onValueChange={(val) => {
                  if (val) {
                    setSelectedClass(val);
                    setFilterStream("all");
                    setCurrentPage(1);
                  }
                }}
              >
                <SelectTrigger id="scoreClassSelect" className="w-full">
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
          </div>
        </CardContent>
      </Card>

      {/* Empty State Until Both Are Selected */}
      {!isReady || !selectedAssessment ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center space-y-2">
            <ClipboardList className="h-10 w-10 text-muted-foreground/60 mx-auto" />
            <h2 className="text-base font-semibold">
              {!selectedAssessmentId && !selectedClass
                ? "Select an assessment and class"
                : !selectedAssessmentId
                  ? "Select an assessment to continue"
                  : "Select a class to continue"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Once both are chosen, you will see learner positions, averages,
              pass/fail status, allocation counts, and marks across all subjects
              in that class.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-primary" /> Learners in{" "}
                  {selectedClass}
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summary.totalLearners}
                </p>
                <p className="text-xs text-muted-foreground">
                  {classSubjects.length} subjects in class
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-primary" /> Class Average
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summary.classAverage}
                </p>
                <p className="text-xs text-muted-foreground">
                  pass mark:{" "}
                  {selectedAssessment.maxScore * PASS_THRESHOLD_RATIO} /{" "}
                  {selectedAssessment.maxScore}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Passed
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summary.passed}
                </p>
                <p className="text-xs text-muted-foreground">
                  of {summary.totalLearners} learners
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Failed
                </p>
                <p className="text-2xl font-extrabold font-mono">
                  {summary.failed}
                </p>
                <p className="text-xs text-muted-foreground">below pass mark</p>
              </CardContent>
            </Card>
          </div>

          {/* Scoresheet Table */}
          <Card>
            <CardHeader className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    {selectedClass} — {selectedAssessment.name} Scoresheet
                  </CardTitle>
                  <CardDescription>
                    Click a learner&apos;s allocation count to view the teachers
                    involved.
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <Badge variant="outline" className="font-mono text-xs">
                    Showing {filteredAndSortedRows.length} of{" "}
                    {scoresheetRows.length}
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

              {/* Filter Controls */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 print:hidden">
                <div className="space-y-1.5">
                  <label
                    htmlFor="scoreSearch"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Search Learner
                  </label>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="scoreSearch"
                      placeholder="Learner name..."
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
                    htmlFor="scoreStreamFilter"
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
                    <SelectTrigger id="scoreStreamFilter" className="w-full">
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
                    htmlFor="scoreStatusFilter"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    Progress Status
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
                    <SelectTrigger id="scoreStatusFilter" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      {PROGRESS_OPTIONS.map((st) => (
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
                        onClick={() => handleSort("position")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Pos {renderSortIcon("position")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("learnerName")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Learner Name {renderSortIcon("learnerName")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("className")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Class {renderSortIcon("className")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("average")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Average {renderSortIcon("average")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("progressStatus")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Progress Status {renderSortIcon("progressStatus")}
                      </button>
                    </TableHead>
                    <TableHead>
                      <button
                        type="button"
                        onClick={() => handleSort("allocationsCount")}
                        className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                      >
                        Allocations {renderSortIcon("allocationsCount")}
                      </button>
                    </TableHead>
                    {classSubjects.map((subj) => (
                      <TableHead key={subj} className="whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSort("subject", subj)}
                          className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                        >
                          {subj} {renderSortIcon("subject", subj)}
                        </button>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6 + classSubjects.length}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No learners match the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedRows.map((row) => (
                      <TableRow key={row.learnerId}>
                        <TableCell className="pl-6 font-mono font-semibold">
                          {row.position !== null ? `#${row.position}` : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold">{row.learnerName}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {row.streamName}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {row.className}
                        </TableCell>
                        <TableCell className="font-mono font-semibold">
                          {row.average !== null ? row.average.toFixed(1) : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              row.progressStatus === "Pass"
                                ? "default"
                                : row.progressStatus === "Fail"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="text-[11px]"
                          >
                            {row.progressStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono">
                          <button
                            type="button"
                            onClick={() => setActiveLearnerRow(row)}
                            className="text-primary underline underline-offset-2 hover:opacity-80 cursor-pointer"
                            title="View teachers involved in these allocations"
                          >
                            {row.allocationsCount}{" "}
                            <span className="text-[11px] text-muted-foreground">
                              ({row.submittedCount} done)
                            </span>
                          </button>
                        </TableCell>
                        {classSubjects.map((subj) => {
                          const mark = row.subjectMarks[subj];
                          return (
                            <TableCell key={subj} className="font-mono text-xs">
                              {mark !== null && mark !== undefined ? mark : "—"}
                            </TableCell>
                          );
                        })}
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
                      <label htmlFor="scorePageSizeSelect" className="text-xs">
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
                          id="scorePageSizeSelect"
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

      {/* Teachers Involved Modal */}
      {activeLearnerRow && selectedAssessment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 print:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="teachersModalTitle"
          onClick={() => setActiveLearnerRow(null)}
        >
          <Card
            className="w-full max-w-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle id="teachersModalTitle" className="text-base">
                  Teachers Involved — {activeLearnerRow.learnerName}
                </CardTitle>
                <CardDescription className="font-mono text-xs mt-1">
                  {activeLearnerRow.className} • {activeLearnerRow.streamName} •{" "}
                  {selectedAssessment.name}
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setActiveLearnerRow(null)}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeLearnerRow.allocationDetails.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No subject allocations found for this learner.
                </p>
              ) : (
                <div className="divide-y divide-border rounded-md border">
                  {activeLearnerRow.allocationDetails.map((detail) => (
                    <div
                      key={detail.allocationId}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <div>
                        <div className="font-semibold">
                          {detail.subjectName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Teacher:{" "}
                          <span className="font-medium text-foreground">
                            {detail.teacherName}
                          </span>{" "}
                          <span className="font-mono text-[11px]">
                            ({detail.streamName})
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant={
                          detail.score !== null ? "default" : "secondary"
                        }
                        className="font-mono text-xs"
                      >
                        {detail.score !== null
                          ? `${detail.score} / ${selectedAssessment.maxScore}`
                          : "Pending"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Link
                  href="/focal/teacher-allocations"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  Manage Teacher Allocations
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveLearnerRow(null)}
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
