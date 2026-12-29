"use client";

import React, { useState } from "react";
import {
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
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

type Assessment = {
  id: string;
  name: string;
};

const INITIAL_ASSESSMENTS: Assessment[] = [
  { id: "asm-1", name: "Continuous Assessment" },
  { id: "asm-2", name: "Mid-Term Test" },
  { id: "asm-3", name: "End-of-Term Examination" },
];

export default function AssessmentSettingsPage() {
  const [assessments, setAssessments] =
    useState<Assessment[]>(INITIAL_ASSESSMENTS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [assessmentToDelete, setAssessmentToDelete] =
    useState<Assessment | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setNameError(null);
  };

  const handleEdit = (assessment: Assessment) => {
    setEditingId(assessment.id);
    setName(assessment.name);
    setNameError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!assessmentToDelete) return;
    setAssessments((prev) =>
      prev.filter((item) => item.id !== assessmentToDelete.id),
    );
    if (editingId === assessmentToDelete.id) {
      resetForm();
    }
    showNotice(`Deleted "${assessmentToDelete.name}".`);
    setAssessmentToDelete(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Please enter an assessment name.");
      return;
    }

    setNameError(null);

    if (editingId) {
      setAssessments((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, name: trimmedName } : item,
        ),
      );
      showNotice(`Updated "${trimmedName}".`);
    } else {
      const newAssessment: Assessment = {
        id: `asm-${Date.now()}`,
        name: trimmedName,
      };
      setAssessments((prev) => [...prev, newAssessment]);
      showNotice(`Added "${trimmedName}".`);
    }

    resetForm();
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            School &amp; Rules
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Assessments Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, rename, or remove assessment types used across your school.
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
                ? "Update the name of this assessment."
                : "Enter a name for the new assessment."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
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
                <Button type="submit" className="flex-1 gap-1.5">
                  {editingId ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Save Changes
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add Assessment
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

        {/* Assessments List Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Assessments List
            </CardTitle>
            <CardDescription>
              All created assessments. Edit a name or delete an item if no
              longer needed.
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
                      No assessments created yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  assessments.map((assessment) => (
                    <TableRow
                      key={assessment.id}
                      className={
                        editingId === assessment.id ? "bg-primary/5" : undefined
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
                            aria-label={`Delete ${assessment.name}`}
                            onClick={() => setAssessmentToDelete(assessment)}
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
