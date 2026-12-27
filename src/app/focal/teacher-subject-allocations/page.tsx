"use client";

import React, { useMemo, useState } from "react";
import {
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  RotateCcw,
  Users,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  UserMinus,
  Power,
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

type TeacherOption = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
};

type LearnerOption = {
  id: string;
  lastName: string;
  firstName: string;
  middleName?: string;
  className: string;
  streamName: string;
};

type AllocationLearnerStatus = "Active" | "Inactive";

type AllocationLearnerEntry = {
  learnerId: string;
  status: AllocationLearnerStatus;
};

type TeacherAllocation = {
  id: string;
  teacherId: string;
  className: string;
  streamName: string;
  subjectName: string;
  learners: AllocationLearnerEntry[];
};

type SortColumn =
  | "teacherName"
  | "className"
  | "streamName"
  | "subjectName"
  | "learnerCount";
type SortDirection = "asc" | "desc";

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
const SUBJECT_OPTIONS = [
  "Mathematics",
  "English Language",
  "siSwati",
  "ICT",
  "Physical Science",
  "Biology",
];

const LEARNERS: LearnerOption[] = [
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
];

const INITIAL_ALLOCATIONS: TeacherAllocation[] = [
  {
    id: "talloc-1",
    teacherId: "tch-1",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    learners: [
      { learnerId: "lrn-1", status: "Active" },
      { learnerId: "lrn-2", status: "Inactive" },
    ],
  },
  {
    id: "talloc-2",
    teacherId: "tch-1",
    className: "Form 2",
    streamName: "Stream A",
    subjectName: "ICT",
    learners: [
      { learnerId: "lrn-5", status: "Active" },
      { learnerId: "lrn-6", status: "Active" },
    ],
  },
  {
    id: "talloc-3",
    teacherId: "tch-2",
    className: "Form 1",
    streamName: "Stream A",
    subjectName: "Mathematics",
    learners: [{ learnerId: "lrn-1", status: "Active" }],
  },
  {
    id: "talloc-4",
    teacherId: "tch-3",
    className: "Form 1",
    streamName: "Stream B",
    subjectName: "English Language",
    learners: [{ learnerId: "lrn-4", status: "Active" }],
  },
];

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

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

function belongsToAllocationStream(
  learner: LearnerOption,
  alloc: { className: string; streamName: string },
): boolean {
  return (
    learner.className === alloc.className &&
    learner.streamName === alloc.streamName
  );
}

