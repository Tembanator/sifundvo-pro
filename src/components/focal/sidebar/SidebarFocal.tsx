"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  Building2,
  CalendarRange,
  SlidersHorizontal,
  GitBranch,
  FileText,
  School,
  Share2,
  BookOpen,
  GraduationCap,
  Users,
  UserCheck,
  Briefcase,
  PenSquare,
  FileSpreadsheet,
  TableProperties,
  Sheet,
  Printer,
} from "lucide-react";

export type TeacherRole = "focal" | "class" | "normal";

type NavOption = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: TeacherRole[];
  crossedPrefix?: string;
  badge?: string;
};

const TEACHER_ADMIN_NAV: NavOption[] = [
  {
    title: "Overview",
    href: "/teacher/dashboard",
    icon: LayoutDashboard,
    roles: ["focal", "class", "normal"],
  },
  {
    title: "School Settings",
    href: "/teacher/school-settings",
    icon: Building2,
    roles: ["focal"],
  },
  {
    title: "Terms",
    href: "/teacher/terms-settings",
    icon: CalendarRange,
    roles: ["focal"],
  },
  {
    title: "Assessments Settings",
    href: "/teacher/assessment-settings",
    icon: SlidersHorizontal,
    roles: ["focal"],
  },
  {
    title: "Progression Criteria",
    href: "/teacher/progression-criteria-settings",
    icon: GitBranch,
    roles: ["focal"],
  },
  {
    title: "Report Settings",
    href: "/teacher/report-settings",
    icon: FileText,
    roles: ["focal"],
  },
];

const ACADEMIC_STRUCTURE_NAV: NavOption[] = [
  {
    title: "Classes",
    href: "/teacher/classes-management",
    icon: School,
    roles: ["focal"],
  },
  {
    title: "Streams",
    crossedPrefix: "Sub-groups",
    href: "/teacher/streams-management",
    icon: Share2,
    roles: ["focal"],
  },
  {
    title: "Subjects",
    href: "/teacher/subjects-management",
    icon: BookOpen,
    roles: ["focal"],
  },
  {
    title: "Learners",
    href: "/teacher/learners-management",
    icon: GraduationCap,
    roles: ["focal"],
  },
  {
    title: "Teachers Management",
    href: "/teacher/teachers-management",
    icon: Users,
    roles: ["focal"],
  },
  {
    title: "Teacher Subject Allocation",
    href: "/teacher/teacher-subject-allocations",
    icon: UserCheck,
    roles: ["focal"],
  },
];

const MY_TEACHING_DUTIES_NAV: NavOption[] = [
  {
    title: "My Allocations",
    href: "/teacher/my-allocations",
    icon: Briefcase,
    roles: ["focal", "class", "normal"],
  },
  {
    title: "Enter Marks",
    href: "/teacher/enter-marks",
    icon: PenSquare,
    roles: ["focal", "class", "normal"],
  },
  {
    title: "Class Teacher Duties",
    href: "/teacher/class-teacher-duties",
    icon: UserCheck,
    roles: ["focal", "class"],
  },
];

const MARKS_REPORTS_NAV: NavOption[] = [
  {
    title: "Mark Submission Status",
    href: "/teacher/mark-submissions",
    icon: FileSpreadsheet,
    badge: "",
    roles: ["focal"],
  },
  {
    title: "Assessment Scoresheets",
    href: "/teacher/assessment-scoresheets",
    icon: TableProperties,
    roles: ["focal", "class"],
  },
  {
    title: "Term Scoresheets",
    href: "/teacher/term-scoresheets",
    icon: Sheet,
    roles: ["focal", "class"],
  },
  {
    title: "Print Reports",
    href: "/teacher/print-reports",
    icon: Printer,
    roles: ["focal", "class"],
  },
];

const ROLE_META: Record<
  TeacherRole,
  { subtitle: string; workspaceTitle: string; workspaceDesc: string }
> = {
  focal: {
    subtitle: "Focal Teacher",
    workspaceTitle: "Focal Teacher Workspace",
    workspaceDesc: "Admin, Teaching & Reports",
  },
  class: {
    subtitle: "Class Teacher",
    workspaceTitle: "Class Teacher Workspace",
    workspaceDesc: "Class Duties, Marks & Reports",
  },
  normal: {
    subtitle: "Subject Teacher",
    workspaceTitle: "Teacher Workspace",
    workspaceDesc: "Allocations & Mark Entry",
  },
};

type SidebarTeacherProps = {
  role?: TeacherRole;
};

export default function SidebarTeacher({
  role = "focal",
}: SidebarTeacherProps) {
  const [activeHref, setActiveHref] = useState("/teacher/dashboard");

  const adminItems = TEACHER_ADMIN_NAV.filter((i) => i.roles.includes(role));
  const structureItems = ACADEMIC_STRUCTURE_NAV.filter((i) =>
    i.roles.includes(role),
  );
  const dutyItems = MY_TEACHING_DUTIES_NAV.filter((i) =>
    i.roles.includes(role),
  );
  const reportItems = MARKS_REPORTS_NAV.filter((i) => i.roles.includes(role));

  const renderGroupItems = (items: NavOption[]) =>
    items.map((item) => (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          isActive={activeHref === item.href}
          tooltip={item.title}
          render={
            <Link href={item.href} onClick={() => setActiveHref(item.href)}>
              <item.icon className="h-4 w-4" />
              <span className="flex-1 truncate">
                {item.crossedPrefix && (
                  <s className="mr-1.5 text-muted-foreground/80">
                    {item.crossedPrefix}
                  </s>
                )}
                {item.title}
              </span>
              {item.badge && (
                <Badge
                  variant="secondary"
                  className="ml-auto font-mono text-[10px] px-1.5 py-0 group-data-[collapsible=icon]:hidden"
                >
                  {item.badge}
                </Badge>
              )}
            </Link>
          }
        />
      </SidebarMenuItem>
    ));

  const meta = ROLE_META[role];

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border/70 px-3 py-3.5">
        <Link
          href="/teacher/dashboard"
          onClick={() => setActiveHref("/teacher/dashboard")}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-none truncate group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-tight">
              sifundvo<span className="text-primary">-pro</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {meta.subtitle}
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* 1. School & Assessment Rules */}
        {adminItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>School &amp; Rules</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>{renderGroupItems(adminItems)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* 2. Academic Structure & Staff */}
        {structureItems.length > 0 && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Academic &amp; Staff Setup</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderGroupItems(structureItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        {/* 3. Personal Teaching & Class Duties */}
        {dutyItems.length > 0 && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>My Teaching &amp; Class</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderGroupItems(dutyItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        {/* 4. Marks, Scoresheets & Printing */}
        {reportItems.length > 0 && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Marks &amp; Reports</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>{renderGroupItems(reportItems)}</SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-border/70 p-3">
        <div className="rounded-lg bg-sidebar p-2.5 border border-border/60 group-data-[collapsible=icon]:hidden">
          <p className="text-xs font-semibold truncate">
            {meta.workspaceTitle}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            {meta.workspaceDesc}
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
