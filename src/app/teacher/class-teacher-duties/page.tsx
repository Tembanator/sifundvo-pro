"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  X,
  FileSpreadsheet,
  CalendarOff,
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

type LearnerStatus = "Active" | "Inactive";
type TermOption = "Term 1" | "Term 2" | "Term 3";

type AbsentDaysByTerm = Record<TermOption, number>;

type Learner = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  className: string;
  streamName: string;
  status: LearnerStatus;
  absentDays: AbsentDaysByTerm;
};

type SortColumn = "learnerName" | "status" | "absentDays";
type SortDirection = "asc" | "desc";

// Class teacher's assigned scope (wire to session/auth & class-teacher assignment record)
const ASSIGNED_CLASS_TEACHER = "Dlamini Themba Sandile";
const ASSIGNED_CLASS = "Form 1";
const ASSIGNED_STREAM = "Stream A";

const TERM_OPTIONS: TermOption[] = ["Term 1", "Term 2", "Term 3"];
const STATUS_OPTIONS: LearnerStatus[] = ["Active", "Inactive"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function createZeroAbsentDays(): AbsentDaysByTerm {
  return {
    "Term 1": 0,
    "Term 2": 0,
    "Term 3": 0,
  };
}

const INITIAL_LEARNERS: Learner[] = [
  {
    id: "lrn-1",
    lastName: "Dlamini",
    firstName: "Sipho",
    middleName: "Mandla",
    className: "Form 1",
    streamName: "Stream A",
    status: "Active",
    absentDays: createZeroAbsentDays(),
  },
  {
    id: "lrn-2",
    lastName: "Nkambule",
    firstName: "Nothando",
    className: "Form 1",
    streamName: "Stream A",
    status: "Active",
    absentDays: createZeroAbsentDays(),
  },
  {
    id: "lrn-3",
    lastName: "Simelane",
    firstName: "Lindiwe",
    middleName: "Grace",
    className: "Form 1",
    streamName: "Stream A",
    status: "Inactive",
    absentDays: createZeroAbsentDays(),
  },
  // Other streams/classes — intentionally excluded from class teacher duties
  {
    id: "lrn-4",
    lastName: "Zwane",
    firstName: "Bongani",
    middleName: "Thabo",
    className: "Form 1",
    streamName: "Stream B",
    status: "Active",
    absentDays: createZeroAbsentDays(),
  },
  {
    id: "lrn-5",
    lastName: "Mamba",
    firstName: "Zanele",
    middleName: "Phiwayinkhosi",
    className: "Form 2",
    streamName: "Stream A",
    status: "Active",
    absentDays: createZeroAbsentDays(),
  },
];

function formatLearnerName(learner: {
  lastName: string;
  firstName: string;
  middleName?: string;
}): string {
  return [
    learner.lastName.trim(),
    learner.firstName.trim(),
    learner.middleName?.trim(),
  ]
    .filter(Boolean)
    .join(" ");
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

function sanitizeAbsentDays(raw: string): number {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed < 0) return 0;
  return parsed;
}

export default function ClassTeacherDutiesPage() {
  // Strictly scoped to the assigned class & stream on initialization
  const [learners, setLearners] = useState<Learner[]>(() =>
    INITIAL_LEARNERS.filter(
      (l) => l.className === ASSIGNED_CLASS && l.streamName === ASSIGNED_STREAM,
    ),
  );
  const [selectedTerm, setSelectedTerm] = useState<TermOption>("Term 1");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add / Edit / Delete modal state (class & stream locked to assigned stream)
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingLearnerId, setEditingLearnerId] = useState<string | null>(null);
  const [deletingLearnerId, setDeletingLearnerId] = useState<string | null>(
    null,
  );

  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [status, setStatus] = useState<LearnerStatus>("Active");
  const [modalAbsentDays, setModalAbsentDays] = useState<number>(0);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("learnerName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setLastName("");
    setFirstName("");
    setMiddleName("");
    setStatus("Active");
    setModalAbsentDays(0);
  };

  const openAddModal = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const openEditModal = (learner: Learner) => {
    setEditingLearnerId(learner.id);
    setLastName(learner.lastName);
    setFirstName(learner.firstName);
    setMiddleName(learner.middleName ?? "");
    setStatus(learner.status);
    setModalAbsentDays(learner.absentDays[selectedTerm] ?? 0);
  };

  const handleInlineAbsentDaysChange = (
    learnerId: string,
    rawValue: string,
  ) => {
    const days = sanitizeAbsentDays(rawValue);
    setLearners((prev) =>
      prev.map((l) =>
        l.id === learnerId
          ? {
              ...l,
              absentDays: {
                ...l.absentDays,
                [selectedTerm]: days,
              },
            }
          : l,
      ),
    );
  };

  const handleCreateLearner = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLast = lastName.trim();
    const cleanFirst = firstName.trim();
    if (!cleanLast || !cleanFirst) return;

    const absentDays = createZeroAbsentDays();
    absentDays[selectedTerm] = Math.max(0, modalAbsentDays);

    const created: Learner = {
      id: `lrn-${Date.now()}`,
      lastName: cleanLast,
      firstName: cleanFirst,
      middleName: middleName.trim() || undefined,
      className: ASSIGNED_CLASS,
      streamName: ASSIGNED_STREAM,
      status,
      absentDays,
    };

    setLearners((prev) => [created, ...prev]);
    setIsAddOpen(false);
    resetForm();
    showNotice(
      `Added ${formatLearnerName(created)} (${selectedTerm}: ${absentDays[selectedTerm]}d absent).`,
    );
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLearnerId) return;
    const cleanLast = lastName.trim();
    const cleanFirst = firstName.trim();
    if (!cleanLast || !cleanFirst) return;

    const cleanDays = Math.max(0, modalAbsentDays);

    setLearners((prev) =>
      prev.map((l) =>
        l.id === editingLearnerId
          ? {
              ...l,
              lastName: cleanLast,
              firstName: cleanFirst,
              middleName: middleName.trim() || undefined,
              className: ASSIGNED_CLASS,
              streamName: ASSIGNED_STREAM,
              status,
              absentDays: {
                ...l.absentDays,
                [selectedTerm]: cleanDays,
              },
            }
          : l,
      ),
    );
    setEditingLearnerId(null);
    resetForm();
    showNotice(
      `Updated ${formatLearnerName({ lastName: cleanLast, firstName: cleanFirst, middleName })} (${selectedTerm}: ${cleanDays}d absent).`,
    );
  };

  const handleToggleStatus = (learner: Learner) => {
    const nextStatus: LearnerStatus =
      learner.status === "Active" ? "Inactive" : "Active";
    setLearners((prev) =>
      prev.map((l) => (l.id === learner.id ? { ...l, status: nextStatus } : l)),
    );
    showNotice(`Marked ${formatLearnerName(learner)} as ${nextStatus}.`);
  };

  const handleConfirmDelete = () => {
    if (!deletingLearnerId) return;
    const target = learners.find((l) => l.id === deletingLearnerId);
    setLearners((prev) => prev.filter((l) => l.id !== deletingLearnerId));
    setDeletingLearnerId(null);
    showNotice(
      target
        ? `Removed ${formatLearnerName(target)} from ${ASSIGNED_CLASS} ${ASSIGNED_STREAM}.`
        : "Learner removed.",
    );
  };

  const summary = useMemo(() => {
    const total = learners.length;
    const active = learners.filter((l) => l.status === "Active").length;
    const inactive = learners.filter((l) => l.status === "Inactive").length;
    const totalAbsentDays = learners.reduce(
      (sum, l) => sum + (l.absentDays[selectedTerm] ?? 0),
      0,
    );
    return { total, active, inactive, totalAbsentDays };
  }, [learners, selectedTerm]);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery.trim() !== "" || filterStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const filteredAndSortedLearners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = learners.filter((l) => {
      if (filterStatus !== "all" && l.status !== filterStatus) return false;
      if (q) {
        const fullName = formatLearnerName(l).toLowerCase();
        if (!fullName.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortColumn === "learnerName") {
        cmp = formatLearnerName(a).localeCompare(
          formatLearnerName(b),
          undefined,
          { sensitivity: "base" },
        );
      } else if (sortColumn === "absentDays") {
        cmp =
          (a.absentDays[selectedTerm] ?? 0) - (b.absentDays[selectedTerm] ?? 0);
      } else {
        cmp = a[sortColumn].localeCompare(b[sortColumn], undefined, {
          sensitivity: "base",
        });
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [
    learners,
    searchQuery,
    filterStatus,
    sortColumn,
    sortDirection,
    selectedTerm,
  ]);

  const totalFiltered = filteredAndSortedLearners.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedLearners = filteredAndSortedLearners.slice(
    startIndex,
    startIndex + pageSize,
  );

  const renderSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />;
    }
    return sortDirection === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-primary" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-primary" />
    );
  };

  const handleDownloadCsv = () => {
    const headers = [
      "Learner Name",
      "Class",
      "Stream",
      "Status",
      "Term",
      "Absent Days",
    ];
    const rows = filteredAndSortedLearners.map((l) =>
      [
        formatLearnerName(l),
        l.className,
        l.streamName,
        l.status,
        selectedTerm,
        String(l.absentDays[selectedTerm] ?? 0),
      ]
        .map(escapeCsvCell)
        .join(","),
    );
    const csv =
      "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const slug = `${ASSIGNED_CLASS}-${ASSIGNED_STREAM}-${selectedTerm}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    link.href = url;
    link.download = `learners-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(
      `Downloaded ${ASSIGNED_CLASS} ${ASSIGNED_STREAM} (${selectedTerm}) CSV.`,
    );
  };

  const deletingLearner = useMemo(
    () => learners.find((l) => l.id === deletingLearnerId) ?? null,
    [learners, deletingLearnerId],
  );

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Class Teacher Duties • {ASSIGNED_CLASS_TEACHER}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {ASSIGNED_CLASS} — {ASSIGNED_STREAM} Learners
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage learners and record absent days per term for{" "}
            <span className="font-medium text-foreground">
              {ASSIGNED_CLASS} ({ASSIGNED_STREAM})
            </span>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            {ASSIGNED_CLASS} • {ASSIGNED_STREAM}
          </Badge>
          <Button
            type="button"
            size="sm"
            onClick={openAddModal}
            className="gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Learner
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-primary" /> Assigned Stream
              Roll
            </p>
            <p className="text-2xl font-extrabold font-mono">{summary.total}</p>
            <p className="text-xs text-muted-foreground">
              {ASSIGNED_CLASS} {ASSIGNED_STREAM} learners
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-primary" /> Active Learners
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {summary.active}
            </p>
            <p className="text-xs text-muted-foreground">currently enrolled</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <UserX className="h-3.5 w-3.5 text-muted-foreground" /> Inactive
              Learners
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {summary.inactive}
            </p>
            <p className="text-xs text-muted-foreground">
              on leave or inactive
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <CalendarOff className="h-3.5 w-3.5 text-primary" /> Absent Days (
              {selectedTerm})
            </p>
            <p className="text-2xl font-extrabold font-mono">
              {summary.totalAbsentDays}
            </p>
            <p className="text-xs text-muted-foreground">
              total days in {selectedTerm}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Learners Management Table (Stream-Scoped + Term Absent Days) */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-primary" />
                Learners in {ASSIGNED_CLASS} ({ASSIGNED_STREAM}) —{" "}
                {selectedTerm}
              </CardTitle>
              <CardDescription>
                Choose a term to view or enter each learner&apos;s absent days
                (starts at 0 per term).
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Showing {filteredAndSortedLearners.length} of {learners.length}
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
                Export CSV
              </Button>
            </div>
          </div>

          {/* Term Selector + Filter Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="dutyTermSelect"
                className="text-xs font-medium text-muted-foreground"
              >
                Term
              </label>
              <Select
                value={selectedTerm}
                onValueChange={(val) => {
                  if (val) {
                    setSelectedTerm(val as TermOption);
                    setCurrentPage(1);
                  }
                }}
              >
                <SelectTrigger
                  id="dutyTermSelect"
                  className="w-full font-medium"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TERM_OPTIONS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="dutySearch"
                className="text-xs font-medium text-muted-foreground"
              >
                Search Learner
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="dutySearch"
                  placeholder="Search by learner name..."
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
                htmlFor="dutyStatusFilter"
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
                <SelectTrigger id="dutyStatusFilter" className="w-full">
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
                    onClick={() => handleSort("learnerName")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Learner Name {renderSortIcon("learnerName")}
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
                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("absentDays")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Absent Days ({selectedTerm}) {renderSortIcon("absentDays")}
                  </button>
                </TableHead>
                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLearners.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No learners in {ASSIGNED_CLASS} ({ASSIGNED_STREAM}) match
                    your filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedLearners.map((learner) => {
                  const daysForTerm = learner.absentDays[selectedTerm] ?? 0;
                  return (
                    <TableRow key={learner.id}>
                      <TableCell className="pl-6">
                        <div className="font-semibold">
                          {formatLearnerName(learner)}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {learner.className} • {learner.streamName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            learner.status === "Active"
                              ? "default"
                              : "secondary"
                          }
                          className="text-[11px]"
                        >
                          {learner.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            step={1}
                            aria-label={`Absent days for ${formatLearnerName(learner)} in ${selectedTerm}`}
                            value={daysForTerm}
                            onChange={(e) =>
                              handleInlineAbsentDaysChange(
                                learner.id,
                                e.target.value,
                              )
                            }
                            className="w-24 font-mono text-xs"
                          />
                          <span className="text-xs text-muted-foreground">
                            days
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(learner)}
                            className="h-8 gap-1 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleStatus(learner)}
                            className="h-8 text-xs"
                          >
                            {learner.status === "Active"
                              ? "Deactivate"
                              : "Activate"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setDeletingLearnerId(learner.id)}
                            className="h-8 gap-1 text-xs text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          {/* Pagination Footer */}
          {totalFiltered > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border px-6 py-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>
                  Showing{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {startIndex + 1}
                  </span>{" "}
                  –{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {Math.min(startIndex + pageSize, totalFiltered)}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {totalFiltered}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <label htmlFor="dutyPageSize" className="text-xs">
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
                      id="dutyPageSize"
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
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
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
                  ),
                )}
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

      {/* Add / Edit Learner Modal (Class & Stream locked to assigned stream) */}
      {(isAddOpen || editingLearnerId) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setIsAddOpen(false);
            setEditingLearnerId(null);
          }}
        >
          <Card
            className="w-full max-w-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle className="text-base">
                  {editingLearnerId ? "Edit Learner" : "Add Learner"}
                </CardTitle>
                <CardDescription>
                  Locked to{" "}
                  <span className="font-mono font-medium text-foreground">
                    {ASSIGNED_CLASS} • {ASSIGNED_STREAM}
                  </span>{" "}
                  ({selectedTerm})
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => {
                  setIsAddOpen(false);
                  setEditingLearnerId(null);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={
                  editingLearnerId ? handleSaveEdit : handleCreateLearner
                }
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Assigned Class &amp; Stream
                    </label>
                    <Input
                      disabled
                      value={`${ASSIGNED_CLASS} • ${ASSIGNED_STREAM}`}
                      className="font-mono text-xs bg-muted"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Status
                    </label>
                    <Select
                      value={status}
                      onValueChange={(val) =>
                        val && setStatus(val as LearnerStatus)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((st) => (
                          <SelectItem key={st} value={st}>
                            {st}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Absent Days ({selectedTerm})
                    </label>
                    <Input
                      type="number"
                      min={0}
                      step={1}
                      value={modalAbsentDays}
                      onChange={(e) =>
                        setModalAbsentDays(sanitizeAbsentDays(e.target.value))
                      }
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Last Name *
                    </label>
                    <Input
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Surname"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      First Name *
                    </label>
                    <Input
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Middle Name
                    </label>
                    <Input
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddOpen(false);
                      setEditingLearnerId(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingLearnerId ? "Save Changes" : "Add Learner"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingLearner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingLearnerId(null)}
        >
          <Card
            className="w-full max-w-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <CardTitle className="text-base text-destructive">
                Remove Learner
              </CardTitle>
              <CardDescription>
                Remove{" "}
                <span className="font-semibold text-foreground">
                  {formatLearnerName(deletingLearner)}
                </span>{" "}
                from{" "}
                <span className="font-mono">
                  {ASSIGNED_CLASS} • {ASSIGNED_STREAM}
                </span>
                ?
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingLearnerId(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDelete}
                className="gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
