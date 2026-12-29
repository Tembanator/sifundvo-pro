"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  RotateCcw,
  Layers,
  ShieldCheck,
  Save,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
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

type Subject = {
  id: string;
  name: string;
  code: string;
};

type AllocationScope = "class" | "stream";
type SubjectNature = "Core" | "Elective";
type SortColumn = "subjectName" | "targetLabel" | "nature";
type SortDirection = "asc" | "desc";
type RuleFilter = "all" | "graded" | "not-graded" | "passing";

type SubjectAllocation = {
  id: string;
  subjectId: string;
  subjectName: string;
  scope: AllocationScope;
  targetId: string;
  targetLabel: string;
  nature: SubjectNature;
  consideredInGrading: boolean;
  isPassingSubject: boolean;
};

type DraftSubjectRule = {
  selected: boolean;
  nature: SubjectNature;
  consideredInGrading: boolean;
  isPassingSubject: boolean;
};

type TargetOption = {
  id: string;
  label: string;
};

const INITIAL_SUBJECTS: Subject[] = [
  { id: "sub-1", name: "Mathematics", code: "MATH" },
  { id: "sub-2", name: "English Language", code: "ENG" },
  { id: "sub-3", name: "siSwati", code: "SIS" },
  { id: "sub-4", name: "ICT", code: "ICT" },
  { id: "sub-5", name: "Physical Science", code: "PHY" },
];

const CLASS_TARGETS: TargetOption[] = [
  { id: "cls-1", label: "Form 1" },
  { id: "cls-2", label: "Form 2" },
  { id: "cls-3", label: "Form 3" },
  { id: "cls-4", label: "Form 4" },
  { id: "cls-5", label: "Form 5" },
];

const STREAM_TARGETS: TargetOption[] = [
  { id: "str-1", label: "Form 1 — Stream A" },
  { id: "str-2", label: "Form 1 — Stream B" },
  { id: "str-3", label: "Form 2 — Stream A" },
  { id: "str-4", label: "Form 3 — Stream A" },
];

const INITIAL_ALLOCATIONS: SubjectAllocation[] = [
  {
    id: "alloc-1",
    subjectId: "sub-1",
    subjectName: "Mathematics",
    scope: "class",
    targetId: "cls-1",
    targetLabel: "Form 1",
    nature: "Core",
    consideredInGrading: true,
    isPassingSubject: true,
  },
  {
    id: "alloc-2",
    subjectId: "sub-2",
    subjectName: "English Language",
    scope: "class",
    targetId: "cls-1",
    targetLabel: "Form 1",
    nature: "Core",
    consideredInGrading: true,
    isPassingSubject: true,
  },
  {
    id: "alloc-3",
    subjectId: "sub-4",
    subjectName: "ICT",
    scope: "stream",
    targetId: "str-1",
    targetLabel: "Form 1 — Stream A",
    nature: "Elective",
    consideredInGrading: true,
    isPassingSubject: false,
  },
];

function buildDraftForTarget(
  subjects: Subject[],
  allocations: SubjectAllocation[],
  scope: AllocationScope,
  targetId: string,
): Record<string, DraftSubjectRule> {
  const draft: Record<string, DraftSubjectRule> = {};
  for (const subject of subjects) {
    const existing = allocations.find(
      (a) =>
        a.scope === scope &&
        a.targetId === targetId &&
        a.subjectId === subject.id,
    );
    draft[subject.id] = existing
      ? {
          selected: true,
          nature: existing.nature,
          consideredInGrading: existing.consideredInGrading,
          isPassingSubject: existing.isPassingSubject,
        }
      : {
          selected: false,
          nature: "Core",
          consideredInGrading: true,
          isPassingSubject: false,
        };
  }
  return draft;
}

