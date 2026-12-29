"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  RotateCcw,
  Upload,
  Download,
  FileSpreadsheet,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  UserPlus,
  KeyRound,
  LogIn,
  Copy,
  Check,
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

type TeacherStatus = "Active" | "Inactive";

type Teacher = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  phoneNumber: string;
  email: string;
  status: TeacherStatus;
};

type SortColumn = "fullName" | "phoneNumber" | "email" | "status";
type SortDirection = "asc" | "desc";

const STATUS_OPTIONS: TeacherStatus[] = ["Active", "Inactive"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const INITIAL_TEACHERS: Teacher[] = [
  {
    id: "tch-1",
    lastName: "Dlamini",
    firstName: "Themba",
    middleName: "Sandile",
    phoneNumber: "+268 7612 3456",
    email: "t.dlamini@school.ac.sz",
    status: "Active",
  },
  {
    id: "tch-2",
    lastName: "Ndlovu",
    firstName: "Fikile",
    middleName: "Jane",
    phoneNumber: "+268 7645 8910",
    email: "f.ndlovu@school.ac.sz",
    status: "Active",
  },
  {
    id: "tch-3",
    lastName: "Maziya",
    firstName: "Sibusiso",
    phoneNumber: "+268 7801 2233",
    email: "s.maziya@school.ac.sz",
    status: "Active",
  },
  {
    id: "tch-4",
    lastName: "Shabalala",
    firstName: "Nomcebo",
    middleName: "Lindiwe",
    phoneNumber: "+268 7920 4455",
    email: "n.shabalala@school.ac.sz",
    status: "Inactive",
  },
];

function formatTeacherName(teacher: {
  lastName: string;
  firstName: string;
  middleName?: string;
}): string {
  return [
    teacher.lastName.trim(),
    teacher.firstName.trim(),
    teacher.middleName?.trim(),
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

function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#";
  let pass = "";
  for (let i = 0; i < 10; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)];
  }
  return pass;
}

