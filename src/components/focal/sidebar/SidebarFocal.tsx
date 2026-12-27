"use client";

import React, { useState } from "react";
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
import Link from "next/link";
import {
  LayoutDashboard,
  Settings,
  Users,
  Layers,
  BookOpen,
  GraduationCap,
  GitBranch,
  SlidersHorizontal,
  UserCheck,
  FileSpreadsheet,
  ClipboardList,
  Printer,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type NavOption = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  crossedPrefix?: string;
  badge?: string;
};

const SCHOOL_SETUP_NAV: NavOption[] = [
  { title: "Overview", href: "/focal/dashboard", icon: LayoutDashboard },
  { title: "School Settings", href: "/focal/school-settings", icon: Settings },
  { title: "Terms", href: "/focal/terms-settings", icon: Clock },
  {
    title: "Assessments Settings",
    href: "/focal/assessment-settings",
    icon: SlidersHorizontal,
  },
  {
    title: "Progression Criteria",
    href: "/focal/progression-criteria-settings",
    icon: GitBranch,
  },
  {
    title: "Report Settings",
    href: "/focal/report-settings",
    icon: ClipboardList,
  },
];

const ACADEMICS_NAV: NavOption[] = [
  { title: "Classes", href: "/focal/classes-management", icon: Layers },
  {
    title: "Streams",
    crossedPrefix: "Sub-groups",
    href: "/focal/streams-management",
    icon: GitBranch,
  },
  { title: "Subjects", href: "/focal/subjects-management", icon: BookOpen },
  {
    title: "Learners",
    href: "/focal/learners-management",
    icon: GraduationCap,
  },
];

const STAFF_ALLOCATION_NAV: NavOption[] = [
  {
    title: "Teachers Management",
    href: "/focal/teachers-management",
    icon: Users,
  },
  {
    title: "Teacher Subject Allocation",
    href: "/focal/teacher-subject-allocations",
    icon: UserCheck,
  },
];

const MARKS_REPORTS_NAV: NavOption[] = [
  {
    title: "Mark Submission Status",
    href: "/focal/mark-submissions",
    icon: FileSpreadsheet,
    badge: "4 Pending",
  },
  {
    title: "Assessment Scoresheets",
    href: "/focal/assessment-scoresheets",
    icon: ClipboardList,
  },
  {
    title: "Term Scoresheets",
    href: "/focal/term-scoresheets",
    icon: ClipboardList,
  },
  { title: "Print Reports", href: "/focal/print-reports", icon: Printer },
];

type ConfigurationStatusItem = {
  id: string;
  label: string;
  detail: string;
  href: string;
  status: "configured" | "action_needed";
};

type ClassSubmissionRow = {
  id: string;
  className: string;
  stream: string;
  learners: number;
  allocations: string;
  submissions: string;
  reportState: "Ready to Print" | "Awaiting Marks" | "Incomplete Setup";
};

export default function SidebarFocal() {
  const [activeHref, setActiveHref] = useState("/focal");

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border/70 px-3 py-3.5">
        <Link
          href="/focal/dashboard"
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
              Focal Teacher
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* 1. School & Assessment Rules */}
        <SidebarGroup>
          <SidebarGroupLabel>School &amp; Rules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {SCHOOL_SETUP_NAV.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={activeHref === item.href}
                    tooltip={item.title}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setActiveHref(item.href)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    }
                  />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* 2. Classes, Streams, Subjects & Learners */}
        <SidebarGroup>
          <SidebarGroupLabel>Academic Structure</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ACADEMICS_NAV.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={activeHref === item.href}
                    tooltip={item.title}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setActiveHref(item.href)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span className="truncate">
                          {item.crossedPrefix && (
                            <s className="mr-1.5 text-muted-foreground/80">
                              {item.crossedPrefix}
                            </s>
                          )}
                          {item.title}
                        </span>
                      </Link>
                    }
                  />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* 3. Teachers & Allocations */}
        <SidebarGroup>
          <SidebarGroupLabel>Teachers &amp; Allocations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {STAFF_ALLOCATION_NAV.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={activeHref === item.href}
                    tooltip={item.title}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setActiveHref(item.href)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    }
                  />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* 4. Marks, Scoresheets & Printing */}
        <SidebarGroup>
          <SidebarGroupLabel>Marks &amp; Reports</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MARKS_REPORTS_NAV.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={activeHref === item.href}
                    tooltip={item.title}
                    render={
                      <Link
                        href={item.href}
                        onClick={() => setActiveHref(item.href)}
                      >
                        <item.icon className="h-4 w-4" />
                        <span className="flex-1 truncate">{item.title}</span>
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
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/70 p-3">
        <div className="rounded-lg bg-sidebar p-2.5 border border-border/60 group-data-[collapsible=icon]:hidden">
          <p className="text-xs font-semibold truncate">
            Focal Teacher Workspace
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            Settings &amp; Assignments
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
