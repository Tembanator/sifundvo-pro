import { eq } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { schools } from "@/db/schema";
import { requireAuthorizedAppUser } from "@/lib/current-app-user";
import type { TeacherRole } from "@/components/teacher/sidebar/SidebarTeacher";

export type TeacherHeaderContext = {
  teacherName: string;
  schoolName: string;
  roles: TeacherRole[];
};

function resolveTeacherRoles(rawRole: unknown): TeacherRole[] {
  const values = Array.isArray(rawRole) ? rawRole : [rawRole];
  const mapped = values
    .map((v) =>
      String(v ?? "")
        .trim()
        .toLowerCase(),
    )
    .map((v): TeacherRole | null => {
      if (v === "focal" || v === "focal_teacher") return "focal";
      if (v === "class" || v === "class_teacher") return "class";
      if (v === "normal" || v === "subject" || v === "teacher") return "normal";
      return null;
    })
    .filter((v): v is TeacherRole => v !== null);

  return mapped.length > 0 ? Array.from(new Set(mapped)) : ["normal"];
}

export async function getTeacherHeaderContext(): Promise<TeacherHeaderContext> {
  const { session, appUser } = await requireAuthorizedAppUser("school");

  let schoolName = "Assigned School";
  if (appUser.schoolId) {
    const [school] = await db
      .select({ name: schools.name })
      .from(schools)
      .where(eq(schools.id, appUser.schoolId))
      .limit(1);

    if (school?.name) {
      schoolName = school.name;
    }
  }

  const teacherName =
    appUser.fullName?.trim() || session.user.name?.trim() || session.user.email;

  const rawRole =
    (appUser as { teacherRole?: unknown; role?: unknown }).teacherRole ??
    (appUser as { role?: unknown }).role;

  return {
    teacherName,
    schoolName,
    roles: resolveTeacherRoles(rawRole),
  };
}
