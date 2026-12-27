"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  RotateCcw,
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  UserPlus,
  ChevronLeft,
  ChevronRight,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type LearnerStatus = "Active" | "Inactive";

type Learner = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  className: string;
  streamName: string;
  status: LearnerStatus;
};

type SortColumn = "fullName" | "className" | "streamName" | "status";
type SortDirection = "asc" | "desc";

const CLASS_OPTIONS = ["Form 1", "Form 2", "Form 3", "Form 4", "Form 5"];
const STREAM_OPTIONS = ["Stream A", "Stream B", "Stream C"];
const STATUS_OPTIONS: LearnerStatus[] = ["Active", "Inactive"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const INITIAL_LEARNERS: Learner[] = [
  {
    id: "lrn-1",
    lastName: "Dlamini",
    firstName: "Sipho",
    middleName: "Mandla",
    className: "Form 1",
    streamName: "Stream A",
    status: "Active",
  },
  {
    id: "lrn-2",
    lastName: "Nkambule",
    firstName: "Nothando",
    className: "Form 1",
    streamName: "Stream B",
    status: "Active",
  },
  {
    id: "lrn-3",
    lastName: "Zwane",
    firstName: "Bongani",
    middleName: "Thabo",
    className: "Form 2",
    streamName: "Stream A",
    status: "Active",
  },
  {
    id: "lrn-4",
    lastName: "Mamba",
    firstName: "Zanele",
    middleName: "Phiwayinkhosi",
    className: "Form 3",
    streamName: "Stream A",
    status: "Inactive",
  },
];

function formatFullName(learner: {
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

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function StudentManagementPage() {
  const [learners, setLearners] = useState<Learner[]>(INITIAL_LEARNERS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [learnerToDelete, setLearnerToDelete] = useState<Learner | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Individual Add / Edit form state (Last Name first)
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [className, setClassName] = useState<string>(CLASS_OPTIONS[0]);
  const [streamName, setStreamName] = useState<string>(STREAM_OPTIONS[0]);
  const [status, setStatus] = useState<LearnerStatus>("Active");
  const [formError, setFormError] = useState<string | null>(null);

  // Bulk upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSummary, setUploadSummary] = useState<string | null>(null);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterStream, setFilterStream] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("fullName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setLastName("");
    setFirstName("");
    setMiddleName("");
    setClassName(CLASS_OPTIONS[0]);
    setStreamName(STREAM_OPTIONS[0]);
    setStatus("Active");
    setFormError(null);
  };

  const handleEdit = (learner: Learner) => {
    setEditingId(learner.id);
    setLastName(learner.lastName);
    setFirstName(learner.firstName);
    setMiddleName(learner.middleName ?? "");
    setClassName(learner.className);
    setStreamName(learner.streamName);
    setStatus(learner.status);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!learnerToDelete) return;
    const fullName = formatFullName(learnerToDelete);
    setLearners((prev) =>
      prev.filter((item) => item.id !== learnerToDelete.id),
    );
    if (editingId === learnerToDelete.id) {
      resetForm();
    }
    showNotice(`Removed "${fullName}".`);
    setLearnerToDelete(null);
  };

  const handleSaveIndividual = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLast = lastName.trim();
    const cleanFirst = firstName.trim();
    const cleanMiddle = middleName.trim();

    if (!cleanLast) {
      setFormError("Last name is required.");
      return;
    }
    if (!cleanFirst) {
      setFormError("First name is required.");
      return;
    }

    setFormError(null);

    if (editingId) {
      setLearners((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                lastName: cleanLast,
                firstName: cleanFirst,
                middleName: cleanMiddle || undefined,
                className,
                streamName,
                status,
              }
            : item,
        ),
      );
      showNotice(
        `Updated ${formatFullName({
          lastName: cleanLast,
          firstName: cleanFirst,
          middleName: cleanMiddle,
        })}.`,
      );
    } else {
      const created: Learner = {
        id: `lrn-${Date.now()}`,
        lastName: cleanLast,
        firstName: cleanFirst,
        middleName: cleanMiddle || undefined,
        className,
        streamName,
        status,
      };
      setLearners((prev) => [...prev, created]);
      showNotice(`Added ${formatFullName(created)}.`);
    }

    resetForm();
  };

  // --- Bulk Upload & Template Download ---
  const handleDownloadTemplate = () => {
    const header = [
      "lastName",
      "firstName",
      "middleName",
      "className",
      "streamName",
      "status",
    ].join(",");

    const sampleRows = [
      ["Simelane", "Lindiwe", "Grace", "Form 1", "Stream A", "Active"]
        .map(escapeCsvCell)
        .join(","),
      ["Ndlovu", "Muzi", "", "Form 2", "Stream B", "Active"]
        .map(escapeCsvCell)
        .join(","),
    ];

    const csvContent = "\uFEFF" + [header, ...sampleRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "learners-upload-template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice("Downloaded bulk upload template (CSV).");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    setUploadSummary(null);

    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".csv")) {
      setUploadError(
        "Please upload a .csv file (you can download the CSV template and fill it in Excel or Google Sheets, then save as CSV).",
      );
      e.target.value = "";
      return;
    }

    try {
      const text = await file.text();
      const lines = text
        .replace(/^\uFEFF/, "")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        setUploadError("The CSV file has no learner rows below the header.");
        e.target.value = "";
        return;
      }

      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const lastIdx = headers.indexOf("lastname");
      const firstIdx = headers.indexOf("firstname");
      const middleIdx = headers.indexOf("middlename");
      const classIdx = headers.indexOf("classname");
      const streamIdx = headers.indexOf("streamname");
      const statusIdx = headers.indexOf("status");

      if (lastIdx === -1 || firstIdx === -1) {
        setUploadError(
          "CSV must include at least 'lastName' and 'firstName' columns. Download the template to match the expected format.",
        );
        e.target.value = "";
        return;
      }

      const imported: Learner[] = [];
      let skipped = 0;

      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const lName = cols[lastIdx]?.trim() ?? "";
        const fName = cols[firstIdx]?.trim() ?? "";

        if (!lName || !fName) {
          skipped++;
          continue;
        }

        const mName = middleIdx >= 0 ? cols[middleIdx]?.trim() : "";
        const cName =
          classIdx >= 0 && cols[classIdx]?.trim()
            ? cols[classIdx].trim()
            : CLASS_OPTIONS[0];
        const stName =
          streamIdx >= 0 && cols[streamIdx]?.trim()
            ? cols[streamIdx].trim()
            : STREAM_OPTIONS[0];
        const rawStatus = statusIdx >= 0 ? cols[statusIdx]?.trim() : "Active";
        const normalizedStatus: LearnerStatus =
          rawStatus === "Inactive" ? "Inactive" : "Active";

        imported.push({
          id: `lrn-${Date.now()}-${i}`,
          lastName: lName,
          firstName: fName,
          middleName: mName || undefined,
          className: cName,
          streamName: stName,
          status: normalizedStatus,
        });
      }

      if (imported.length === 0) {
        setUploadError(
          "No valid learner rows (with lastName and firstName) were found.",
        );
        e.target.value = "";
        return;
      }

      setLearners((prev) => [...prev, ...imported]);
      setUploadSummary(
        `Imported ${imported.length} learner${
          imported.length === 1 ? "" : "s"
        }${
          skipped > 0
            ? ` (${skipped} incomplete row${skipped === 1 ? "" : "s"} skipped)`
            : ""
        }.`,
      );
      showNotice(`Imported ${imported.length} learners.`);
    } catch {
      setUploadError(
        "Could not read the uploaded file. Please check the CSV format.",
      );
    } finally {
      e.target.value = "";
    }
  };

  // --- Filtering, Sorting & Pagination ---
  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    filterClass !== "all" ||
    filterStream !== "all" ||
    filterStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterClass("all");
    setFilterStream("all");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const filteredAndSortedLearners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = learners.filter((learner) => {
      if (filterClass !== "all" && learner.className !== filterClass) {
        return false;
      }
      if (filterStream !== "all" && learner.streamName !== filterStream) {
        return false;
      }
      if (filterStatus !== "all" && learner.status !== filterStatus) {
        return false;
      }

      if (q) {
        const full = formatFullName(learner).toLowerCase();
        const cls = learner.className.toLowerCase();
        const str = learner.streamName.toLowerCase();
        if (!full.includes(q) && !cls.includes(q) && !str.includes(q)) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA =
        sortColumn === "fullName" ? formatFullName(a) : a[sortColumn];
      const valB =
        sortColumn === "fullName" ? formatFullName(b) : b[sortColumn];
      const cmp = valA.localeCompare(valB, undefined, { sensitivity: "base" });
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [
    learners,
    searchQuery,
    filterClass,
    filterStream,
    filterStatus,
    sortColumn,
    sortDirection,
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

  // --- Export to Excel (.csv) & PDF (Print) ---
  const handleExportExcel = () => {
    const headers = [
      "Last Name",
      "First Name",
      "Middle Name",
      "Full Name",
      "Class",
      "Stream",
      "Status",
    ];

    const rows = filteredAndSortedLearners.map((l) =>
      [
        l.lastName,
        l.firstName,
        l.middleName ?? "",
        formatFullName(l),
        l.className,
        l.streamName,
        l.status,
      ]
        .map(escapeCsvCell)
        .join(","),
    );

    const csv =
      "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "learners-list.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice(
      `Exported ${filteredAndSortedLearners.length} learners for Excel.`,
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
            Learner Records
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Student Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Add learners individually or in bulk via spreadsheet template, edit
            learner details, and filter, sort, or export learner lists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs gap-1">
            <Users className="h-3.5 w-3.5 text-primary" />
            {learners.length} {learners.length === 1 ? "Learner" : "Learners"}
          </Badge>
        </div>
      </div>

      {/* Top Section: Add / Edit Individual Learner + Bulk Upload */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start print:hidden">
        {/* Individual Learner Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Learner Details
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 text-primary" />
                    Add Learner Individually
                  </>
                )}
              </CardTitle>

              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetForm}
                  className="h-7 px-2 text-xs text-muted-foreground"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Cancel
                </Button>
              )}
            </div>
            <CardDescription>
              Last name and first name are required; middle name is optional.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveIndividual} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="lastName" className="text-sm font-medium">
                    Last Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="lastName"
                    placeholder="e.g. Dlamini"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="firstName" className="text-sm font-medium">
                    First Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="firstName"
                    placeholder="e.g. Sipho"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="middleName" className="text-sm font-medium">
                    Middle Name{" "}
                    <span className="text-xs text-muted-foreground font-normal">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    id="middleName"
                    placeholder="e.g. Mandla"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="learnerClass" className="text-sm font-medium">
                    Class
                  </label>
                  <Select
                    value={className}
                    onValueChange={(val) => {
                      if (val) setClassName(val);
                    }}
                  >
                    <SelectTrigger id="learnerClass" className="w-full">
                      <SelectValue />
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
                    htmlFor="learnerStream"
                    className="text-sm font-medium"
                  >
                    Stream
                  </label>
                  <Select
                    value={streamName}
                    onValueChange={(val) => {
                      if (val) setStreamName(val);
                    }}
                  >
                    <SelectTrigger id="learnerStream" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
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
                    htmlFor="learnerStatus"
                    className="text-sm font-medium"
                  >
                    Status
                  </label>
                  <Select
                    value={status}
                    onValueChange={(val) => {
                      if (val === "Active" || val === "Inactive") {
                        setStatus(val);
                      }
                    }}
                  >
                    <SelectTrigger id="learnerStatus" className="w-full">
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
              </div>

              {formError && (
                <p className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Button type="submit" className="gap-1.5">
                  {editingId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Save Learner Changes
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Learner
                    </>
                  )}
                </Button>

                {editingId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    className="gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Bulk Upload + Template Download */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4 text-accent" />
              Bulk Upload Learners
            </CardTitle>
            <CardDescription>
              Download the spreadsheet template, fill in learner details, and
              upload to add multiple learners at once.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
              <p className="text-xs font-medium">
                1. Download template with columns:
              </p>
              <p className="font-mono text-[11px] text-muted-foreground break-words">
                lastName, firstName, middleName, className, streamName, status
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadTemplate}
                className="gap-1.5 mt-1"
              >
                <Download className="h-3.5 w-3.5" />
                Download Template (CSV)
              </Button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="bulkSpreadsheetInput"
                className="text-xs font-medium block"
              >
                2. Upload Completed Spreadsheet (.csv)
              </label>
              <input
                ref={fileInputRef}
                id="bulkSpreadsheetInput"
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                className="w-full gap-2"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Choose Spreadsheet File
              </Button>
            </div>

            {uploadSummary && (
              <p className="text-xs font-medium text-primary">
                {uploadSummary}
              </p>
            )}
            {uploadError && (
              <p className="text-xs font-medium text-destructive">
                {uploadError}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filterable, Sortable, Paginated & Exportable Learners Table */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4 text-primary" />
                Learners Directory
              </CardTitle>
              <CardDescription>
                Filter learners, click column headers to sort, browse pages, or
                export to Excel or PDF.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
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
                onClick={handleExportExcel}
                className="gap-1.5"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Export Excel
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

          {/* Labeled Filter Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
            <div className="space-y-1.5">
              <label
                htmlFor="filterLearnerSearch"
                className="text-xs font-medium text-muted-foreground"
              >
                Search Learner
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="filterLearnerSearch"
                  placeholder="Name, class, or stream..."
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
                htmlFor="filterLearnerClass"
                className="text-xs font-medium text-muted-foreground"
              >
                Class
              </label>
              <Select
                value={filterClass}
                onValueChange={(val) => {
                  if (val) {
                    setFilterClass(val);
                    setCurrentPage(1);
                  }
                }}
              >
                <SelectTrigger id="filterLearnerClass" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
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
                htmlFor="filterLearnerStream"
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
                <SelectTrigger id="filterLearnerStream" className="w-full">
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
                htmlFor="filterLearnerStatus"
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
                <SelectTrigger id="filterLearnerStatus" className="w-full">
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

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">
                  <button
                    type="button"
                    onClick={() => handleSort("fullName")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Learner Name
                    {renderSortIcon("fullName")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("className")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Class
                    {renderSortIcon("className")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("streamName")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Stream
                    {renderSortIcon("streamName")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("status")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Status
                    {renderSortIcon("status")}
                  </button>
                </TableHead>

                <TableHead className="pr-6 text-right print:hidden">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedLearners.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {learners.length === 0
                      ? "No learners added yet."
                      : "No learners match the selected filters."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedLearners.map((learner) => (
                  <TableRow
                    key={learner.id}
                    className={
                      editingId === learner.id ? "bg-primary/5" : undefined
                    }
                  >
                    <TableCell className="pl-6 font-semibold">
                      {formatFullName(learner)}
                    </TableCell>
                    <TableCell>{learner.className}</TableCell>
                    <TableCell>{learner.streamName}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          learner.status === "Active" ? "default" : "secondary"
                        }
                        className="text-[11px]"
                      >
                        {learner.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right print:hidden">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(learner)}
                          className="gap-1.5"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Delete ${formatFullName(learner)}`}
                          onClick={() => setLearnerToDelete(learner)}
                          className="gap-1.5 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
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
                  </span>
                  –
                  <span className="font-mono font-semibold text-foreground">
                    {Math.min(startIndex + pageSize, totalFiltered)}
                  </span>{" "}
                  of{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {totalFiltered}
                  </span>
                </span>

                <div className="flex items-center gap-2">
                  <label htmlFor="pageSizeSelect" className="text-xs">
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
                      id="pageSizeSelect"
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

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!learnerToDelete}
        onOpenChange={(open) => {
          if (!open) setLearnerToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove{" "}
              {learnerToDelete ? formatFullName(learnerToDelete) : "learner"}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {learnerToDelete ? formatFullName(learnerToDelete) : ""}
              </span>{" "}
              ({learnerToDelete?.className} • {learnerToDelete?.streamName})?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove Learner
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
