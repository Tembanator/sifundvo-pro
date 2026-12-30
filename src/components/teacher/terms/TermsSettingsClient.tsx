"use client";

import React, { useEffect, useState, useTransition } from "react";
import {
  CalendarRange,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Star,
  Flag,
  X,
  RotateCcw,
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
import {
  deleteSchoolTermAction,
  getTermsForSchool,
  saveSchoolTermAction,
  setCurrentTermAction,
  type SchoolTermRecord,
} from "@/app/actions/terms";

type TermsSettingsClientProps = {
  academicYear: string;
  academicYearOptions?: string[];
  initialTerms: SchoolTermRecord[];
};

type FeedbackState = {
  message: string;
  variant: "default" | "destructive";
};

type TermActionResult = {
  ok: boolean;
  error?: string;
  term?: SchoolTermRecord;
};

const FALLBACK_YEARS = ["2025", "2026", "2027"];

export default function TermsSettingsClient({
  academicYear,
  academicYearOptions,
  initialTerms,
}: TermsSettingsClientProps) {
  const yearChoices =
    academicYearOptions && academicYearOptions.length > 0
      ? academicYearOptions
      : FALLBACK_YEARS.includes(academicYear)
        ? FALLBACK_YEARS
        : [academicYear, ...FALLBACK_YEARS];

  const [terms, setTerms] = useState<SchoolTermRecord[]>(initialTerms);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [termToDelete, setTermToDelete] = useState<SchoolTermRecord | null>(
    null,
  );
  const [deletingTermId, setDeletingTermId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  // Form state locked to the school's current academicYear
  const [formAcademicYear, setFormAcademicYear] =
    useState<string>(academicYear);
  const [termName, setTermName] = useState("");
  const [openingDate, setOpeningDate] = useState("");
  const [closingDate, setClosingDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [isFinalTerm, setIsFinalTerm] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    setFormAcademicYear(academicYear);
    setTerms(initialTerms);
  }, [academicYear, initialTerms]);

  const showNotice = (
    message: string,
    variant: "default" | "destructive" = "default",
  ) => {
    setFeedback({ message, variant });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormAcademicYear(academicYear);
    setTermName("");
    setOpeningDate("");
    setClosingDate("");
    setIsCurrent(false);
    setIsFinalTerm(false);
    setDateError(null);
  };

  const handleEditTerm = (term: SchoolTermRecord) => {
    setEditingId(term.id);
    setFormAcademicYear(academicYear);
    setTermName(term.name);
    setOpeningDate(term.openingDate);
    setClosingDate(term.closingDate);
    setIsCurrent(term.isCurrent);
    setIsFinalTerm(term.isFinalTerm);
    setDateError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!termToDelete) return;
    const target = termToDelete;
    const previous = terms;

    setDeletingTermId(target.id);
    setTermToDelete(null);

    startTransition(async () => {
      try {
        const result = (await deleteSchoolTermAction(
          target.id,
        )) as TermActionResult;
        if (!result.ok) {
          setTerms(previous);
          showNotice(result.error ?? "Failed to delete term.", "destructive");
          return;
        }
        setTerms((prev) => prev.filter((t) => t.id !== target.id));
        if (editingId === target.id) {
          resetForm();
        }
        showNotice(`Deleted "${target.name}".`);
      } finally {
        setDeletingTermId(null);
      }
    });
  };

  const handleSetCurrentQuick = (termId: string) => {
    const previous = terms;

    setTerms((prev) =>
      prev.map((t) => ({
        ...t,
        isCurrent: t.id === termId,
      })),
    );

    startTransition(async () => {
      const result = (await setCurrentTermAction(
        termId,
        academicYear,
      )) as TermActionResult;
      if (!result.ok) {
        setTerms(previous);
        showNotice(
          result.error ?? "Failed to update active current term.",
          "destructive",
        );
        return;
      }
      showNotice("Updated active current term.");
    });
  };

  const handleSaveTerm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDateError(null);

    const lockedYear = academicYear;
    const cleanName = termName.trim() || `Term ${terms.length + 1}`;

    if (!openingDate || !closingDate) {
      setDateError("Both opening and closing dates are required.");
      return;
    }

    if (closingDate < openingDate) {
      setDateError("Closing date cannot be earlier than the opening date.");
      return;
    }

    const previous = terms;
    const wasEditing = Boolean(editingId);

    startTransition(async () => {
      const result = (await saveSchoolTermAction({
        id: editingId ?? undefined,
        academicYear: lockedYear,
        name: cleanName,
        openingDate,
        closingDate,
        isCurrent,
        isFinalTerm,
      })) as TermActionResult;

      if (!result.ok || !result.term) {
        setTerms(previous);
        showNotice(result.error ?? "Failed to save term.", "destructive");
        return;
      }

      try {
        const refreshed = await getTermsForSchool(lockedYear);
        setTerms(refreshed);
      } catch {
        // Non-fatal; save already persisted to database
      }

      showNotice(
        wasEditing
          ? `Updated "${cleanName}" for ${lockedYear}.`
          : `Saved "${cleanName}" under ${lockedYear}.`,
      );
      resetForm();
    });
  };

  const currentTerm = terms.find((t) => t.isCurrent);
  const finalTerm = terms.find((t) => t.isFinalTerm);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            School &amp; Rules • {academicYear}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Terms Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Create and edit terms with opening and closing dates, set the
            current term, and mark the single final term of the year.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {feedback && (
            <Badge
              variant={
                feedback.variant === "destructive" ? "destructive" : "default"
              }
              className="gap-1"
            >
              {feedback.variant === "destructive" ? (
                <AlertCircle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {feedback.message}
            </Badge>
          )}
          {currentTerm && (
            <Badge variant="outline" className="font-mono text-xs gap-1">
              <Star className="h-3 w-3 text-primary" />
              Current: {currentTerm.name}
            </Badge>
          )}
          {finalTerm && (
            <Badge variant="secondary" className="font-mono text-xs gap-1">
              <Flag className="h-3 w-3 text-accent" />
              Final: {finalTerm.name}
            </Badge>
          )}
        </div>
      </div>

      {/* Main Grid: Create / Edit Form + Terms List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Create / Edit Term Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Term
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    Create New Term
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
              Terms are tied to the school&apos;s current academic year (
              {academicYear}). Change the academic year in School Settings.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSaveTerm} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="formAcademicYear"
                  className="text-sm font-medium"
                >
                  Academic Year (Locked to Current)
                </label>
                <select
                  id="formAcademicYear"
                  name="academicYear"
                  value={formAcademicYear}
                  disabled
                  aria-disabled="true"
                  className="flex h-9 w-full rounded-md border border-input bg-muted px-3 py-1 text-sm font-mono text-muted-foreground shadow-xs cursor-not-allowed opacity-70"
                >
                  {yearChoices.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="termName" className="text-sm font-medium">
                  Term Name
                </label>
                <Input
                  id="termName"
                  placeholder="e.g. Term 1, Term 2, Term 3"
                  value={termName}
                  onChange={(e) => setTermName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="openingDate" className="text-sm font-medium">
                    Opening Date
                  </label>
                  <Input
                    id="openingDate"
                    type="date"
                    required
                    value={openingDate}
                    onChange={(e) => {
                      setOpeningDate(e.target.value);
                      setDateError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="closingDate" className="text-sm font-medium">
                    Closing Date
                  </label>
                  <Input
                    id="closingDate"
                    type="date"
                    required
                    value={closingDate}
                    onChange={(e) => {
                      setClosingDate(e.target.value);
                      setDateError(null);
                    }}
                  />
                </div>
              </div>

              {dateError && (
                <p className="text-xs font-medium text-destructive">
                  {dateError}
                </p>
              )}

              {/* Toggles for Current Term & Final Term of Year */}
              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 cursor-pointer hover:border-primary/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={isCurrent}
                    onChange={(e) => setIsCurrent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-primary rounded"
                  />
                  <div className="space-y-0.5">
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 text-primary" />
                      Current Term
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Marks this term as active for mark entry and reporting.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 rounded-lg border border-border bg-background p-3 cursor-pointer hover:border-primary/40 transition-colors">
                  <input
                    type="checkbox"
                    checked={isFinalTerm}
                    onChange={(e) => setIsFinalTerm(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-primary rounded"
                  />
                  <div className="space-y-0.5">
                    <span className="text-sm font-medium flex items-center gap-1.5">
                      <Flag className="h-3.5 w-3.5 text-accent" />
                      Final Term of the Year
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Only one term can be the final term; selecting this
                      replaces any previous final term.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 gap-1.5"
                >
                  {editingId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      {isPending ? "Saving..." : "Save Changes"}
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      {isPending ? "Adding..." : "Add Term"}
                    </>
                  )}
                </Button>

                {editingId && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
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

        {/* Created Terms List */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarRange className="h-4 w-4 text-primary" />
              Terms ({academicYear})
            </CardTitle>
            <CardDescription>
              Terms belonging to your school&apos;s current academic year (
              {academicYear}).
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Term</TableHead>
                  <TableHead>Opening – Closing</TableHead>
                  <TableHead>Flags</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {terms.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No terms created for {academicYear}.
                    </TableCell>
                  </TableRow>
                ) : (
                  terms.map((term) => {
                    const isDeletingThisTerm = deletingTermId === term.id;
                    return (
                      <TableRow
                        key={term.id}
                        className={
                          editingId === term.id ? "bg-primary/5" : undefined
                        }
                      >
                        <TableCell className="pl-6 font-semibold">
                          {term.name}
                        </TableCell>

                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {term.openingDate || "—"} → {term.closingDate || "—"}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {term.isCurrent ? (
                              <Badge variant="default" className="text-[11px]">
                                Current
                              </Badge>
                            ) : (
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleSetCurrentQuick(term.id)}
                                className="text-[11px] font-medium text-muted-foreground hover:text-primary underline underline-offset-2 cursor-pointer disabled:opacity-50"
                              >
                                Set Current
                              </button>
                            )}

                            {term.isFinalTerm && (
                              <Badge
                                variant="secondary"
                                className="text-[11px]"
                              >
                                Final Term
                              </Badge>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="pr-6 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleEditTerm(term)}
                              className="gap-1.5"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isPending}
                              aria-label={`Delete ${term.name}`}
                              onClick={() => setTermToDelete(term)}
                              className="gap-1.5 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {isDeletingThisTerm ? "Deleting..." : "Delete"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!termToDelete}
        onOpenChange={(open) => {
          if (!open) setTermToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {termToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {termToDelete?.name}
              </span>
              {termToDelete?.isCurrent && " (currently active term)"}? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Term
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
