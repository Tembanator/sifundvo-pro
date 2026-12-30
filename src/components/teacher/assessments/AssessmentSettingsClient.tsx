"use client";

import React, { useEffect, useState, useTransition } from "react";
import {
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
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
  deleteAssessmentAction,
  saveAssessmentAction,
  type AssessmentRecord,
} from "@/app/actions/assessments";

type AssessmentSettingsClientProps = {
  academicYear: string;
  initialAssessments: AssessmentRecord[];
};

type FeedbackState = {
  message: string;
  variant: "default" | "destructive";
};

type AssessmentActionResult = {
  ok: boolean;
  error?: string;
  assessment?: AssessmentRecord;
};

export default function AssessmentSettingsClient({
  academicYear,
  initialAssessments,
}: AssessmentSettingsClientProps) {
  const [assessments, setAssessments] =
    useState<AssessmentRecord[]>(initialAssessments);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [assessmentToDelete, setAssessmentToDelete] =
    useState<AssessmentRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  useEffect(() => {
    setAssessments(initialAssessments);
  }, [initialAssessments]);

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
    setName("");
    setNameError(null);
  };

  const handleEdit = (assessment: AssessmentRecord) => {
    setEditingId(assessment.id);
    setName(assessment.name);
    setNameError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!assessmentToDelete) return;
    const target = assessmentToDelete;
    const previous = assessments;

    setDeletingId(target.id);
    setAssessmentToDelete(null);

    startTransition(async () => {
      try {
        const result = (await deleteAssessmentAction(
          target.id,
        )) as AssessmentActionResult;
        if (!result.ok) {
          setAssessments(previous);
          showNotice(
            result.error ?? "Failed to delete assessment.",
            "destructive",
          );
          return;
        }
        setAssessments((prev) => prev.filter((item) => item.id !== target.id));
        if (editingId === target.id) {
          resetForm();
        }
        showNotice(`Deleted "${target.name}".`);
      } finally {
        setDeletingId(null);
      }
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Please enter an assessment name.");
      return;
    }

    setNameError(null);
    const previous = assessments;
    const wasEditing = Boolean(editingId);

    startTransition(async () => {
      const result = (await saveAssessmentAction({
        id: editingId ?? undefined,
        name: trimmedName,
      })) as AssessmentActionResult;

      if (!result.ok || !result.assessment) {
        setAssessments(previous);
        showNotice(result.error ?? "Failed to save assessment.", "destructive");
        return;
      }

      const saved = result.assessment;
      setAssessments((prev) =>
        wasEditing
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved],
      );

      showNotice(
        wasEditing
          ? `Updated "${saved.name}" (${academicYear}).`
          : `Added "${saved.name}" (${academicYear}).`,
      );
      resetForm();
    });
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            School &amp; Rules • {academicYear}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assessments Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, rename, or remove assessment types for your school&apos;s
            current academic year ({academicYear}).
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
          <Badge variant="outline" className="font-mono text-xs">
            {assessments.length}{" "}
            {assessments.length === 1 ? "Assessment" : "Assessments"}
          </Badge>
        </div>
      </div>

      {/* Main Grid: Form + Assessments List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Create / Edit Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Assessment
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    Create Assessment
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
              {editingId
                ? `Update the assessment name for ${academicYear}.`
                : `Enter a name for the new assessment under ${academicYear}.`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="assessmentAcademicYear"
                  className="text-sm font-medium"
                >
                  Academic Year (Current)
                </label>
                <Input
                  id="assessmentAcademicYear"
                  value={academicYear}
                  disabled
                  readOnly
                  className="font-mono bg-muted text-muted-foreground cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="assessmentName" className="text-sm font-medium">
                  Assessment Name
                </label>
                <Input
                  id="assessmentName"
                  placeholder="e.g. Monthly Test, Practical, Final Exam"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                />
                {nameError && (
                  <p className="text-xs font-medium text-destructive">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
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
                      {isPending ? "Adding..." : "Add Assessment"}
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

        {/* Assessments List Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Assessments List ({academicYear})
            </CardTitle>
            <CardDescription>
              Assessments for your school&apos;s current academic year (
              {academicYear}).
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Assessment Name</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assessments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No assessments created for {academicYear} yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  assessments.map((assessment) => {
                    const isDeletingThis = deletingId === assessment.id;
                    return (
                      <TableRow
                        key={assessment.id}
                        className={
                          editingId === assessment.id
                            ? "bg-primary/5"
                            : undefined
                        }
                      >
                        <TableCell className="pl-6 font-semibold">
                          {assessment.name}
                        </TableCell>

                        <TableCell className="pr-6 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleEdit(assessment)}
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
                              aria-label={`Delete ${assessment.name}`}
                              onClick={() => setAssessmentToDelete(assessment)}
                              className="gap-1.5 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              {isDeletingThis ? "Deleting..." : "Delete"}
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
        open={!!assessmentToDelete}
        onOpenChange={(open) => {
          if (!open) setAssessmentToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {assessmentToDelete?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {assessmentToDelete?.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Assessment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
