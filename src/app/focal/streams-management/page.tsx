"use client";

import React, { useState } from "react";
import {
  GitBranch,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  RotateCcw,
  Users,
  GraduationCap,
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

type ClassOption = {
  id: string;
  name: string;
};

type TeacherOption = {
  id: string;
  name: string;
};

type SchoolStream = {
  id: string;
  name: string;
  classId: string;
  className: string;
  learnersCount: number;
  classTeacherId: string;
  classTeacherName: string;
};

const AVAILABLE_CLASSES: ClassOption[] = [
  { id: "cls-1", name: "Form 1" },
  { id: "cls-2", name: "Form 2" },
  { id: "cls-3", name: "Form 3" },
  { id: "cls-4", name: "Form 4" },
  { id: "cls-5", name: "Form 5" },
];

const AVAILABLE_TEACHERS: TeacherOption[] = [
  { id: "tch-1", name: "M. Dlamini" },
  { id: "tch-2", name: "S. Nkambule" },
  { id: "tch-3", name: "N. Zwane" },
  { id: "tch-4", name: "B. Mamba" },
  { id: "tch-5", name: "T. Khumalo" },
];

const INITIAL_STREAMS: SchoolStream[] = [
  {
    id: "str-1",
    name: "Stream A",
    classId: "cls-1",
    className: "Form 1",
    learnersCount: 38,
    classTeacherId: "tch-1",
    classTeacherName: "M. Dlamini",
  },
  {
    id: "str-2",
    name: "Stream B",
    classId: "cls-1",
    className: "Form 1",
    learnersCount: 36,
    classTeacherId: "tch-2",
    classTeacherName: "S. Nkambule",
  },
  {
    id: "str-3",
    name: "Stream A",
    classId: "cls-2",
    className: "Form 2",
    learnersCount: 41,
    classTeacherId: "tch-3",
    classTeacherName: "N. Zwane",
  },
  {
    id: "str-4",
    name: "Stream A",
    classId: "cls-3",
    className: "Form 3",
    learnersCount: 42,
    classTeacherId: "tch-4",
    classTeacherName: "B. Mamba",
  },
];

export default function StreamsSettingsPage() {
  const [streams, setStreams] = useState<SchoolStream[]>(INITIAL_STREAMS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [streamToDelete, setStreamToDelete] = useState<SchoolStream | null>(
    null,
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [classId, setClassId] = useState<string>(
    AVAILABLE_CLASSES[0]?.id ?? "",
  );
  const [classTeacherId, setClassTeacherId] = useState<string>(
    AVAILABLE_TEACHERS[0]?.id ?? "",
  );
  const [formError, setFormError] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setClassId(AVAILABLE_CLASSES[0]?.id ?? "");
    setClassTeacherId(AVAILABLE_TEACHERS[0]?.id ?? "");
    setFormError(null);
  };

  const handleEdit = (stream: SchoolStream) => {
    setEditingId(stream.id);
    setName(stream.name);
    setClassId(stream.classId);
    setClassTeacherId(stream.classTeacherId);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmDelete = () => {
    if (!streamToDelete) return;
    setStreams((prev) => prev.filter((item) => item.id !== streamToDelete.id));
    if (editingId === streamToDelete.id) {
      resetForm();
    }
    showNotice(
      `Deleted "${streamToDelete.name}" (${streamToDelete.className}).`,
    );
    setStreamToDelete(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const selectedClass = AVAILABLE_CLASSES.find((c) => c.id === classId);
    const selectedTeacher = AVAILABLE_TEACHERS.find(
      (t) => t.id === classTeacherId,
    );

    if (!trimmedName) {
      setFormError("Please enter a stream name (e.g. Stream A, Stream B).");
      return;
    }

    if (!selectedClass) {
      setFormError("Please select a class to link this stream to.");
      return;
    }

    if (!selectedTeacher) {
      setFormError("Please select a class teacher for this stream.");
      return;
    }

    setFormError(null);

    if (editingId) {
      setStreams((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: trimmedName,
                classId: selectedClass.id,
                className: selectedClass.name,
                classTeacherId: selectedTeacher.id,
                classTeacherName: selectedTeacher.name,
              }
            : item,
        ),
      );
      showNotice(`Updated "${trimmedName}" (${selectedClass.name}).`);
    } else {
      const newStream: SchoolStream = {
        id: `str-${Date.now()}`,
        name: trimmedName,
        classId: selectedClass.id,
        className: selectedClass.name,
        learnersCount: 0,
        classTeacherId: selectedTeacher.id,
        classTeacherName: selectedTeacher.name,
      };
      setStreams((prev) => [...prev, newStream]);
      showNotice(`Added "${trimmedName}" to ${selectedClass.name}.`);
    }

    resetForm();
  };

  const totalLearners = streams.reduce((sum, s) => sum + s.learnersCount, 0);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Academic Structure
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Streams Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Create streams linked to a class, assign a class teacher, and see
            learner counts per stream.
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
            <GitBranch className="h-3.5 w-3.5 text-primary" />
            {streams.length} {streams.length === 1 ? "Stream" : "Streams"}
          </Badge>
          <Badge variant="secondary" className="font-mono text-xs gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-accent" />
            {totalLearners} Learners
          </Badge>
        </div>
      </div>

      {/* Main Grid: Create/Edit Form + Streams Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Create / Edit Stream Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-accent" />
                    Edit Stream
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-primary" />
                    Create Stream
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
                ? "Update the stream name, linked class, or class teacher."
                : "Link a new stream to a class and assign its class teacher."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="streamName" className="text-sm font-medium">
                    Stream Name
                  </label>
                  <Input
                    id="streamName"
                    placeholder="e.g. Stream A, Stream B"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="linkedClass" className="text-sm font-medium">
                    Linked Class
                  </label>
                  <Select
                    value={classId}
                    onValueChange={(value) => {
                      if (value) {
                        setClassId(value);
                        if (formError) setFormError(null);
                      }
                    }}
                  >
                    <SelectTrigger
                      id="linkedClass"
                      className="w-full font-medium"
                    >
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {AVAILABLE_CLASSES.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id}>
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="classTeacher" className="text-sm font-medium">
                  Class Teacher
                </label>
                <Select
                  value={classTeacherId}
                  onValueChange={(value) => {
                    if (value) {
                      setClassTeacherId(value);
                      if (formError) setFormError(null);
                    }
                  }}
                >
                  <SelectTrigger id="classTeacher" className="w-full">
                    <SelectValue placeholder="Select class teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_TEACHERS.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formError && (
                <p className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}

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
                      Add Stream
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

        {/* Streams List Card */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GitBranch className="h-4 w-4 text-primary" />
              Streams List
            </CardTitle>
            <CardDescription>
              All streams linked to classes, their learner count, and assigned
              class teacher.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Stream</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Learners</TableHead>
                  <TableHead>Class Teacher</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {streams.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No streams created yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  streams.map((stream) => (
                    <TableRow
                      key={stream.id}
                      className={
                        editingId === stream.id ? "bg-primary/5" : undefined
                      }
                    >
                      <TableCell className="pl-6 font-semibold">
                        {stream.name}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className="font-mono text-[11px]"
                        >
                          {stream.className}
                        </Badge>
                      </TableCell>

                      <TableCell className="font-mono text-sm">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-muted-foreground" />
                          {stream.learnersCount}{" "}
                          <span className="text-xs text-muted-foreground font-sans">
                            {stream.learnersCount === 1
                              ? "learner"
                              : "learners"}
                          </span>
                        </span>
                      </TableCell>

                      <TableCell className="text-sm">
                        {stream.classTeacherName}
                      </TableCell>

                      <TableCell className="pr-6 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(stream)}
                            className="gap-1.5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Delete ${stream.name} in ${stream.className}`}
                            onClick={() => setStreamToDelete(stream)}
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
        open={!!streamToDelete}
        onOpenChange={(open) => {
          if (!open) setStreamToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {streamToDelete?.name} ({streamToDelete?.className})?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {streamToDelete?.name}
              </span>{" "}
              linked to{" "}
              <span className="font-semibold text-foreground">
                {streamToDelete?.className}
              </span>{" "}
              ({streamToDelete?.learnersCount}{" "}
              {streamToDelete?.learnersCount === 1 ? "learner" : "learners"})?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Stream
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