export default function TeacherSubjectAllocationPage() {
  const [allocations, setAllocations] =
    useState<TeacherAllocation[]>(INITIAL_ALLOCATIONS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [allocationToDelete, setAllocationToDelete] =
    useState<TeacherAllocation | null>(null);
  const [allocationToTransfer, setAllocationToTransfer] =
    useState<TeacherAllocation | null>(null);
  const [transferTargetTeacherId, setTransferTargetTeacherId] =
    useState<string>("");
  const [transferError, setTransferError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create / Edit Allocation form state
  const [teacherId, setTeacherId] = useState<string>(TEACHERS[0]?.id ?? "");
  const [className, setClassName] = useState<string>(CLASS_OPTIONS[0]);
  const [streamName, setStreamName] = useState<string>(STREAM_OPTIONS[0]);
  const [subjectName, setSubjectName] = useState<string>(SUBJECT_OPTIONS[0]);
  const [formError, setFormError] = useState<string | null>(null);

  // Active allocation panel for managing learners
  const [selectedAllocationId, setSelectedAllocationId] = useState<
    string | null
  >(INITIAL_ALLOCATIONS[0]?.id ?? null);
  const [streamRosterSearch, setStreamRosterSearch] = useState("");

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTeacher, setFilterTeacher] = useState<string>("all");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterStream, setFilterStream] = useState<string>("all");
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("teacherName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const teacherMap = useMemo(() => {
    const map = new Map<string, TeacherOption>();
    for (const t of TEACHERS) map.set(t.id, t);
    return map;
  }, []);

  const learnerMap = useMemo(() => {
    const map = new Map<string, LearnerOption>();
    for (const l of LEARNERS) map.set(l.id, l);
    return map;
  }, []);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setEditingId(null);
    setTeacherId(TEACHERS[0]?.id ?? "");
    setClassName(CLASS_OPTIONS[0]);
    setStreamName(STREAM_OPTIONS[0]);
    setSubjectName(SUBJECT_OPTIONS[0]);
    setFormError(null);
  };

  const handleEditAllocation = (alloc: TeacherAllocation) => {
    setEditingId(alloc.id);
    setTeacherId(alloc.teacherId);
    setClassName(alloc.className);
    setStreamName(alloc.streamName);
    setSubjectName(alloc.subjectName);
    setFormError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherId || !className || !streamName || !subjectName) {
      setFormError("Please select a teacher, class, stream, and subject.");
      return;
    }

    const duplicate = allocations.find(
      (a) =>
        a.id !== editingId &&
        a.teacherId === teacherId &&
        a.className === className &&
        a.streamName === streamName &&
        a.subjectName === subjectName,
    );

    if (duplicate) {
      setFormError(
        "This teacher already has this exact class, stream, and subject allocation.",
      );
      return;
    }

    setFormError(null);

    if (editingId) {
      setAllocations((prev) =>
        prev.map((a) => {
          if (a.id !== editingId) return a;
          const matchingLearners = a.learners.filter((entry) => {
            const learner = learnerMap.get(entry.learnerId);
            return learner
              ? belongsToAllocationStream(learner, { className, streamName })
              : false;
          });
          return {
            ...a,
            teacherId,
            className,
            streamName,
            subjectName,
            learners: matchingLearners,
          };
        }),
      );
      showNotice("Updated subject allocation.");
    } else {
      const defaultLearners: AllocationLearnerEntry[] = LEARNERS.filter((l) =>
        belongsToAllocationStream(l, { className, streamName }),
      ).map((l) => ({ learnerId: l.id, status: "Active" }));

      const created: TeacherAllocation = {
        id: `talloc-${Date.now()}`,
        teacherId,
        className,
        streamName,
        subjectName,
        learners: defaultLearners,
      };
      setAllocations((prev) => [...prev, created]);
      setSelectedAllocationId(created.id);
      setStreamRosterSearch("");
      showNotice("Created teacher subject allocation.");
    }

    resetForm();
  };

  const handleConfirmDeleteAllocation = () => {
    if (!allocationToDelete) return;
    setAllocations((prev) =>
      prev.filter((a) => a.id !== allocationToDelete.id),
    );
    if (editingId === allocationToDelete.id) {
      resetForm();
    }
    if (selectedAllocationId === allocationToDelete.id) {
      setSelectedAllocationId(null);
    }
    showNotice("Removed subject allocation.");
    setAllocationToDelete(null);
  };

  const handleOpenTransfer = (alloc: TeacherAllocation) => {
    const firstAvailable = TEACHERS.find((t) => t.id !== alloc.teacherId);
    setAllocationToTransfer(alloc);
    setTransferTargetTeacherId(firstAvailable?.id ?? "");
    setTransferError(null);
  };

  const handleConfirmTransfer = () => {
    if (!allocationToTransfer || !transferTargetTeacherId) {
      setTransferError(
        "Please select a teacher to transfer this allocation to.",
      );
      return;
    }

    const duplicate = allocations.find(
      (a) =>
        a.id !== allocationToTransfer.id &&
        a.teacherId === transferTargetTeacherId &&
        a.className === allocationToTransfer.className &&
        a.streamName === allocationToTransfer.streamName &&
        a.subjectName === allocationToTransfer.subjectName,
    );

    if (duplicate) {
      const target = teacherMap.get(transferTargetTeacherId);
      const targetName = target ? formatPersonName(target) : "That teacher";
      setTransferError(
        `${targetName} already has this exact class, stream, and subject allocation.`,
      );
      return;
    }

    setAllocations((prev) =>
      prev.map((a) =>
        a.id === allocationToTransfer.id
          ? { ...a, teacherId: transferTargetTeacherId }
          : a,
      ),
    );

    const target = teacherMap.get(transferTargetTeacherId);
    showNotice(
      `Transferred ${allocationToTransfer.subjectName} (${allocationToTransfer.className} • ${allocationToTransfer.streamName}) to ${
        target ? formatPersonName(target) : "teacher"
      }.`,
    );
    setAllocationToTransfer(null);
    setTransferTargetTeacherId("");
    setTransferError(null);
  };

  // --- Manage Learners in Selected Allocation (Strictly Same Class & Stream) ---
  const activeAllocation = useMemo(
    () => allocations.find((a) => a.id === selectedAllocationId) ?? null,
    [allocations, selectedAllocationId],
  );

  const allocationEntryByLearnerId = useMemo(() => {
    const map = new Map<string, AllocationLearnerEntry>();
    if (!activeAllocation) return map;
    for (const entry of activeAllocation.learners) {
      const learner = learnerMap.get(entry.learnerId);
      if (learner && belongsToAllocationStream(learner, activeAllocation)) {
        map.set(entry.learnerId, entry);
      }
    }
    return map;
  }, [activeAllocation, learnerMap]);

  const rosterLearners = useMemo(() => {
    if (!activeAllocation) return [];
    const q = streamRosterSearch.trim().toLowerCase();

    return LEARNERS.filter((l) => {
      if (!belongsToAllocationStream(l, activeAllocation)) {
        return false;
      }
      if (q) {
        const full = formatPersonName(l).toLowerCase();
        if (!full.includes(q)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) =>
      formatPersonName(a).localeCompare(formatPersonName(b), undefined, {
        sensitivity: "base",
      }),
    );
  }, [activeAllocation, streamRosterSearch]);

  const unselectedVisibleLearners = useMemo(
    () =>
      rosterLearners.filter(
        (learner) => !allocationEntryByLearnerId.has(learner.id),
      ),
    [rosterLearners, allocationEntryByLearnerId],
  );

  const visibleSelectedLearnerIds = useMemo(() => {
    const set = new Set<string>();
    for (const learner of rosterLearners) {
      if (allocationEntryByLearnerId.has(learner.id)) {
        set.add(learner.id);
      }
    }
    return set;
  }, [rosterLearners, allocationEntryByLearnerId]);

  const visibleInactiveSelectedIds = useMemo(() => {
    const set = new Set<string>();
    for (const learner of rosterLearners) {
      const entry = allocationEntryByLearnerId.get(learner.id);
      if (entry && entry.status !== "Active") {
        set.add(learner.id);
      }
    }
    return set;
  }, [rosterLearners, allocationEntryByLearnerId]);

  const handleAddLearnerToAllocation = (learner: LearnerOption) => {
    if (!activeAllocation) return;
    if (!belongsToAllocationStream(learner, activeAllocation)) return;

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        if (a.learners.some((entry) => entry.learnerId === learner.id)) {
          return a;
        }
        return {
          ...a,
          learners: [
            ...a.learners,
            { learnerId: learner.id, status: "Active" },
          ],
        };
      }),
    );
    showNotice(`Added ${formatPersonName(learner)} to allocation.`);
  };

  const handleAddAllVisibleLearners = () => {
    if (!activeAllocation || unselectedVisibleLearners.length === 0) return;

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        const existingIds = new Set(a.learners.map((entry) => entry.learnerId));
        const newEntries: AllocationLearnerEntry[] = unselectedVisibleLearners
          .filter(
            (l) => !existingIds.has(l.id) && belongsToAllocationStream(l, a),
          )
          .map((l) => ({ learnerId: l.id, status: "Active" }));

        return {
          ...a,
          learners: [...a.learners, ...newEntries],
        };
      }),
    );

    const count = unselectedVisibleLearners.length;
    showNotice(
      `Added ${count} learner${count === 1 ? "" : "s"} to allocation.`,
    );
  };

  const handleActivateAllVisibleLearners = () => {
    if (!activeAllocation || visibleInactiveSelectedIds.size === 0) return;

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        return {
          ...a,
          learners: a.learners.map((entry) =>
            visibleInactiveSelectedIds.has(entry.learnerId)
              ? { ...entry, status: "Active" }
              : entry,
          ),
        };
      }),
    );

    const count = visibleInactiveSelectedIds.size;
    showNotice(
      `Activated ${count} learner${count === 1 ? "" : "s"} in allocation.`,
    );
  };

  const handleRemoveAllVisibleLearners = () => {
    if (!activeAllocation || visibleSelectedLearnerIds.size === 0) return;

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        return {
          ...a,
          learners: a.learners.filter(
            (entry) => !visibleSelectedLearnerIds.has(entry.learnerId),
          ),
        };
      }),
    );

    const count = visibleSelectedLearnerIds.size;
    showNotice(
      `Removed ${count} learner${count === 1 ? "" : "s"} from allocation.`,
    );
  };

  const handleToggleLearnerActiveStatus = (learner: LearnerOption) => {
    if (!activeAllocation) return;
    const current = allocationEntryByLearnerId.get(learner.id);
    if (!current) return;

    const nextStatus: AllocationLearnerStatus =
      current.status === "Active" ? "Inactive" : "Active";

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        return {
          ...a,
          learners: a.learners.map((entry) =>
            entry.learnerId === learner.id
              ? { ...entry, status: nextStatus }
              : entry,
          ),
        };
      }),
    );
    showNotice(
      `Marked ${formatPersonName(learner)} as ${nextStatus} in allocation.`,
    );
  };

  const handleRemoveLearnerFromAllocation = (learner: LearnerOption) => {
    if (!activeAllocation) return;
    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        return {
          ...a,
          learners: a.learners.filter(
            (entry) => entry.learnerId !== learner.id,
          ),
        };
      }),
    );
    showNotice(`Removed ${formatPersonName(learner)} from allocation.`);
  };

  // --- Filter, Sort & Paginate Allocations ---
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
    filterTeacher !== "all" ||
    filterClass !== "all" ||
    filterStream !== "all" ||
    filterSubject !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterTeacher("all");
    setFilterClass("all");
    setFilterStream("all");
    setFilterSubject("all");
    setCurrentPage(1);
  };

  const filteredAndSortedAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allocations.filter((alloc) => {
      if (filterTeacher !== "all" && alloc.teacherId !== filterTeacher) {
        return false;
      }
      if (filterClass !== "all" && alloc.className !== filterClass) {
        return false;
      }
      if (filterStream !== "all" && alloc.streamName !== filterStream) {
        return false;
      }
      if (filterSubject !== "all" && alloc.subjectName !== filterSubject) {
        return false;
      }

      if (q) {
        const t = teacherMap.get(alloc.teacherId);
        const tName = t ? formatPersonName(t).toLowerCase() : "";
        const subj = alloc.subjectName.toLowerCase();
        const cls = alloc.className.toLowerCase();
        const str = alloc.streamName.toLowerCase();
        if (
          !tName.includes(q) &&
          !subj.includes(q) &&
          !cls.includes(q) &&
          !str.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortColumn === "learnerCount") {
        const diff = a.learners.length - b.learners.length;
        return sortDirection === "asc" ? diff : -diff;
      }

      const getSortValue = (item: TeacherAllocation) => {
        if (sortColumn === "teacherName") {
          const t = teacherMap.get(item.teacherId);
          return t ? formatPersonName(t) : "";
        }
        return item[sortColumn];
      };

      const valA = getSortValue(a);
      const valB = getSortValue(b);
      const cmp = valA.localeCompare(valB, undefined, { sensitivity: "base" });
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [
    allocations,
    searchQuery,
    filterTeacher,
    filterClass,
    filterStream,
    filterSubject,
    sortColumn,
    sortDirection,
    teacherMap,
  ]);

  const totalFiltered = filteredAndSortedAllocations.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedAllocations = filteredAndSortedAllocations.slice(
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-primary">
            Teaching Assignments
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Teacher Subject Allocation
          </h1>
          <p className="text-sm text-muted-foreground">
            Allocate subjects by class, stream, and teacher, transfer
            allocations between teachers, and add, activate, or remove stream
            learners per allocation.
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
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            {allocations.length}{" "}
            {allocations.length === 1 ? "Allocation" : "Allocations"}
          </Badge>
        </div>
      </div>

      {/* Create / Edit Allocation Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              {editingId ? (
                <>
                  <Pencil className="h-4 w-4 text-accent" />
                  Edit Subject Allocation
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 text-primary" />
                  Allocate Subject to Teacher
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
            A teacher can have multiple allocations, and a class + stream +
            subject can have multiple teachers. Each allocation only contains
            learners from its own class and stream.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSaveAllocation} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <label htmlFor="allocTeacher" className="text-sm font-medium">
                  Teacher
                </label>
                <Select
                  value={teacherId}
                  onValueChange={(val) => {
                    if (val) {
                      setTeacherId(val);
                      if (formError) setFormError(null);
                    }
                  }}
                >
                  <SelectTrigger id="allocTeacher" className="w-full">
                    <SelectValue placeholder="Select teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEACHERS.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {formatPersonName(t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="allocClass" className="text-sm font-medium">
                  Class
                </label>
                <Select
                  value={className}
                  onValueChange={(val) => {
                    if (val) {
                      setClassName(val);
                      if (formError) setFormError(null);
                    }
                  }}
                >
                  <SelectTrigger id="allocClass" className="w-full">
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
                <label htmlFor="allocStream" className="text-sm font-medium">
                  Stream
                </label>
                <Select
                  value={streamName}
                  onValueChange={(val) => {
                    if (val) {
                      setStreamName(val);
                      if (formError) setFormError(null);
                    }
                  }}
                >
                  <SelectTrigger id="allocStream" className="w-full">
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
                <label htmlFor="allocSubject" className="text-sm font-medium">
                  Subject
                </label>
                <Select
                  value={subjectName}
                  onValueChange={(val) => {
                    if (val) {
                      setSubjectName(val);
                      if (formError) setFormError(null);
                    }
                  }}
                >
                  <SelectTrigger id="allocSubject" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECT_OPTIONS.map((subj) => (
                      <SelectItem key={subj} value={subj}>
                        {subj}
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
                    Update Allocation
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Save Allocation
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

      {/* Allocations Table + Learners in Allocation Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <Card className="lg:col-span-6">
          <CardHeader className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserCheck className="h-4 w-4 text-primary" />
                  Subject Allocations List
                </CardTitle>
                <CardDescription>
                  Select an allocation to manage learners in its stream, or
                  edit, transfer, or remove the allocation.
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

            {/* Labeled Filter Controls */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                <label
                  htmlFor="filterAllocSearch"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Search Allocation
                </label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="filterAllocSearch"
                    placeholder="Teacher, subject, class, or stream..."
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
                  htmlFor="filterAllocTeacher"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Teacher
                </label>
                <Select
                  value={filterTeacher}
                  onValueChange={(val) => {
                    if (val) {
                      setFilterTeacher(val);
                      setCurrentPage(1);
                    }
                  }}
                >
                  <SelectTrigger id="filterAllocTeacher" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teachers</SelectItem>
                    {TEACHERS.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {formatPersonName(t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="filterAllocClass"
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
                  <SelectTrigger id="filterAllocClass" className="w-full">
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
                  htmlFor="filterAllocSubject"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Subject
                </label>
                <Select
                  value={filterSubject}
                  onValueChange={(val) => {
                    if (val) {
                      setFilterSubject(val);
                      setCurrentPage(1);
                    }
                  }}
                >
                  <SelectTrigger id="filterAllocSubject" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {SUBJECT_OPTIONS.map((subj) => (
                      <SelectItem key={subj} value={subj}>
                        {subj}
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
                      onClick={() => handleSort("teacherName")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Teacher
                      {renderSortIcon("teacherName")}
                    </button>
                  </TableHead>

                  <TableHead>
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
                      onClick={() => handleSort("className")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Class &amp; Stream
                      {renderSortIcon("className")}
                    </button>
                  </TableHead>

                  <TableHead>
                    <button
                      type="button"
                      onClick={() => handleSort("learnerCount")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Selected
                      {renderSortIcon("learnerCount")}
                    </button>
                  </TableHead>

                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAllocations.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {allocations.length === 0
                        ? "No allocations created yet."
                        : "No allocations match your filters."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedAllocations.map((alloc) => {
                    const teacher = teacherMap.get(alloc.teacherId);
                    const isSelected = selectedAllocationId === alloc.id;

                    return (
                      <TableRow
                        key={alloc.id}
                        className={isSelected ? "bg-primary/5" : undefined}
                      >
                        <TableCell className="pl-6 font-semibold">
                          {teacher ? formatPersonName(teacher) : "Unknown"}
                        </TableCell>
                        <TableCell className="font-medium">
                          {alloc.subjectName}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{alloc.className}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {alloc.streamName}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              setSelectedAllocationId(alloc.id);
                              setStreamRosterSearch("");
                            }}
                            className="gap-1.5 font-mono text-xs"
                          >
                            <Users className="h-3.5 w-3.5" />
                            {alloc.learners.length}
                          </Button>
                        </TableCell>
                        <TableCell className="pr-6 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditAllocation(alloc)}
                              className="gap-1.5"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenTransfer(alloc)}
                              className="gap-1.5"
                            >
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                              Transfer
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              aria-label="Delete allocation"
                              onClick={() => setAllocationToDelete(alloc)}
                              className="gap-1.5 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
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
                    <label htmlFor="allocPageSizeSelect" className="text-xs">
                      Rows:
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
                        id="allocPageSizeSelect"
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
                    Prev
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

        {/* Learners in Allocation Panel */}
        <Card className="lg:col-span-6">
          <CardHeader className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="h-4 w-4 text-accent" />
                  Learners in Allocation
                </CardTitle>
                <CardDescription>
                  {activeAllocation ? (
                    <>
                      <span className="font-semibold text-foreground">
                        {activeAllocation.subjectName}
                      </span>{" "}
                      — {activeAllocation.className} (
                      {activeAllocation.streamName}) •{" "}
                      {(() => {
                        const t = teacherMap.get(activeAllocation.teacherId);
                        return t ? formatPersonName(t) : "Teacher";
                      })()}
                    </>
                  ) : (
                    "Select an allocation from the table to view or edit learners."
                  )}
                </CardDescription>
              </div>

              {activeAllocation && (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={handleAddAllVisibleLearners}
                    disabled={unselectedVisibleLearners.length === 0}
                    className="gap-1 text-xs"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add All
                    {unselectedVisibleLearners.length > 0 &&
                      ` (${unselectedVisibleLearners.length})`}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleActivateAllVisibleLearners}
                    disabled={visibleInactiveSelectedIds.size === 0}
                    className="gap-1 text-xs"
                  >
                    <Power className="h-3.5 w-3.5" />
                    Activate All
                    {visibleInactiveSelectedIds.size > 0 &&
                      ` (${visibleInactiveSelectedIds.size})`}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRemoveAllVisibleLearners}
                    disabled={visibleSelectedLearnerIds.size === 0}
                    className="gap-1 text-xs text-destructive hover:text-destructive"
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                    Remove All
                    {visibleSelectedLearnerIds.size > 0 &&
                      ` (${visibleSelectedLearnerIds.size})`}
                  </Button>
                </div>
              )}
            </div>

            {activeAllocation && (
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  aria-label="Filter stream learners"
                  placeholder={`Search ${activeAllocation.className} ${activeAllocation.streamName} learners...`}
                  value={streamRosterSearch}
                  onChange={(e) => setStreamRosterSearch(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>
            )}
          </CardHeader>

          <CardContent className="space-y-3">
            {!activeAllocation ? (
              <div className="rounded-lg border border-border bg-muted/20 py-8 text-center text-sm text-muted-foreground">
                No allocation selected.
              </div>
            ) : rosterLearners.length === 0 ? (
              <div className="rounded-lg border border-border bg-muted/20 py-8 text-center text-xs text-muted-foreground">
                No learners found in {activeAllocation.className} (
                {activeAllocation.streamName}).
              </div>
            ) : (
              <div className="divide-y divide-border rounded-lg border border-border bg-background">
                {rosterLearners.map((learner) => {
                  const entry = allocationEntryByLearnerId.get(learner.id);
                  const isSelectedInAllocation = Boolean(entry);
                  const isActiveInAllocation = entry?.status === "Active";

                  return (
                    <div
                      key={learner.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold truncate">
                            {formatPersonName(learner)}
                          </span>

                          {isSelectedInAllocation ? (
                            <>
                              <Badge variant="default" className="text-[10px]">
                                Selected in Allocation
                              </Badge>
                              <Badge
                                variant={
                                  isActiveInAllocation ? "outline" : "secondary"
                                }
                                className="font-mono text-[10px]"
                              >
                                {entry?.status}
                              </Badge>
                            </>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">
                              Not Selected
                            </Badge>
                          )}
                        </div>

                        <p className="font-mono text-[11px] text-muted-foreground">
                          {learner.className} • {learner.streamName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {!isSelectedInAllocation ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleAddLearnerToAllocation(learner)
                            }
                            className="gap-1 text-xs"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            Add
                          </Button>
                        ) : (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleToggleLearnerActiveStatus(learner)
                              }
                              className="gap-1 text-xs"
                            >
                              <Power className="h-3.5 w-3.5" />
                              {isActiveInAllocation ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                handleRemoveLearnerFromAllocation(learner)
                              }
                              className="gap-1 text-xs text-destructive hover:text-destructive"
                            >
                              <UserMinus className="h-3.5 w-3.5" />
                              Remove
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Allocation Dialog */}
      <AlertDialog
        open={!!allocationToDelete}
        onOpenChange={(open) => {
          if (!open) setAllocationToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete subject allocation?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {allocationToDelete?.subjectName}
              </span>{" "}
              for{" "}
              <span className="font-semibold text-foreground">
                {allocationToDelete
                  ? formatPersonName(
                      teacherMap.get(allocationToDelete.teacherId) ?? {
                        lastName: "Teacher",
                        firstName: "",
                      },
                    )
                  : ""}
              </span>{" "}
              ({allocationToDelete?.className} •{" "}
              {allocationToDelete?.streamName})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteAllocation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Allocation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Transfer Allocation Dialog */}
      <AlertDialog
        open={!!allocationToTransfer}
        onOpenChange={(open) => {
          if (!open) {
            setAllocationToTransfer(null);
            setTransferTargetTeacherId("");
            setTransferError(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Transfer Allocation to Another Teacher
            </AlertDialogTitle>
            <AlertDialogDescription>
              Move{" "}
              <span className="font-semibold text-foreground">
                {allocationToTransfer?.subjectName}
              </span>{" "}
              ({allocationToTransfer?.className} •{" "}
              {allocationToTransfer?.streamName}) with{" "}
              <span className="font-mono font-semibold text-foreground">
                {allocationToTransfer?.learners.length ?? 0}
              </span>{" "}
              enrolled learner
              {(allocationToTransfer?.learners.length ?? 0) === 1
                ? ""
                : "s"}{" "}
              from{" "}
              <span className="font-semibold text-foreground">
                {allocationToTransfer
                  ? formatPersonName(
                      teacherMap.get(allocationToTransfer.teacherId) ?? {
                        lastName: "Teacher",
                        firstName: "",
                      },
                    )
                  : ""}
              </span>{" "}
              to another teacher.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <label
              htmlFor="transferTeacherSelect"
              className="text-sm font-medium"
            >
              New Teacher
            </label>
            <Select
              value={transferTargetTeacherId}
              onValueChange={(val) => {
                if (val) {
                  setTransferTargetTeacherId(val);
                  if (transferError) setTransferError(null);
                }
              }}
            >
              <SelectTrigger id="transferTeacherSelect" className="w-full">
                <SelectValue placeholder="Select target teacher" />
              </SelectTrigger>
              <SelectContent>
                {TEACHERS.filter(
                  (t) => t.id !== allocationToTransfer?.teacherId,
                ).map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {formatPersonName(t)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {transferError && (
              <p className="text-xs font-medium text-destructive">
                {transferError}
              </p>
            )}
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmTransfer();
              }}
            >
              Confirm Transfer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
