"use client";

import React, { useTransition } from "react";
import Link from "next/link";
import {
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  LogOut,
  PenSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { signOutAction } from "@/app/actions/auth";

export type TeacherRole = "focal" | "class" | "normal";

type HeaderRoleConfig = {
  label: string;
  badgeVariant: "default" | "secondary" | "outline";
  primaryAction?: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  };
  secondaryAction?: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  };
};

const ROLE_HEADER_CONFIG: Record<TeacherRole, HeaderRoleConfig> = {
  focal: {
    label: "Focal Teacher",
    badgeVariant: "default",
    primaryAction: {
      label: "Mark Submissions",
      href: "/teacher/mark-submissions",
      icon: FileSpreadsheet,
    },
    secondaryAction: {
      label: "Teachers",
      href: "/teacher/teachers-management",
      icon: Users,
    },
  },
  class: {
    label: "Class Teacher",
    badgeVariant: "secondary",
    primaryAction: {
      label: "Class Duties",
      href: "/teacher/class-teacher-duties",
      icon: ClipboardCheck,
    },
    secondaryAction: {
      label: "Enter Marks",
      href: "/teacher/enter-marks",
      icon: PenSquare,
    },
  },
  normal: {
    label: "Subject Teacher",
    badgeVariant: "outline",
    primaryAction: {
      label: "Enter Marks",
      href: "/teacher/enter-marks",
      icon: PenSquare,
    },
    secondaryAction: {
      label: "My Allocations",
      href: "/teacher/my-allocations",
      icon: BookOpen,
    },
  },
};

type HeaderFocalProps = {
  teacherName?: string;
  schoolName?: string;
  role?: TeacherRole;
  roles?: TeacherRole[];
  roleLabel?: string;
  onSignOut?: () => Promise<void> | void;
};

function resolvePrimaryRole(
  role?: TeacherRole,
  roles?: TeacherRole[],
): TeacherRole {
  const list = roles && roles.length > 0 ? roles : [role ?? "normal"];
  if (list.includes("focal")) return "focal";
  if (list.includes("class")) return "class";
  return "normal";
}

export default function HeaderFocal({
  teacherName = "Dlamini Themba Sandile",
  schoolName = "Mater Dolorosa High School",
  role,
  roles,
  roleLabel,
  onSignOut,
}: HeaderFocalProps) {
  const [isPending, startTransition] = useTransition();

  const primaryRole = resolvePrimaryRole(role, roles);
  const config = ROLE_HEADER_CONFIG[primaryRole];
  const activeRoles = roles && roles.length > 0 ? roles : [primaryRole];
  const displayLabel = roleLabel ?? config.label;

  const PrimaryIcon = config.primaryAction?.icon;
  const SecondaryIcon = config.secondaryAction?.icon;

  const handleSignOut = () => {
    startTransition(async () => {
      if (onSignOut) {
        await onSignOut();
      } else {
        await signOutAction();
      }
    });
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <SidebarTrigger className="-ml-1" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">
            {schoolName}
          </p>
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            {teacherName}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {config.secondaryAction && SecondaryIcon && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            nativeButton={false}
            className="hidden lg:inline-flex gap-1.5"
            render={
              <Link href={config.secondaryAction.href}>
                <SecondaryIcon className="h-3.5 w-3.5" />
                <span>{config.secondaryAction.label}</span>
              </Link>
            }
          />
        )}

        {config.primaryAction && PrimaryIcon && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            nativeButton={false}
            className="hidden sm:inline-flex gap-1.5"
            render={
              <Link href={config.primaryAction.href}>
                <PrimaryIcon className="h-3.5 w-3.5" />
                <span>{config.primaryAction.label}</span>
              </Link>
            }
          />
        )}

        <Badge
          variant={config.badgeVariant}
          className="hidden sm:inline-flex items-center gap-1 font-mono text-xs"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {displayLabel}
        </Badge>

        {activeRoles.length > 1 && (
          <Badge
            variant="outline"
            className="hidden xl:inline-flex font-mono text-[10px]"
          >
            +{activeRoles.length - 1} role
          </Badge>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSignOut}
          disabled={isPending}
          className="gap-1.5"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{isPending ? "Signing out..." : "Sign out"}</span>
        </Button>
      </div>
    </header>
  );
}