export default function TeachersManagementPage() {
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Reset password & impersonation state
  const [passwordResetTarget, setPasswordResetTarget] = useState<{
    teacher: Teacher;
    tempPassword: string;
  } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [impersonateTarget, setImpersonateTarget] = useState<Teacher | null>(
    null,
  );
  const [activeImpersonation, setActiveImpersonation] =
    useState<Teacher | null>(null);

  // Individual Add / Edit form state (Last Name first)
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<TeacherStatus>("Active");
  const [formError, setFormError] = useState<string | null>(null);

  // Bulk upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSummary, setUploadSummary] = useState<string | null>(null);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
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
    setPhoneNumber("");
    setEmail("");
    setStatus("Active");
    setFormError(null);
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingId(teacher.id);
    setLastName(teacher.lastName);
    setFirstName(teacher.firstName);
    setMiddleName(teacher.middleName ?? "");
    setPhoneNumber(teacher.phoneNumber);
    setEmail(teacher.email);
    setStatus(teacher.status);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!teacherToDelete) return;
    const fullName = formatTeacherName(teacherToDelete);
    setTeachers((prev) =>
      prev.filter((item) => item.id !== teacherToDelete.id),
    );
    if (editingId === teacherToDelete.id) {
      resetForm();
    }
    if (activeImpersonation?.id === teacherToDelete.id) {
      setActiveImpersonation(null);
    }
    showNotice(`Removed "${fullName}".`);
    setTeacherToDelete(null);
  };

  const handleSaveIndividual = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLast = lastName.trim();
    const cleanFirst = firstName.trim();
    const cleanMiddle = middleName.trim();
    const cleanPhone = phoneNumber.trim();
    const cleanEmail = email.trim();

    if (!cleanLast) {
      setFormError("Last name is required.");
      return;
    }
    if (!cleanFirst) {
      setFormError("First name is required.");
      return;
    }
    if (!cleanPhone) {
      setFormError("Phone number is required.");
      return;
    }
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setFormError("A valid email address is required.");
      return;
    }

    setFormError(null);

    if (editingId) {
      setTeachers((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                lastName: cleanLast,
                firstName: cleanFirst,
                middleName: cleanMiddle || undefined,
                phoneNumber: cleanPhone,
                email: cleanEmail,
                status,
              }
            : item,
        ),
      );
      showNotice(
        `Updated ${formatTeacherName({
          lastName: cleanLast,
          firstName: cleanFirst,
          middleName: cleanMiddle,
        })}.`,
      );
    } else {
      const created: Teacher = {
        id: `tch-${Date.now()}`,
        lastName: cleanLast,
        firstName: cleanFirst,
        middleName: cleanMiddle || undefined,
        phoneNumber: cleanPhone,
        email: cleanEmail,
        status,
      };
      setTeachers((prev) => [...prev, created]);
      showNotice(`Added ${formatTeacherName(created)}.`);
    }

    resetForm();
  };

  // --- Reset Password & Login as Teacher ---
  const handleOpenPasswordReset = (teacher: Teacher) => {
    setCopiedPassword(false);
    setPasswordResetTarget({
      teacher,
      tempPassword: generateTempPassword(),
    });
  };

  const handleCopyTempPassword = async () => {
    if (!passwordResetTarget) return;
    try {
      await navigator.clipboard.writeText(passwordResetTarget.tempPassword);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    } catch {
      setCopiedPassword(false);
    }
  };

  const handleConfirmPasswordReset = () => {
    if (!passwordResetTarget) return;
    const name = formatTeacherName(passwordResetTarget.teacher);
    showNotice(`Password reset for ${name}.`);
    setPasswordResetTarget(null);
  };

  const handleConfirmLoginAsTeacher = () => {
    if (!impersonateTarget) return;
    setActiveImpersonation(impersonateTarget);
    showNotice(`Logged in as ${formatTeacherName(impersonateTarget)}.`);
    setImpersonateTarget(null);
  };

  // --- Bulk Upload & Template Download ---
  const handleDownloadTemplate = () => {
    const header = [
      "lastName",
      "firstName",
      "middleName",
      "phoneNumber",
      "email",
      "status",
    ].join(",");

    const sampleRows = [
      [
        "Mkhonta",
        "Thabo",
        "Sipho",
        "+268 7600 1122",
        "t.mkhonta@school.ac.sz",
        "Active",
      ]
        .map(escapeCsvCell)
        .join(","),
      [
        "Gamedze",
        "Zinhle",
        "",
        "+268 7811 3344",
        "z.gamedze@school.ac.sz",
        "Inactive",
      ]
        .map(escapeCsvCell)
        .join(","),
    ];

    const csvContent = "\uFEFF" + [header, ...sampleRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "teachers-upload-template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice("Downloaded teachers upload template (CSV).");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    setUploadSummary(null);

    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".csv")) {
      setUploadError(
        "Please upload a .csv file (fill the downloaded CSV template in Excel or Google Sheets and save as CSV).",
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
        setUploadError("The CSV file has no teacher rows below the header.");
        e.target.value = "";
        return;
      }

      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const lastIdx = headers.indexOf("lastname");
      const firstIdx = headers.indexOf("firstname");
      const middleIdx = headers.indexOf("middlename");
      const phoneIdx = headers.indexOf("phonenumber");
      const emailIdx = headers.indexOf("email");
      const statusIdx = headers.indexOf("status");

      if (lastIdx === -1 || firstIdx === -1 || emailIdx === -1) {
        setUploadError(
          "CSV must include 'lastName', 'firstName', and 'email' columns. Download the template to match the expected format.",
        );
        e.target.value = "";
        return;
      }

      const imported: Teacher[] = [];
      let skipped = 0;

      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const lName = cols[lastIdx]?.trim() ?? "";
        const fName = cols[firstIdx]?.trim() ?? "";
        const tEmail = cols[emailIdx]?.trim() ?? "";

        if (!lName || !fName || !tEmail) {
          skipped++;
          continue;
        }

        const mName = middleIdx >= 0 ? cols[middleIdx]?.trim() : "";
        const tPhone =
          phoneIdx >= 0 && cols[phoneIdx]?.trim()
            ? cols[phoneIdx].trim()
            : "N/A";
        const rawStatus = statusIdx >= 0 ? cols[statusIdx]?.trim() : "Active";
        const normalizedStatus: TeacherStatus =
          rawStatus === "Inactive" ? "Inactive" : "Active";

        imported.push({
          id: `tch-${Date.now()}-${i}`,
          lastName: lName,
          firstName: fName,
          middleName: mName || undefined,
          phoneNumber: tPhone,
          email: tEmail,
          status: normalizedStatus,
        });
      }

      if (imported.length === 0) {
        setUploadError(
          "No valid teacher rows (with lastName, firstName, and email) were found.",
        );
        e.target.value = "";
        return;
      }

      setTeachers((prev) => [...prev, ...imported]);
      setUploadSummary(
        `Imported ${imported.length} teacher${
          imported.length === 1 ? "" : "s"
        }${
          skipped > 0
            ? ` (${skipped} incomplete row${skipped === 1 ? "" : "s"} skipped)`
            : ""
        }.`,
      );
      showNotice(`Imported ${imported.length} teachers.`);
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

  const hasActiveFilters = searchQuery.trim() !== "" || filterStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const filteredAndSortedTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = teachers.filter((teacher) => {
      if (filterStatus !== "all" && teacher.status !== filterStatus) {
        return false;
      }

      if (q) {
        const full = formatTeacherName(teacher).toLowerCase();
        const phone = teacher.phoneNumber.toLowerCase();
        const mail = teacher.email.toLowerCase();
        if (!full.includes(q) && !phone.includes(q) && !mail.includes(q)) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const valA =
        sortColumn === "fullName" ? formatTeacherName(a) : a[sortColumn];
      const valB =
        sortColumn === "fullName" ? formatTeacherName(b) : b[sortColumn];
      const cmp = valA.localeCompare(valB, undefined, { sensitivity: "base" });
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [teachers, searchQuery, filterStatus, sortColumn, sortDirection]);

  const totalFiltered = filteredAndSortedTeachers.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedTeachers = filteredAndSortedTeachers.slice(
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

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Impersonation Banner */}
      {activeImpersonation && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <LogIn className="h-4 w-4 text-primary shrink-0" />
            <span>
              Viewing session as{" "}
              <span className="font-semibold">
                {formatTeacherName(activeImpersonation)}
              </span>{" "}
              <span className="font-mono text-xs text-muted-foreground">
                ({activeImpersonation.email})
              </span>
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveImpersonation(null);
              showNotice("Exited teacher session.");
            }}
          >
            Exit Impersonation
          </Button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Staff &amp; Access
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Teachers Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Add or bulk-upload teachers, edit contact details and status, reset
            passwords, or log in as a teacher.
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
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            {teachers.length} {teachers.length === 1 ? "Teacher" : "Teachers"}
          </Badge>
        </div>
      </div>

      {/* Top Section: Add / Edit Teacher + Bulk Upload */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Individual Add / Edit Teacher Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Teacher Details
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 text-primary" />
                    Add Teacher Individually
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
              Last name, first name, phone number, and email address are
              required; middle name is optional.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveIndividual} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="teacherLastName"
                    className="text-sm font-medium"
                  >
                    Last Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="teacherLastName"
                    placeholder="e.g. Dlamini"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="teacherFirstName"
                    className="text-sm font-medium"
                  >
                    First Name <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="teacherFirstName"
                    placeholder="e.g. Themba"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="teacherMiddleName"
                    className="text-sm font-medium"
                  >
                    Middle Name{" "}
                    <span className="text-xs text-muted-foreground font-normal">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    id="teacherMiddleName"
                    placeholder="e.g. Sandile"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="teacherPhone" className="text-sm font-medium">
                    Phone Number <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="teacherPhone"
                    type="tel"
                    placeholder="+268 7612 3456"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="teacherEmail" className="text-sm font-medium">
                    Email Address <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="teacherEmail"
                    type="email"
                    placeholder="teacher@school.ac.sz"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="teacherStatus"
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
                    <SelectTrigger id="teacherStatus" className="w-full">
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
                      Save Teacher Changes
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Teacher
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
              Bulk Upload Teachers
            </CardTitle>
            <CardDescription>
              Download the template, fill in teacher records, and upload to add
              teachers in bulk.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3.5 space-y-2">
              <p className="text-xs font-medium">
                1. Download template with columns:
              </p>
              <p className="font-mono text-[11px] text-muted-foreground break-words">
                lastName, firstName, middleName, phoneNumber, email, status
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
                htmlFor="bulkTeachersInput"
                className="text-xs font-medium block"
              >
                2. Upload Completed Spreadsheet (.csv)
              </label>
              <input
                ref={fileInputRef}
                id="bulkTeachersInput"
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

      {/* Filterable, Sortable & Paginated Teachers Table */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <GraduationCap className="h-4 w-4 text-primary" />
                Teachers Directory
              </CardTitle>
              <CardDescription>
                Filter teachers, sort by column headers, edit details, reset
                passwords, or log in as a teacher.
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Showing {filteredAndSortedTeachers.length} of {teachers.length}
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
            </div>
          </div>

          {/* Labeled Filter Controls */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5 lg:col-span-2">
              <label
                htmlFor="filterTeacherSearch"
                className="text-xs font-medium text-muted-foreground"
              >
                Search Teacher
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="filterTeacherSearch"
                  placeholder="Name, phone number, or email..."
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
                htmlFor="filterTeacherStatus"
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
                <SelectTrigger id="filterTeacherStatus" className="w-full">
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
                    Teacher Name
                    {renderSortIcon("fullName")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("phoneNumber")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Phone Number
                    {renderSortIcon("phoneNumber")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("email")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Email Address
                    {renderSortIcon("email")}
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

                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTeachers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {teachers.length === 0
                      ? "No teachers added yet."
                      : "No teachers match the selected filters."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTeachers.map((teacher) => (
                  <TableRow
                    key={teacher.id}
                    className={
                      editingId === teacher.id ? "bg-primary/5" : undefined
                    }
                  >
                    <TableCell className="pl-6 font-semibold">
                      {formatTeacherName(teacher)}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {teacher.phoneNumber}
                    </TableCell>
                    <TableCell className="text-sm">{teacher.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          teacher.status === "Active" ? "default" : "secondary"
                        }
                        className="text-[11px]"
                      >
                        {teacher.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(teacher)}
                          className="gap-1.5"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenPasswordReset(teacher)}
                          className="gap-1.5"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset Password
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setImpersonateTarget(teacher)}
                          className="gap-1.5"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          Login as Teacher
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Delete ${formatTeacherName(teacher)}`}
                          onClick={() => setTeacherToDelete(teacher)}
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border px-6 py-4">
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
                  <label htmlFor="teacherPageSizeSelect" className="text-xs">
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
                      id="teacherPageSizeSelect"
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

      {/* Reset Password Dialog */}
      <AlertDialog
        open={!!passwordResetTarget}
        onOpenChange={(open) => {
          if (!open) setPasswordResetTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Reset Password for{" "}
              {passwordResetTarget
                ? formatTeacherName(passwordResetTarget.teacher)
                : "Teacher"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              A temporary password has been generated for{" "}
              <span className="font-semibold text-foreground">
                {passwordResetTarget?.teacher.email}
              </span>
              . Share it securely and prompt the teacher to change it on
              sign-in.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {passwordResetTarget && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
              <code className="font-mono text-sm font-semibold">
                {passwordResetTarget.tempPassword}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyTempPassword}
                className="gap-1.5"
              >
                {copiedPassword ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-primary" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmPasswordReset}>
              Confirm Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Login as Teacher Dialog */}
      <AlertDialog
        open={!!impersonateTarget}
        onOpenChange={(open) => {
          if (!open) setImpersonateTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Login as{" "}
              {impersonateTarget
                ? formatTeacherName(impersonateTarget)
                : "Teacher"}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You will switch to the portal view for{" "}
              <span className="font-semibold text-foreground">
                {impersonateTarget ? formatTeacherName(impersonateTarget) : ""}
              </span>{" "}
              ({impersonateTarget?.email}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmLoginAsTeacher}>
              Continue as Teacher
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Teacher Dialog */}
      <AlertDialog
        open={!!teacherToDelete}
        onOpenChange={(open) => {
          if (!open) setTeacherToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove{" "}
              {teacherToDelete ? formatTeacherName(teacherToDelete) : "teacher"}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {teacherToDelete ? formatTeacherName(teacherToDelete) : ""}
              </span>{" "}
              ({teacherToDelete?.email})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove Teacher
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