export default function SubjectsSettingsPage() {
  // Subjects state
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [subjectError, setSubjectError] = useState<string | null>(null);

  // Allocations state
  const [allocations, setAllocations] =
    useState<SubjectAllocation[]>(INITIAL_ALLOCATIONS);
  const [allocToDelete, setAllocToDelete] = useState<SubjectAllocation | null>(
    null,
  );

  // Step 1: Select Class or Stream
  const [scope, setScope] = useState<AllocationScope>("class");
  const [targetId, setTargetId] = useState<string>(CLASS_TARGETS[0]?.id ?? "");

  // Step 2: Select list of subjects for that Class or Stream
  const [draftRules, setDraftRules] = useState<
    Record<string, DraftSubjectRule>
  >(() =>
    buildDraftForTarget(
      INITIAL_SUBJECTS,
      INITIAL_ALLOCATIONS,
      "class",
      CLASS_TARGETS[0]?.id ?? "",
    ),
  );
  const [allocError, setAllocError] = useState<string | null>(null);

  // Overview table filters & sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [filterScope, setFilterScope] = useState<"all" | AllocationScope>(
    "all",
  );
  const [filterNature, setFilterNature] = useState<"all" | SubjectNature>(
    "all",
  );
  const [filterRule, setFilterRule] = useState<RuleFilter>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("targetLabel");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const [feedback, setFeedback] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  // --- Subject CRUD ---
  const resetSubjectForm = () => {
    setEditingSubjectId(null);
    setSubjectName("");
    setSubjectCode("");
    setSubjectError(null);
  };

  const handleEditSubject = (subject: Subject) => {
    setEditingSubjectId(subject.id);
    setSubjectName(subject.name);
    setSubjectCode(subject.code);
    setSubjectError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDeleteSubject = () => {
    if (!subjectToDelete) return;
    const nextSubjects = subjects.filter((s) => s.id !== subjectToDelete.id);
    const nextAllocations = allocations.filter(
      (a) => a.subjectId !== subjectToDelete.id,
    );
    setSubjects(nextSubjects);
    setAllocations(nextAllocations);
    setDraftRules((prev) => {
      const updated = { ...prev };
      delete updated[subjectToDelete.id];
      return updated;
    });
    if (editingSubjectId === subjectToDelete.id) {
      resetSubjectForm();
    }
    showNotice(`Deleted subject "${subjectToDelete.name}".`);
    setSubjectToDelete(null);
  };

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = subjectName.trim();
    const cleanCode = subjectCode.trim().toUpperCase();

    if (!cleanName) {
      setSubjectError("Please enter a subject name.");
      return;
    }

    setSubjectError(null);

    if (editingSubjectId) {
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === editingSubjectId
            ? { ...s, name: cleanName, code: cleanCode || s.code }
            : s,
        ),
      );
      setAllocations((prev) =>
        prev.map((a) =>
          a.subjectId === editingSubjectId
            ? { ...a, subjectName: cleanName }
            : a,
        ),
      );
      showNotice(`Updated subject "${cleanName}".`);
    } else {
      const id = `sub-${Date.now()}`;
      const derivedCode =
        cleanCode ||
        cleanName
          .replace(/[^A-Za-z]/g, "")
          .slice(0, 4)
          .toUpperCase() ||
        "SUBJ";
      const created: Subject = { id, name: cleanName, code: derivedCode };
      setSubjects((prev) => [...prev, created]);
      setDraftRules((prev) => ({
        ...prev,
        [id]: {
          selected: false,
          nature: "Core",
          consideredInGrading: true,
          isPassingSubject: false,
        },
      }));
      showNotice(`Added subject "${cleanName}".`);
    }

    resetSubjectForm();
  };

  // --- Allocation: Select Target First, Then Subjects ---
  const targetOptions = scope === "class" ? CLASS_TARGETS : STREAM_TARGETS;
  const activeTarget = targetOptions.find((t) => t.id === targetId);

  const handleScopeChange = (nextScope: AllocationScope) => {
    const nextList = nextScope === "class" ? CLASS_TARGETS : STREAM_TARGETS;
    const nextTargetId = nextList[0]?.id ?? "";
    setScope(nextScope);
    setTargetId(nextTargetId);
    setDraftRules(
      buildDraftForTarget(subjects, allocations, nextScope, nextTargetId),
    );
    setAllocError(null);
  };

  const handleTargetChange = (nextTargetId: string) => {
    setTargetId(nextTargetId);
    setDraftRules(
      buildDraftForTarget(subjects, allocations, scope, nextTargetId),
    );
    setAllocError(null);
  };

  const updateDraftRule = (
    subjectId: string,
    patch: Partial<DraftSubjectRule>,
  ) => {
    setAllocError(null);
    setDraftRules((prev) => ({
      ...prev,
      [subjectId]: {
        ...(prev[subjectId] ?? {
          selected: false,
          nature: "Core",
          consideredInGrading: true,
          isPassingSubject: false,
        }),
        ...patch,
      },
    }));
  };

  const handleSelectAllSubjects = (checked: boolean) => {
    setAllocError(null);
    setDraftRules((prev) => {
      const next = { ...prev };
      for (const subject of subjects) {
        next[subject.id] = {
          ...(next[subject.id] ?? {
            selected: false,
            nature: "Core",
            consideredInGrading: true,
            isPassingSubject: false,
          }),
          selected: checked,
        };
      }
      return next;
    });
  };

  const handleSaveTargetAllocations = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTarget) {
      setAllocError(
        `Please select a ${scope === "class" ? "class" : "stream"}.`,
      );
      return;
    }

    const selectedSubjects = subjects.filter((s) => draftRules[s.id]?.selected);

    if (selectedSubjects.length === 0) {
      setAllocError(
        `Select at least one subject to allocate to ${activeTarget.label}.`,
      );
      return;
    }

    setAllocError(null);

    const others = allocations.filter(
      (a) => !(a.scope === scope && a.targetId === targetId),
    );

    const newForTarget: SubjectAllocation[] = selectedSubjects.map((s) => {
      const rule = draftRules[s.id];
      return {
        id: `alloc-${scope}-${targetId}-${s.id}`,
        subjectId: s.id,
        subjectName: s.name,
        scope,
        targetId: activeTarget.id,
        targetLabel: activeTarget.label,
        nature: rule.nature,
        consideredInGrading: rule.consideredInGrading,
        isPassingSubject: rule.isPassingSubject,
      };
    });

    setAllocations([...others, ...newForTarget]);
    showNotice(
      `Saved ${newForTarget.length} subject${newForTarget.length === 1 ? "" : "s"} for ${activeTarget.label}.`,
    );
  };

  const handleConfirmDeleteAllocation = () => {
    if (!allocToDelete) return;
    const nextAllocations = allocations.filter(
      (a) => a.id !== allocToDelete.id,
    );
    setAllocations(nextAllocations);
    if (allocToDelete.scope === scope && allocToDelete.targetId === targetId) {
      setDraftRules(
        buildDraftForTarget(subjects, nextAllocations, scope, targetId),
      );
    }
    showNotice(
      `Removed "${allocToDelete.subjectName}" from ${allocToDelete.targetLabel}.`,
    );
    setAllocToDelete(null);
  };

  // --- Filtering & Sorting for Allocated Subjects Overview ---
  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    filterScope !== "all" ||
    filterNature !== "all" ||
    filterRule !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterScope("all");
    setFilterNature("all");
    setFilterRule("all");
  };

  const filteredAndSortedAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allocations.filter((item) => {
      if (filterScope !== "all" && item.scope !== filterScope) return false;
      if (filterNature !== "all" && item.nature !== filterNature) return false;
      if (filterRule === "graded" && !item.consideredInGrading) return false;
      if (filterRule === "not-graded" && item.consideredInGrading) return false;
      if (filterRule === "passing" && !item.isPassingSubject) return false;

      if (q) {
        const matchesSubject = item.subjectName.toLowerCase().includes(q);
        const matchesTarget = item.targetLabel.toLowerCase().includes(q);
        if (!matchesSubject && !matchesTarget) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      const comparison = a[sortColumn].localeCompare(b[sortColumn], undefined, {
        sensitivity: "base",
      });
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [
    allocations,
    searchQuery,
    filterScope,
    filterNature,
    filterRule,
    sortColumn,
    sortDirection,
  ]);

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

  const selectedCount = subjects.filter(
    (s) => draftRules[s.id]?.selected,
  ).length;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Academic Structure
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Subjects Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Create and edit subjects, then choose a class or stream first to
            select and configure its subjects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge variant="default" className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {feedback}
            </Badge>
          )}
          <Badge variant="outline" className="font-mono text-xs">
            {subjects.length} {subjects.length === 1 ? "Subject" : "Subjects"}
          </Badge>
          <Badge variant="secondary" className="font-mono text-xs">
            {allocations.length}{" "}
            {allocations.length === 1 ? "Allocation" : "Allocations"}
          </Badge>
        </div>
      </div>

      {/* SECTION 1: Create & Edit Subjects */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingSubjectId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Subject
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    Create Subject
                  </>
                )}
              </CardTitle>

              {editingSubjectId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetSubjectForm}
                  className="h-7 px-2 text-xs text-muted-foreground"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Cancel
                </Button>
              )}
            </div>
            <CardDescription>
              {editingSubjectId
                ? "Update the subject name or code."
                : "Add a subject to your school catalogue before allocating it."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveSubject} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="subjectName" className="text-sm font-medium">
                    Subject Name
                  </label>
                  <Input
                    id="subjectName"
                    placeholder="e.g. Mathematics, Biology"
                    value={subjectName}
                    onChange={(e) => {
                      setSubjectName(e.target.value);
                      if (subjectError) setSubjectError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="subjectCode" className="text-sm font-medium">
                    Code
                  </label>
                  <Input
                    id="subjectCode"
                    placeholder="MATH"
                    className="font-mono uppercase"
                    value={subjectCode}
                    onChange={(e) => setSubjectCode(e.target.value)}
                  />
                </div>
              </div>

              {subjectError && (
                <p className="text-xs font-medium text-destructive">
                  {subjectError}
                </p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Button type="submit" className="flex-1 gap-1.5">
                  {editingSubjectId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Save Subject
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Subject
                    </>
                  )}
                </Button>

                {editingSubjectId && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetSubjectForm}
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

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-4 w-4 text-primary" />
              Subjects Catalogue
            </CardTitle>
            <CardDescription>
              All subjects available for allocation across classes and streams.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Subject</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subjects.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No subjects created yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  subjects.map((subject) => (
                    <TableRow
                      key={subject.id}
                      className={
                        editingSubjectId === subject.id
                          ? "bg-primary/5"
                          : undefined
                      }
                    >
                      <TableCell className="pl-6 font-semibold">
                        {subject.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-xs">
                          {subject.code}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditSubject(subject)}
                            className="gap-1.5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Delete ${subject.name}`}
                            onClick={() => setSubjectToDelete(subject)}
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
          </CardContent>
        </Card>
      </div>

      {/* SECTION 2: Select Class/Stream First, Then Select List of Subjects */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4 text-accent" />
            Allocate Subjects by Class or Stream
          </CardTitle>
          <CardDescription>
            Step 1: Choose a class or stream. Step 2: Check the subjects to
            allocate and set Core/Elective, grading, and passing subject rules.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSaveTargetAllocations} className="space-y-6">
            {/* Step 1: Target Selector */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-lg border border-border bg-muted/30 p-4">
              <div className="space-y-1.5">
                <label htmlFor="allocScope" className="text-sm font-medium">
                  1. Allocate By
                </label>
                <Select
                  value={scope}
                  onValueChange={(val) => {
                    if (val === "class" || val === "stream") {
                      handleScopeChange(val);
                    }
                  }}
                >
                  <SelectTrigger
                    id="allocScope"
                    className="w-full bg-background font-mono text-xs"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="class" className="font-mono text-xs">
                      Class Level
                    </SelectItem>
                    <SelectItem value="stream" className="font-mono text-xs">
                      Specific Stream
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="allocTarget" className="text-sm font-medium">
                  Select {scope === "class" ? "Class" : "Stream"}
                </label>
                <Select
                  value={targetId}
                  onValueChange={(val) => {
                    if (val) handleTargetChange(val);
                  }}
                >
                  <SelectTrigger
                    id="allocTarget"
                    className="w-full bg-background font-semibold"
                  >
                    <SelectValue
                      placeholder={
                        scope === "class" ? "Select class" : "Select stream"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {targetOptions.map((opt) => (
                      <SelectItem key={opt.id} value={opt.id}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Step 2: Subjects Checklist */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">
                    2. Select Subjects for {activeTarget?.label ?? "Target"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedCount} of {subjects.length} selected
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectAllSubjects(true)}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectAllSubjects(false)}
                  >
                    Clear All
                  </Button>
                </div>
              </div>

              {subjects.length === 0 ? (
                <div className="rounded-lg border border-border bg-background py-8 text-center text-sm text-muted-foreground">
                  Create subjects in the catalogue above first.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {subjects.map((subject) => {
                    const rule = draftRules[subject.id] ?? {
                      selected: false,
                      nature: "Core" as SubjectNature,
                      consideredInGrading: true,
                      isPassingSubject: false,
                    };

                    return (
                      <div
                        key={subject.id}
                        className={`flex flex-col gap-3 rounded-lg border p-3.5 transition-colors lg:flex-row lg:items-center lg:justify-between ${
                          rule.selected
                            ? "border-primary/40 bg-primary/5"
                            : "border-border bg-background"
                        }`}
                      >
                        <label className="flex items-center gap-3 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={rule.selected}
                            onChange={(e) =>
                              updateDraftRule(subject.id, {
                                selected: e.target.checked,
                              })
                            }
                            className="h-4 w-4 accent-primary rounded"
                          />
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-semibold truncate">
                              {subject.name}
                            </span>
                            <Badge
                              variant="outline"
                              className="font-mono text-[10px]"
                            >
                              {subject.code}
                            </Badge>
                          </div>
                        </label>

                        {rule.selected && (
                          <div className="flex flex-wrap items-center gap-3 pl-7 lg:pl-0">
                            <div className="w-32">
                              <Select
                                value={rule.nature}
                                onValueChange={(val) => {
                                  if (val === "Core" || val === "Elective") {
                                    updateDraftRule(subject.id, {
                                      nature: val,
                                    });
                                  }
                                }}
                              >
                                <SelectTrigger
                                  aria-label={`Type for ${subject.name}`}
                                  className="h-8 bg-background font-mono text-xs"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem
                                    value="Core"
                                    className="font-mono text-xs"
                                  >
                                    Core
                                  </SelectItem>
                                  <SelectItem
                                    value="Elective"
                                    className="font-mono text-xs"
                                  >
                                    Elective
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={rule.consideredInGrading}
                                onChange={(e) =>
                                  updateDraftRule(subject.id, {
                                    consideredInGrading: e.target.checked,
                                  })
                                }
                                className="h-3.5 w-3.5 accent-primary rounded"
                              />
                              Graded
                            </label>

                            <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={rule.isPassingSubject}
                                onChange={(e) =>
                                  updateDraftRule(subject.id, {
                                    isPassingSubject: e.target.checked,
                                  })
                                }
                                className="h-3.5 w-3.5 accent-primary rounded"
                              />
                              Passing Subject
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {allocError && (
              <p className="text-xs font-medium text-destructive">
                {allocError}
              </p>
            )}

            <div className="flex items-center justify-end">
              <Button type="submit" className="gap-2">
                <Save className="h-4 w-4" />
                Save Subjects for {activeTarget?.label ?? "Target"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Allocated Subjects Overview Table (Filterable & Sortable) */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Allocated Subjects Overview
              </CardTitle>
              <CardDescription>
                Filter allocations and click column headers to sort ascending or
                descending.
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-xs">
                Showing {filteredAndSortedAllocations.length} of{" "}
                {allocations.length}
              </Badge>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-7 px-2 text-xs"
                >
                  Reset Filters
                </Button>
              )}
            </div>
          </div>

          {/* Filter Bar with Labels */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <label
                htmlFor="filterSearchInput"
                className="text-xs font-medium text-muted-foreground"
              >
                Search
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="filterSearchInput"
                  aria-label="Search allocated subjects or classes"
                  placeholder="Subject, class, or stream..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="filterScopeSelect"
                className="text-xs font-medium text-muted-foreground"
              >
                Scope
              </label>
              <Select
                value={filterScope}
                onValueChange={(val) => {
                  if (val === "all" || val === "class" || val === "stream") {
                    setFilterScope(val);
                  }
                }}
              >
                <SelectTrigger
                  id="filterScopeSelect"
                  aria-label="Filter by scope"
                  className="w-full font-mono text-xs"
                >
                  <SelectValue placeholder="Scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-mono text-xs">
                    All Scopes (Class &amp; Stream)
                  </SelectItem>
                  <SelectItem value="class" className="font-mono text-xs">
                    By Class Only
                  </SelectItem>
                  <SelectItem value="stream" className="font-mono text-xs">
                    By Stream Only
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="filterNatureSelect"
                className="text-xs font-medium text-muted-foreground"
              >
                Subject Type
              </label>
              <Select
                value={filterNature}
                onValueChange={(val) => {
                  if (val === "all" || val === "Core" || val === "Elective") {
                    setFilterNature(val);
                  }
                }}
              >
                <SelectTrigger
                  id="filterNatureSelect"
                  aria-label="Filter by subject type"
                  className="w-full font-mono text-xs"
                >
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-mono text-xs">
                    All Types (Core &amp; Elective)
                  </SelectItem>
                  <SelectItem value="Core" className="font-mono text-xs">
                    Core Only
                  </SelectItem>
                  <SelectItem value="Elective" className="font-mono text-xs">
                    Elective Only
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="filterRuleSelect"
                className="text-xs font-medium text-muted-foreground"
              >
                Rule
              </label>
              <Select
                value={filterRule}
                onValueChange={(val) => {
                  if (
                    val === "all" ||
                    val === "graded" ||
                    val === "not-graded" ||
                    val === "passing"
                  ) {
                    setFilterRule(val);
                  }
                }}
              >
                <SelectTrigger
                  id="filterRuleSelect"
                  aria-label="Filter by grading or passing rule"
                  className="w-full font-mono text-xs"
                >
                  <SelectValue placeholder="Rule" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-mono text-xs">
                    All Rules
                  </SelectItem>
                  <SelectItem value="graded" className="font-mono text-xs">
                    Considered in Grading
                  </SelectItem>
                  <SelectItem value="not-graded" className="font-mono text-xs">
                    Not Graded
                  </SelectItem>
                  <SelectItem value="passing" className="font-mono text-xs">
                    Passing Subject Only
                  </SelectItem>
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
                    onClick={() => handleSort("subjectName")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Subject
                    {renderSortIcon("subjectName")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("targetLabel")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Target
                    {renderSortIcon("targetLabel")}
                  </button>
                </TableHead>

                <TableHead>
                  <button
                    type="button"
                    onClick={() => handleSort("nature")}
                    className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                  >
                    Type
                    {renderSortIcon("nature")}
                  </button>
                </TableHead>

                <TableHead>Rules</TableHead>
                <TableHead className="pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedAllocations.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {allocations.length === 0
                      ? "No subjects allocated yet."
                      : "No allocations match your current filters."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedAllocations.map((alloc) => (
                  <TableRow key={alloc.id}>
                    <TableCell className="pl-6 font-semibold">
                      {alloc.subjectName}
                    </TableCell>

                    <TableCell>
                      <div className="space-y-0.5">
                        <div className="text-sm font-medium">
                          {alloc.targetLabel}
                        </div>
                        <div className="font-mono text-[10px] uppercase text-muted-foreground">
                          {alloc.scope === "class" ? "By Class" : "By Stream"}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          alloc.nature === "Core" ? "default" : "secondary"
                        }
                        className="font-mono text-[11px]"
                      >
                        {alloc.nature}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge
                          variant={
                            alloc.consideredInGrading ? "outline" : "secondary"
                          }
                          className="text-[11px]"
                        >
                          {alloc.consideredInGrading ? "Graded" : "Not Graded"}
                        </Badge>
                        {alloc.isPassingSubject && (
                          <Badge variant="default" className="text-[11px]">
                            Passing Subject
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="pr-6 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Remove ${alloc.subjectName} allocation`}
                        onClick={() => setAllocToDelete(alloc)}
                        className="gap-1.5 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirm Delete Subject Dialog */}
      <AlertDialog
        open={!!subjectToDelete}
        onOpenChange={(open) => {
          if (!open) setSubjectToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {subjectToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Deleting{" "}
              <span className="font-semibold text-foreground">
                {subjectToDelete?.name}
              </span>{" "}
              will also remove any class or stream allocations linked to it.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteSubject}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Subject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Delete Allocation Dialog */}
      <AlertDialog
        open={!!allocToDelete}
        onOpenChange={(open) => {
          if (!open) setAllocToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove {allocToDelete?.subjectName} allocation?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {allocToDelete?.subjectName}
              </span>{" "}
              from{" "}
              <span className="font-semibold text-foreground">
                {allocToDelete?.targetLabel}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteAllocation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove Allocation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
