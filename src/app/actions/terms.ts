"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/drizzle";
import { schools, schoolTerms } from "@/db/schema";
import { requireAuthorizedAppUser } from "@/lib/current-app-user";

export type SchoolTermRecord = {
  id: string;
  academicYear: string;
  name: string;
  openingDate: string;
  closingDate: string;
  isCurrent: boolean;
  isFinalTerm: boolean;
};

const saveTermSchema = z.object({
  id: z.string().optional(),
  academicYear: z
    .string()
    .trim()
    .regex(/^\d{4}(-\d{4})?$/, "Academic year must be e.g. 2026."),
  name: z.string().trim().min(1, "Term name is required.").max(80),
  openingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Opening date is required."),
  closingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Closing date is required."),
  isCurrent: z.boolean().default(false),
  isFinalTerm: z.boolean().default(false),
});

async function getAuthorizedSchoolId(): Promise<string> {
  const { appUser } = await requireAuthorizedAppUser("school");
  if (!appUser.schoolId) {
    throw new Error("Your account is not linked to a school.");
  }
  return appUser.schoolId;
}

export async function getSchoolCurrentAcademicYear(): Promise<string> {
  const schoolId = await getAuthorizedSchoolId();
  const [school] = await db
    .select({ currentAcademicYear: schools.currentAcademicYear })
    .from(schools)
    .where(eq(schools.id, schoolId))
    .limit(1);

  return school?.currentAcademicYear || "2026";
}

export async function getTermsForSchool(
  academicYear?: string,
): Promise<SchoolTermRecord[]> {
  const schoolId = await getAuthorizedSchoolId();

  let targetYear = academicYear;
  if (!targetYear) {
    const [school] = await db
      .select({ currentAcademicYear: schools.currentAcademicYear })
      .from(schools)
      .where(eq(schools.id, schoolId))
      .limit(1);
    targetYear = school?.currentAcademicYear || "2026";
  }

  return db
    .select({
      id: schoolTerms.id,
      academicYear: schoolTerms.academicYear,
      name: schoolTerms.name,
      openingDate: schoolTerms.openingDate,
      closingDate: schoolTerms.closingDate,
      isCurrent: schoolTerms.isCurrent,
      isFinalTerm: schoolTerms.isFinalTerm,
    })
    .from(schoolTerms)
    .where(
      and(
        eq(schoolTerms.schoolId, schoolId),
        eq(schoolTerms.academicYear, targetYear),
      ),
    )
    .orderBy(asc(schoolTerms.openingDate), asc(schoolTerms.name));
}

export async function saveSchoolTermAction(rawInput: unknown) {
  const schoolId = await getAuthorizedSchoolId();
  const parsed = saveTermSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid term details.",
    };
  }

  const input = parsed.data;
  if (input.closingDate < input.openingDate) {
    return {
      ok: false as const,
      error: "Closing date cannot be earlier than the opening date.",
    };
  }

  try {
    if (input.isCurrent) {
      await db
        .update(schoolTerms)
        .set({ isCurrent: false })
        .where(
          and(
            eq(schoolTerms.schoolId, schoolId),
            eq(schoolTerms.academicYear, input.academicYear),
          ),
        );
    }

    if (input.isFinalTerm) {
      await db
        .update(schoolTerms)
        .set({ isFinalTerm: false })
        .where(
          and(
            eq(schoolTerms.schoolId, schoolId),
            eq(schoolTerms.academicYear, input.academicYear),
          ),
        );
    }

    if (input.id) {
      const [updated] = await db
        .update(schoolTerms)
        .set({
          academicYear: input.academicYear,
          name: input.name,
          openingDate: input.openingDate,
          closingDate: input.closingDate,
          isCurrent: input.isCurrent,
          isFinalTerm: input.isFinalTerm,
          updatedAt: new Date(),
        })
        .where(
          and(eq(schoolTerms.id, input.id), eq(schoolTerms.schoolId, schoolId)),
        )
        .returning({
          id: schoolTerms.id,
          academicYear: schoolTerms.academicYear,
          name: schoolTerms.name,
          openingDate: schoolTerms.openingDate,
          closingDate: schoolTerms.closingDate,
          isCurrent: schoolTerms.isCurrent,
          isFinalTerm: schoolTerms.isFinalTerm,
        });

      if (!updated) {
        return {
          ok: false as const,
          error: "Term not found for your school.",
        };
      }

      revalidatePath("/teacher/terms-settings");
      return { ok: true as const, term: updated };
    }

    const [inserted] = await db
      .insert(schoolTerms)
      .values({
        id: crypto.randomUUID(),
        schoolId,
        academicYear: input.academicYear,
        name: input.name,
        openingDate: input.openingDate,
        closingDate: input.closingDate,
        isCurrent: input.isCurrent,
        isFinalTerm: input.isFinalTerm,
      })
      .returning({
        id: schoolTerms.id,
        academicYear: schoolTerms.academicYear,
        name: schoolTerms.name,
        openingDate: schoolTerms.openingDate,
        closingDate: schoolTerms.closingDate,
        isCurrent: schoolTerms.isCurrent,
        isFinalTerm: schoolTerms.isFinalTerm,
      });

    revalidatePath("/teacher/terms-settings");
    return { ok: true as const, term: inserted };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to save term.",
    };
  }
}

export async function setCurrentTermAction(
  termId: string,
  academicYear: string,
) {
  const schoolId = await getAuthorizedSchoolId();

  try {
    await db
      .update(schoolTerms)
      .set({ isCurrent: false })
      .where(
        and(
          eq(schoolTerms.schoolId, schoolId),
          eq(schoolTerms.academicYear, academicYear),
        ),
      );

    await db
      .update(schoolTerms)
      .set({ isCurrent: true, updatedAt: new Date() })
      .where(
        and(
          eq(schoolTerms.id, termId),
          eq(schoolTerms.schoolId, schoolId),
          eq(schoolTerms.academicYear, academicYear),
        ),
      );

    revalidatePath("/teacher/terms-settings");
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to set current term.",
    };
  }
}

export async function deleteSchoolTermAction(termId: string) {
  const schoolId = await getAuthorizedSchoolId();

  try {
    await db
      .delete(schoolTerms)
      .where(
        and(eq(schoolTerms.id, termId), eq(schoolTerms.schoolId, schoolId)),
      );

    revalidatePath("/teacher/terms-settings");
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to delete term.",
    };
  }
}
