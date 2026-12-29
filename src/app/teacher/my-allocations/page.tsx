"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Users,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  UserMinus,
  Power,
  ArrowRightLeft,
  Trash2,
  X,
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

type TeacherOption = {
  id: string;
  name: string;
};

type TeacherAllocation = {
  id: string;
  teacherId: string;
  className: string;
  streamName: string;
  subjectName: string;
  learners: AllocationLearnerEntry[];
};

type SortColumn = "subjectName" | "className" | "streamName" | "learnerCount";
type SortDirection = "asc" | "desc";

// Replace with the authenticated teacher's ID from your auth/session context
const CURRENT_TEACHER_ID = "tch-1";
const CURRENT_TEACHER_NAME = "Dlamini Themba Sandile";

const TEACHERS: TeacherOption[] = [
  { id: "tch-1", name: "Dlamini Themba Sandile" },
  { id: "tch-2", name: "Mkhonta Siphiwe Nomsa" },
  { id: "tch-3", name: "Vilakati Bonginkosi Peter" },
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

export default function MyAllocationsPage() {
  const [allocations, setAllocations] = useState<TeacherAllocation[]>(() =>
    INITIAL_ALLOCATIONS.filter((a) => a.teacherId === CURRENT_TEACHER_ID),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  // Selected allocation for managing learners
  const [selectedAllocationId, setSelectedAllocationId] = useState<
    string | null
  >(
    () =>
      INITIAL_ALLOCATIONS.find((a) => a.teacherId === CURRENT_TEACHER_ID)?.id ??
      null,
  );
  const [streamRosterSearch, setStreamRosterSearch] = useState("");

  // Transfer / Delete modal state (editing is not allowed)
  const [transferringAllocationId, setTransferringAllocationId] = useState<
    string | null
  >(null);
  const [transferTargetTeacherId, setTransferTargetTeacherId] =
    useState<string>("tch-2");

  const [deletingAllocationId, setDeletingAllocationId] = useState<
    string | null
  >(null);

  // Table filter, sort & pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState<string>("all");
  const [filterStream, setFilterStream] = useState<string>("all");
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>("subjectName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const learnerMap = useMemo(() => {
    const map = new Map<string, LearnerOption>();
    for (const l of LEARNERS) map.set(l.id, l);
    return map;
  }, []);

  const teacherMap = useMemo(() => {
    const map = new Map<string, TeacherOption>();
    for (const t of TEACHERS) map.set(t.id, t);
    return map;
  }, []);

  const showNotice = (message: string) => {
    setFeedback(message);
    setTimeout(() => setFeedback(null), 4000);
  };

  // --- Allocation Actions: Transfer & Delete Only ---
  const openTransferModal = (alloc: TeacherAllocation) => {
    const defaultTeacher =
      TEACHERS.find((t) => t.id !== alloc.teacherId)?.id ?? "";
    setTransferringAllocationId(alloc.id);
    setTransferTargetTeacherId(defaultTeacher);
  };

  const handleConfirmTransferAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferringAllocationId || !transferTargetTeacherId) return;

    const alloc = allocations.find((a) => a.id === transferringAllocationId);
    if (!alloc) return;

    const targetTeacher = teacherMap.get(transferTargetTeacherId);
    const remaining = allocations.filter(
      (a) => a.id !== transferringAllocationId,
    );

    setAllocations(remaining);
    if (selectedAllocationId === transferringAllocationId) {
      setSelectedAllocationId(remaining[0]?.id ?? null);
      setStreamRosterSearch("");
    }
    setTransferringAllocationId(null);
    showNotice(
      `Transferred ${alloc.subjectName} (${alloc.className} - ${alloc.streamName}) to ${targetTeacher?.name ?? "selected teacher"}.`,
    );
  };

  const handleConfirmDeleteAllocation = () => {
    if (!deletingAllocationId) return;
    const target = allocations.find((a) => a.id === deletingAllocationId);
    const remaining = allocations.filter((a) => a.id !== deletingAllocationId);

    setAllocations(remaining);
    if (selectedAllocationId === deletingAllocationId) {
      setSelectedAllocationId(remaining[0]?.id ?? null);
      setStreamRosterSearch("");
    }
    setDeletingAllocationId(null);
    showNotice(
      target
        ? `Deleted allocation for ${target.subjectName} (${target.className} - ${target.streamName}).`
        : "Allocation deleted.",
    );
  };

  // --- Manage Learners in Selected Allocation (Strictly Same Class & Stream) ---
  const activeAllocation = useMemo(
    () => allocations.find((a) => a.id === selectedAllocationId) ?? null,
    [allocations, selectedAllocationId],
  );

  const transferringAllocation = useMemo(
    () => allocations.find((a) => a.id === transferringAllocationId) ?? null,
    [allocations, transferringAllocationId],
  );

  const deletingAllocation = useMemo(
    () => allocations.find((a) => a.id === deletingAllocationId) ?? null,
    [allocations, deletingAllocationId],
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
      if (!belongsToAllocationStream(l, activeAllocation)) return false;
      if (q) {
        const full = formatPersonName(l).toLowerCase();
        if (!full.includes(q)) return false;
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
    if (
      !activeAllocation ||
      !belongsToAllocationStream(learner, activeAllocation)
    )
      return;

    setAllocations((prev) =>
      prev.map((a) => {
        if (a.id !== activeAllocation.id) return a;
        if (a.learners.some((entry) => entry.learnerId === learner.id))
          return a;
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
    filterClass !== "all" ||
    filterStream !== "all" ||
    filterSubject !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setFilterClass("all");
    setFilterStream("all");
    setFilterSubject("all");
    setCurrentPage(1);
  };

  const filteredAndSortedAllocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allocations.filter((alloc) => {
      if (filterClass !== "all" && alloc.className !== filterClass)
        return false;
      if (filterStream !== "all" && alloc.streamName !== filterStream)
        return false;
      if (filterSubject !== "all" && alloc.subjectName !== filterSubject)
        return false;
      if (q) {
        const subj = alloc.subjectName.toLowerCase();
        const cls = alloc.className.toLowerCase();
        const str = alloc.streamName.toLowerCase();
        if (!subj.includes(q) && !cls.includes(q) && !str.includes(q))
          return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortColumn === "learnerCount") {
        const diff = a.learners.length - b.learners.length;
        return sortDirection === "asc" ? diff : -diff;
      }
      const valA = a[sortColumn];
      const valB = b[sortColumn];
      const cmp = valA.localeCompare(valB, undefined, { sensitivity: "base" });
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [
    allocations,
    searchQuery,
    filterClass,
    filterStream,
    filterSubject,
    sortColumn,
    sortDirection,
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
            My Teaching Load
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            My Allocations
          </h1>
          <p className="text-sm text-muted-foreground">
            View, transfer, or delete your allocations ({CURRENT_TEACHER_NAME})
            and manage stream learners.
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
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            {allocations.length}{" "}
            {allocations.length === 1 ? "Allocation" : "Allocations"}
          </Badge>
        </div>
      </div>

      {/* Transfer Allocation Dialog */}
      {transferringAllocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-base">Transfer Allocation</CardTitle>
                <CardDescription>
                  Reassign {transferringAllocation.subjectName} (
                  {transferringAllocation.className} •{" "}
                  {transferringAllocation.streamName}) to another teacher.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setTransferringAllocationId(null)}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleConfirmTransferAllocation}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Target Teacher
                  </label>
                  <Select
                    value={transferTargetTeacherId}
                    onValueChange={(val) =>
                      val && setTransferTargetTeacherId(val)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      {TEACHERS.filter(
                        (t) => t.id !== transferringAllocation.teacherId,
                      ).map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setTransferringAllocationId(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!transferTargetTeacherId}
                    className="gap-1.5"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    Confirm Transfer
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Allocation Confirmation Dialog */}
      {deletingAllocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-base text-destructive">
                Delete Allocation
              </CardTitle>
              <CardDescription>
                Remove{" "}
                <span className="font-semibold text-foreground">
                  {deletingAllocation.subjectName}
                </span>{" "}
                ({deletingAllocation.className} •{" "}
                {deletingAllocation.streamName}) and its{" "}
                {deletingAllocation.learners.length} learner assignment(s)?
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingAllocationId(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleConfirmDeleteAllocation}
                className="gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* My Allocations Table + Learners in Allocation Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="h-4 w-4 text-primary" />
                  Assigned Subjects
                </CardTitle>
                <CardDescription>
                  Select an allocation to manage learners, or transfer or delete
                  it.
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-3">
                <label
                  htmlFor="filterMyAllocSearch"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Search Allocation
                </label>
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="filterMyAllocSearch"
                    placeholder="Subject, class, or stream..."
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
                  htmlFor="filterMyAllocClass"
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
                  <SelectTrigger id="filterMyAllocClass" className="w-full">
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
                  htmlFor="filterMyAllocStream"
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
                  <SelectTrigger id="filterMyAllocStream" className="w-full">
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
                  htmlFor="filterMyAllocSubject"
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
                  <SelectTrigger id="filterMyAllocSubject" className="w-full">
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
                      onClick={() => handleSort("subjectName")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Subject {renderSortIcon("subjectName")}
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      type="button"
                      onClick={() => handleSort("className")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Class &amp; Stream {renderSortIcon("className")}
                    </button>
                  </TableHead>
                  <TableHead className="text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("learnerCount")}
                      className="inline-flex items-center gap-1.5 font-medium hover:text-foreground cursor-pointer"
                    >
                      Learners {renderSortIcon("learnerCount")}
                    </button>
                  </TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAllocations.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {allocations.length === 0
                        ? "You have no subject allocations yet."
                        : "No allocations match your filters."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedAllocations.map((alloc) => {
                    const isSelected = selectedAllocationId === alloc.id;
                    return (
                      <TableRow
                        key={alloc.id}
                        onClick={() => {
                          setSelectedAllocationId(alloc.id);
                          setStreamRosterSearch("");
                        }}
                        className={
                          isSelected
                            ? "bg-primary/5 cursor-pointer"
                            : "cursor-pointer"
                        }
                      >
                        <TableCell className="pl-6 font-semibold">
                          {alloc.subjectName}
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{alloc.className}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {alloc.streamName}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAllocationId(alloc.id);
                              setStreamRosterSearch("");
                            }}
                            className="gap-1.5 font-mono text-xs"
                          >
                            <Users className="h-3.5 w-3.5" />
                            {alloc.learners.length}
                          </Button>
                        </TableCell>
                        <TableCell
                          className="pr-6 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              title="Transfer allocation"
                              onClick={() => openTransferModal(alloc)}
                              className="h-8 w-8 p-0"
                            >
                              <ArrowRightLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              title="Delete allocation"
                              onClick={() => setDeletingAllocationId(alloc.id)}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                    <label htmlFor="myAllocPageSizeSelect" className="text-xs">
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
                        id="myAllocPageSizeSelect"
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
        <Card className="lg:col-span-5">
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
                      – {activeAllocation.className} (
                      {activeAllocation.streamName})
                    </>
                  ) : (
                    "Select an allocation from the table to view or manage learners."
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
    </main>
  );
}
