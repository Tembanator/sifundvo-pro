import React, { Suspense } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import SidebarTeacher from "@/components/teacher/sidebar/SidebarTeacher";
import { getTeacherHeaderContext } from "@/lib/teacher-context";
import HeaderTeacher from "@/components/teacher/header/HeaderTeacher";

async function TeacherChrome() {
  const { teacherName, schoolName, roles } = await getTeacherHeaderContext();

  return (
    <>
      <SidebarTeacher roles={roles} />
      <SidebarInset className="flex flex-1 flex-col min-w-0">
        <HeaderTeacher
          teacherName={teacherName}
          schoolName={schoolName}
          roles={roles}
        />
        <div className="flex-1 min-w-0" />
      </SidebarInset>
    </>
  );
}

export default function FocalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground font-sans">
        <Suspense
          fallback={
            <div className="flex flex-1 min-w-0">
              <div className="w-64 shrink-0 border-r border-border bg-sidebar" />
              <div className="flex-1 h-14 border-b border-border bg-background" />
            </div>
          }
        >
          <TeacherShell children={children} />
        </Suspense>
      </div>
    </SidebarProvider>
  );
}

async function TeacherShell({ children }: { children: React.ReactNode }) {
  const { teacherName, schoolName, roles } = await getTeacherHeaderContext();

  return (
    <>
      <SidebarTeacher roles={roles} />
      <SidebarInset className="flex flex-1 flex-col min-w-0">
        <HeaderTeacher
          teacherName={teacherName}
          schoolName={schoolName}
          roles={roles}
        />
        <div className="flex-1 min-w-0">{children}</div>
      </SidebarInset>
    </>
  );
}
