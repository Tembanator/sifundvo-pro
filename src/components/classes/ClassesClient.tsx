"use client";

import React, { useEffect, useState, useTransition } from "react";
import {
  Layers,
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
import {
  deleteSchoolClassAction,
  saveSchoolClassAction,
  type CurriculumType,
  type SchoolClassRecord,
} from "@/app/actions/classes";

type ClassesClientProps = {
  initialClasses: SchoolClassRecord[];
};

type FeedbackState = {
  message: string;
  variant: "default" | "destructive";
};

type ClassActionResult = {
  ok: boolean;
  error?: string;
  schoolClass?: SchoolClassRecord;
};

export default function ClassesClient({ initialClasses }: ClassesClientProps) {
  const [classes, setClasses] = useState<SchoolClassRecord[]>(initialClasses);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [classToDelete, setClassToDelete] = useState<SchoolClassRecord | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [isPending, startTransition] = useTransition();

  // Form state
  const [name, setName] = useState("");
  const [curriculum, setCurriculum] = useState<CurriculumType>("CBE");
  const [streamsCount, setStreamsCount] = useState("1");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setClasses(initialClasses);
  }, [initialClasses]);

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
    setCurriculum("CBE");
    setStreamsCount("1");
    setFormError(null);
  };

  const handleEdit = (schoolClass: SchoolClassRecord) => {
    setEditingId(schoolClass.id);
    setName(schoolClass.name);
    setCurriculum(schoolClass.curriculum);
    setStreamsCount(String(schoolClass.streamsCount));
    setFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!classToDelete) return;
    const target = classToDelete;

    setDeletingId(target.id);
    setClassToDelete(null);

    startTransition(async () => {
      try {
        const result = (await deleteSchoolClassAction(
          target.id,
        )) as ClassActionResult;
        if (!result.ok) {
          showNotice(result.error ?? "Failed to delete class.", "destructive");
          return;
        }
        setClasses((prev) => prev.filter((item) => item.id !== target.id));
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
    const parsedStreams = Number(streamsCount);

    if (!trimmedName) {
      setFormError("Please enter a class name (e.g. Form 1, Grade 8).");
      return;
    }

    if (
      !Number.isInteger(parsedStreams) ||
      parsedStreams < 1 ||
      parsedStreams > 20
    ) {
      setFormError(
        "Number of streams must be a whole number between 1 and 20.",
      );
      return;
    }

    setFormError(null);
    const wasEditing = Boolean(editingId);

    startTransition(async () => {
      const result = (await saveSchoolClassAction({
        id: editingId ?? undefined,
        name: trimmedName,
        curriculum,
        streamsCount: parsedStreams,
      })) as ClassActionResult;

      if (!result.ok || !result.schoolClass) {
        showNotice(result.error ?? "Failed to save class.", "destructive");
        return;
      }

      const saved = result.schoolClass;
      setClasses((prev) =>
        wasEditing
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved],
      );

      showNotice(
        wasEditing ? `Updated "${saved.name}".` : `Added "${saved.name}".`,
      );
      resetForm();
    });
  };

  const totalStreams = classes.reduce((sum, c) => sum + c.streamsCount, 0);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Academic Structure
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Classes
          </h1>
          <p className="text-sm text-muted-foreground">
            Create and manage class levels for your school, choose whether each
            class is CBE or OBE, and set the number of streams.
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
            {classes.length} {classes.length === 1 ? "Class" : "Classes"} •{" "}
            {totalStreams} {totalStreams === 1 ? "Stream" : "Streams"}
          </Badge>
        </div>
      </div>

      {/* Main Grid: Create/Edit Form + Classes List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Create / Edit Class Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Class
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    Create Class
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
                ? "Update the class name, curriculum type, or number of streams."
                : "Add a new class level and configure its curriculum and streams."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="className" className="text-sm font-medium">
                  Class Name
                </label>
                <Input
                  id="className"
                  placeholder="e.g. Form 1, Grade 8"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="curriculumType"
                    className="text-sm font-medium"
                  >
                    Curriculum Type
                  </label>
                  <Select
                    value={curriculum}
                    onValueChange={(value) => {
                      if (value === "CBE" || value === "OBE") {
                        setCurriculum(value);
                      }
                    }}
                  >
                    <SelectTrigger
                      id="curriculumType"
                      className="w-full font-mono text-xs"
                    >
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CBE" className="font-mono text-xs">
                        CBE (Competency-Based)
                      </SelectItem>
                      <SelectItem value="OBE" className="font-mono text-xs">
                        OBE (Outcomes-Based)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="streamsCount" className="text-sm font-medium">
                    Number of Streams
                  </label>
                  <Input
                    id="streamsCount"
                    type="number"
                    min={1}
                    max={20}
                    className="font-mono"
                    value={streamsCount}
                    onChange={(e) => {
                      setStreamsCount(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}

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
                      {isPending ? "Adding..." : "Add Class"}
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

        {/* Classes List Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-primary" />
              Classes List
            </CardTitle>
            <CardDescription>
              All classes configured for your school, their curriculum type, and
              stream count.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Class</TableHead>
                  <TableHead>Curriculum</TableHead>
                  <TableHead>Streams</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No classes created for your school yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  classes.map((schoolClass) => {
                    const isDeletingThis = deletingId === schoolClass.id;
                    return (
                      <TableRow
                        key={schoolClass.id}
                        className={
                          editingId === schoolClass.id
                            ? "bg-primary/5"
                            : undefined
                        }
                      >
                        <TableCell className="pl-6 font-semibold">
                          {schoolClass.name}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant={
                              schoolClass.curriculum === "CBE"
                                ? "default"
                                : "secondary"
                            }
                            className="font-mono text-[11px]"
                          >
                            {schoolClass.curriculum}
                          </Badge>
                        </TableCell>

                        <TableCell className="font-mono text-sm">
                          {schoolClass.streamsCount}{" "}
                          <span className="text-xs text-muted-foreground font-sans">
                            {schoolClass.streamsCount === 1
                              ? "stream"
                              : "streams"}
                          </span>
                        </TableCell>

                        <TableCell className="pr-6 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleEdit(schoolClass)}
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
                              aria-label={`Delete ${schoolClass.name}`}
                              onClick={() => setClassToDelete(schoolClass)}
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
        open={!!classToDelete}
        onOpenChange={(open) => {
          if (!open) setClassToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {classToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {classToDelete?.name}
              </span>{" "}
              ({classToDelete?.curriculum}, {classToDelete?.streamsCount}{" "}
              {classToDelete?.streamsCount === 1 ? "stream" : "streams"})? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Class
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
