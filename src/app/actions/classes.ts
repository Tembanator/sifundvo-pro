"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/drizzle";
import { classes } from "@/db/schema";
import { requireAuthorizedAppUser } from "@/lib/current-app-user";

export type CurriculumType = "CBE" | "OBE";

export type SchoolClassRecord = {
  id: string;
  name: string;
  curriculum: CurriculumType;
  streamsCount: number;
};

const saveClassSchema = z.object({
  id: z.string().trim().min(1).optional(),
  name: z
    .string()
    .trim()
    .min(1, "Please enter a class name (e.g. Form 1, Grade 8).")
    .max(80, "Class name must be 80 characters or fewer."),
  curriculum: z.enum(["CBE", "OBE"]),
  streamsCount: z.coerce
    .number()
    .int("Number of streams must be a whole number.")
    .min(1, "Number of streams must be at least 1.")
    .max(20, "Number of streams cannot exceed 20."),
});

async function getAuthorizedSchoolId(): Promise<string> {
  const { appUser } = await requireAuthorizedAppUser("school");
  if (!appUser.schoolId) {
    throw new Error("Your account is not linked to a school.");
  }
  return appUser.schoolId;
}

function isUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? String(err.code) : "";
  const causeCode =
    "cause" in err &&
    err.cause &&
    typeof err.cause === "object" &&
    "code" in err.cause
      ? String(err.cause.code)
      : "";
  return code === "23505" || causeCode === "23505";
}

export async function getClassesForSchool(): Promise<SchoolClassRecord[]> {
  const schoolId = await getAuthorizedSchoolId();

  return db
    .select({
      id: classes.id,
      name: classes.name,
      curriculum: classes.curriculum,
      streamsCount: classes.streamsCount,
    })
    .from(classes)
    .where(eq(classes.schoolId, schoolId))
    .orderBy(asc(classes.createdAt), asc(classes.name));
}

export async function saveSchoolClassAction(rawInput: unknown) {
  const schoolId = await getAuthorizedSchoolId();
  const parsed = saveClassSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid class details.",
    };
  }

  const { id, name, curriculum, streamsCount } = parsed.data;

  try {
    if (id) {
      const [updated] = await db
        .update(classes)
        .set({
          name,
          curriculum,
          streamsCount,
          updatedAt: new Date(),
        })
        .where(and(eq(classes.id, id), eq(classes.schoolId, schoolId)))
        .returning({
          id: classes.id,
          name: classes.name,
          curriculum: classes.curriculum,
          streamsCount: classes.streamsCount,
        });

      if (!updated) {
        return {
          ok: false as const,
          error: "Class not found for your school.",
        };
      }

      revalidatePath("/teacher/classes");
      return { ok: true as const, schoolClass: updated };
    }

    const [inserted] = await db
      .insert(classes)
      .values({
        id: crypto.randomUUID(),
        schoolId,
        name,
        curriculum,
        streamsCount,
      })
      .returning({
        id: classes.id,
        name: classes.name,
        curriculum: classes.curriculum,
        streamsCount: classes.streamsCount,
      });

    revalidatePath("/teacher/classes");
    return { ok: true as const, schoolClass: inserted };
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return {
        ok: false as const,
        error: `A class named "${name}" already exists in your school.`,
      };
    }
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to save class.",
    };
  }
}

export async function deleteSchoolClassAction(classId: string) {
  const schoolId = await getAuthorizedSchoolId();

  if (!classId.trim()) {
    return { ok: false as const, error: "Invalid class ID." };
  }

  try {
    const [deleted] = await db
      .delete(classes)
      .where(and(eq(classes.id, classId), eq(classes.schoolId, schoolId)))
      .returning({ id: classes.id });

    if (!deleted) {
      return {
        ok: false as const,
        error: "Class not found for your school.",
      };
    }

    revalidatePath("/teacher/classes");
    return { ok: true as const };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Failed to delete class.",
    };
  }
}
