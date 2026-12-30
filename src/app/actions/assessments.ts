"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/drizzle";
import { assessments, schools } from "@/db/schema";
import { requireAuthorizedAppUser } from "@/lib/current-app-user";

export type AssessmentRecord = {
  id: string;
  academicYear: string;
  name: string;
};

const saveAssessmentSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Please enter an assessment name.").max(100),
});

async function getAuthorizedSchoolContext(): Promise<{
  schoolId: string;
  currentAcademicYear: string;
}> {
  const { appUser } = await requireAuthorizedAppUser("school");
  if (!appUser.schoolId) {
    throw new Error("Your account is not linked to a school.");
  }

  const [school] = await db
    .select({ currentAcademicYear: schools.currentAcademicYear })
    .from(schools)
    .where(eq(schools.id, appUser.schoolId))
    .limit(1);

  return {
    schoolId: appUser.schoolId,
    currentAcademicYear: school?.currentAcademicYear || "2026",
  };
}

export async function getAssessmentsForCurrentYear(): Promise<{
  academicYear: string;
  items: AssessmentRecord[];
}> {
  const { schoolId, currentAcademicYear } = await getAuthorizedSchoolContext();

  const items = await db
    .select({
      id: assessments.id,
      academicYear: assessments.academicYear,
      name: assessments.name,
    })
    .from(assessments)
    .where(
      and(
        eq(assessments.schoolId, schoolId),
        eq(assessments.academicYear, currentAcademicYear),
      ),
    )
    .orderBy(asc(assessments.createdAt), asc(assessments.name));

  return { academicYear: currentAcademicYear, items };
}

export async function saveAssessmentAction(rawInput: unknown) {
  const { schoolId, currentAcademicYear } = await getAuthorizedSchoolContext();
  const parsed = saveAssessmentSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid assessment name.",
    };
  }

  const { id, name } = parsed.data;

  try {
    if (id) {
      const [updated] = await db
        .update(assessments)
        .set({
          name,
          academicYear: currentAcademicYear,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(assessments.id, id),
            eq(assessments.schoolId, schoolId),
            eq(assessments.academicYear, currentAcademicYear),
          ),
        )
        .returning({
          id: assessments.id,
          academicYear: assessments.academicYear,
          name: assessments.name,
        });

      if (!updated) {
        return {
          ok: false as const,
          error:
            "Assessment not found for your school and current academic year.",
        };
      }

      revalidatePath("/teacher/assessments-settings");
      return { ok: true as const, assessment: updated };
    }

    const [inserted] = await db
      .insert(assessments)
      .values({
        id: crypto.randomUUID(),
        schoolId,
        academicYear: currentAcademicYear,
        name,
      })
      .returning({
        id: assessments.id,
        academicYear: assessments.academicYear,
        name: assessments.name,
      });

    revalidatePath("/teacher/assessments-settings");
    return { ok: true as const, assessment: inserted };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to save assessment.",
    };
  }
}

export async function deleteAssessmentAction(assessmentId: string) {
  const { schoolId, currentAcademicYear } = await getAuthorizedSchoolContext();

  try {
    await db
      .delete(assessments)
      .where(
        and(
          eq(assessments.id, assessmentId),
          eq(assessments.schoolId, schoolId),
          eq(assessments.academicYear, currentAcademicYear),
        ),
      );

    revalidatePath("/teacher/assessments-settings");
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      error:
        err instanceof Error ? err.message : "Failed to delete assessment.",
    };
  }
}
