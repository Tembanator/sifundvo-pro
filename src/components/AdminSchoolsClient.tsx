"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  Building2,
  Clock,
  CheckCircle2,
  Ban,
  Search,
  MoreHorizontal,
  Plus,
  Mail,
  MapPin,
  ShieldCheck,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Navbar from "@/components/Navbar";
import {
  updateSchoolStatusAction,
  type AdminSchoolRow,
  type SchoolStatus,
} from "@/app/actions/schools";

const STATUS_BADGE_MAP: Record<
  SchoolStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  approved: { label: "Approved", variant: "default" },
  pending: { label: "Pending", variant: "secondary" },
  suspended: { label: "Suspended", variant: "destructive" },
};

export default function AdminSchoolsClient({
  initialSchools,
}: {
  initialSchools: AdminSchoolRow[];
}) {
  const [schools, setSchools] = useState<AdminSchoolRow[]>(initialSchools);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SchoolStatus>("all");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSchools(initialSchools);
  }, [initialSchools]);

  const updateStatus = (id: string, status: SchoolStatus) => {
    setErrorMessage(null);
    const previous = schools;

    setSchools((prev) =>
      prev.map((school) => (school.id === id ? { ...school, status } : school)),
    );

    startTransition(async () => {
      const result = await updateSchoolStatusAction(id, status);
      if (!result.ok) {
        setSchools(previous);
        setErrorMessage(result.error ?? "Failed to update school status.");
      }
    });
  };

  const filteredSchools = schools.filter((school) => {
    const matchesStatus =
      statusFilter === "all" || school.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      school.name.toLowerCase().includes(query) ||
      school.slug.toLowerCase().includes(query) ||
      school.focalTeacherFullName.toLowerCase().includes(query) ||
      school.focalTeacherEmail.toLowerCase().includes(query) ||
      school.region.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  const counts = {
    total: schools.length,
    pending: schools.filter((s) => s.status === "pending").length,
    approved: schools.filter((s) => s.status === "approved").length,
    suspended: schools.filter((s) => s.status === "suspended").length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* <Navbar /> */}

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Super Admin Console
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Manage Schools
            </h1>
            <p className="text-sm text-muted-foreground">
              Review pending school registrations, approve focal teachers, and
              manage active workspaces.
            </p>
          </div>

          <Button
            nativeButton={false}
            className="w-fit gap-2"
            render={
              <Link href="/register">
                <Plus className="h-4 w-4" />
                Add School
              </Link>
            }
          />
        </div>

        {errorMessage && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {errorMessage}
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Schools
              </CardTitle>
              <Building2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-extrabold">
                {counts.total}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Pending Approval
              </CardTitle>
              <Clock className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-extrabold text-accent">
                {counts.pending}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Approved / Active
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-extrabold text-primary">
                {counts.approved}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Suspended
              </CardTitle>
              <Ban className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-extrabold text-destructive">
                {counts.suspended}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Schools Table Card */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-1">
              <CardTitle>Registered Schools</CardTitle>
              <CardDescription>
                Approve, suspend, or filter schools across all four regions.
              </CardDescription>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search school, slug, region, or focal teacher..."
                  className="pl-9"
                />
              </div>

              <Tabs
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as "all" | SchoolStatus)
                }
              >
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="approved">Approved</TabsTrigger>
                  <TabsTrigger value="suspended">Suspended</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">School</TableHead>
                  <TableHead>Region / Level</TableHead>
                  <TableHead>Focal Teacher (Admin)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-6 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSchools.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No schools match your current search or filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSchools.map((school) => {
                    const badge = STATUS_BADGE_MAP[school.status];
                    return (
                      <TableRow key={school.id}>
                        <TableCell className="pl-6">
                          <p className="font-semibold text-foreground">
                            {school.name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">
                            {school.slug} • {school.createdAt}
                          </p>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1.5 font-medium">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                            {school.region}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {school.type}
                          </p>
                        </TableCell>

                        <TableCell>
                          <p className="font-medium text-foreground">
                            {school.focalTeacherFullName}
                          </p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                            <Mail className="h-3 w-3" />
                            {school.focalTeacherEmail}
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                        </TableCell>

                        <TableCell className="pr-6 text-right">
                          <div className="inline-flex items-center gap-2">
                            {school.status === "pending" && (
                              <Button
                                size="sm"
                                disabled={isPending}
                                onClick={() =>
                                  updateStatus(school.id, "approved")
                                }
                              >
                                Approve
                              </Button>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                nativeButton={true}
                                disabled={isPending}
                                render={
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    aria-label="Open school actions"
                                  >
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                }
                              />
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() =>
                                    updateStatus(school.id, "approved")
                                  }
                                >
                                  Mark as Approved
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    updateStatus(school.id, "pending")
                                  }
                                >
                                  Move to Pending
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() =>
                                    updateStatus(school.id, "suspended")
                                  }
                                >
                                  Suspend School
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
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
      </main>
    </div>
  );
}
