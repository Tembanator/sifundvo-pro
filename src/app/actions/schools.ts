"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db/drizzle";
import { schools, appUsers } from "@/db/schema";
import {
  registerSchoolSchema,
  type RegisterSchoolInput,
  type RegisterSchoolState,
} from "@/lib/validations/schools";
import { requireAuthorizedAppUser } from "@/lib/current-app-user";
import z from "zod";

const REGION_MAP = {
  hhohho: "Hhohho",
  manzini: "Manzini",
  shiselweni: "Shiselweni",
  lubombo: "Lubombo",
} as const;

const LEVEL_MAP = {
  primary: "primary",
  secondary: "high",
  high: "high",
} as const;

const UI_STATUS_TO_DB_STATUS = {
  pending: "pending",
  approved: "active",
  suspended: "inactive",
} as const;

function getFormString(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);
  return typeof value === "string" ? value : "";
}

function createUniqueSlugBase(schoolName: string): string {
  const baseSlug = schoolName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return baseSlug || "school";
}

export async function registerSchoolAction(
  _previousState: RegisterSchoolState | null,
  formData: FormData,
): Promise<RegisterSchoolState> {
  const rawFocalTeacherPhone = getFormString(formData, "focalTeacherPhone");
  const rawSchoolPhone = getFormString(formData, "phone");

  const validationResult = registerSchoolSchema.safeParse({
    schoolName: getFormString(formData, "schoolName"),
    region: getFormString(formData, "region") || "hhohho",
    schoolType: getFormString(formData, "schoolType") || "high",
    phone: rawSchoolPhone || rawFocalTeacherPhone,
    headteacherName: getFormString(formData, "headteacherName"),
    focalTeacherFullName: getFormString(formData, "focalTeacherFullName"),
    focalTeacherEmail: getFormString(formData, "focalTeacherEmail"),
    focalTeacherPhone: rawFocalTeacherPhone,
  });

  if (!validationResult.success) {
    const fieldErrors: Partial<Record<keyof RegisterSchoolInput, string>> = {};

    for (const validationIssue of validationResult.error.issues) {
      const fieldKey = validationIssue.path[0];
      if (
        typeof fieldKey === "string" &&
        fieldKey in registerSchoolSchema.shape &&
        !fieldErrors[fieldKey as keyof RegisterSchoolInput]
      ) {
        fieldErrors[fieldKey as keyof RegisterSchoolInput] =
          validationIssue.message;
      }
    }

    return {
      error:
        validationResult.error.issues[0]?.message ??
        "Please review the form fields.",
      fieldErrors,
    };
  }

  const formValues = validationResult.data;
  const databaseRegion = REGION_MAP[formValues.region];
  const databaseLevel = LEVEL_MAP[formValues.schoolType];
  const contactPhone =
    formValues.phone || formValues.focalTeacherPhone || "Not provided";
  const principalName =
    formValues.headteacherName || formValues.focalTeacherFullName;

  let createdSchoolId: string | null = null;

  try {
    const [existingUser] = await db
      .select()
      .from(appUsers)
      .where(eq(appUsers.email, formValues.focalTeacherEmail))
      .limit(1);

    const uniqueSuffix = crypto.randomUUID().slice(0, 6);
    const schoolSlug = `${createUniqueSlugBase(formValues.schoolName)}-${uniqueSuffix}`;

    const [insertedSchool] = await db
      .insert(schools)
      .values({
        name: formValues.schoolName,
        slug: schoolSlug,
        region: databaseRegion,
        level: databaseLevel,
        phone: contactPhone,
        headteacherName: principalName,
        status: "pending",
        isActive: false,
      })
      .returning();

    createdSchoolId = insertedSchool.id;

    if (existingUser) {
      await db
        .update(appUsers)
        .set({
          fullName: formValues.focalTeacherFullName,
          userType: "school",
          role: "focal",
          schoolId: insertedSchool.id,
          phone: formValues.focalTeacherPhone || existingUser.phone,
          preUploadedByEmail: formValues.focalTeacherEmail,
        })
        .where(eq(appUsers.id, existingUser.id));
    } else {
      await db.insert(appUsers).values({
        email: formValues.focalTeacherEmail,
        fullName: formValues.focalTeacherFullName,
        userType: "school",
        role: "focal",
        status: "active",
        schoolId: insertedSchool.id,
        phone: formValues.focalTeacherPhone || null,
        preUploadedByEmail: formValues.focalTeacherEmail,
      });
    }

    return {
      submitted: true,
      schoolId: insertedSchool.id,
      focalTeacherFullName: formValues.focalTeacherFullName,
      focalTeacherEmail: formValues.focalTeacherEmail,
    };
  } catch (error) {
    // Compensating cleanup since neon-http does not support transactions
    if (createdSchoolId) {
      try {
        await db.delete(schools).where(eq(schools.id, createdSchoolId));
      } catch {
        // Ignore cleanup failure and return the original error
      }
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Failed to submit school registration. Please try again.",
    };
  }
}

export type SchoolStatus = "pending" | "approved" | "suspended";

export type AdminSchoolRow = {
  id: string;
  name: string;
  slug: string;
  region: "Hhohho" | "Manzini" | "Lubombo" | "Shiselweni";
  type: "Primary" | "High School" | "Combined";
  focalTeacherFullName: string;
  focalTeacherEmail: string;
  status: SchoolStatus;
  createdAt: string;
};

function normalizeRegion(
  region: string | null | undefined,
): AdminSchoolRow["region"] {
  if (
    region === "Hhohho" ||
    region === "Manzini" ||
    region === "Lubombo" ||
    region === "Shiselweni"
  ) {
    return region;
  }
  return "Hhohho";
}

function normalizeType(
  schoolLevel: string | null | undefined,
): AdminSchoolRow["type"] {
  if (schoolLevel === "primary" || schoolLevel === "Primary") {
    return "Primary";
  }
  if (schoolLevel === "combined" || schoolLevel === "Combined") {
    return "Combined";
  }
  return "High School";
}

function normalizeStatus(
  status: string | null | undefined,
  isActive?: boolean | null,
): SchoolStatus {
  if (status === "active" || status === "approved" || isActive) {
    return "approved";
  }
  if (status === "inactive" || status === "suspended") {
    return "suspended";
  }
  return "pending";
}

export async function getSchoolsForAdmin(): Promise<AdminSchoolRow[]> {
  await requireAuthorizedAppUser("admin");

  const rows = await db
    .select({
      id: schools.id,
      name: schools.name,
      slug: schools.slug,
      region: schools.region,
      type: schools.level,
      status: schools.status,
      isActive: schools.isActive,
      createdAt: schools.createdAt,
      focalTeacherFullName: appUsers.fullName,
      focalTeacherEmail: appUsers.email,
    })
    .from(schools)
    .leftJoin(
      appUsers,
      and(eq(appUsers.schoolId, schools.id), eq(appUsers.role, "focal")),
    )
    .orderBy(desc(schools.createdAt));

  const bySchoolId = new Map<string, AdminSchoolRow>();

  for (const row of rows) {
    if (bySchoolId.has(row.id)) continue;

    bySchoolId.set(row.id, {
      id: row.id,
      name: row.name,
      slug: row.slug ?? row.id,
      region: normalizeRegion(row.region),
      type: normalizeType(row.type),
      focalTeacherFullName: row.focalTeacherFullName ?? "Unassigned",
      focalTeacherEmail: row.focalTeacherEmail ?? "—",
      status: normalizeStatus(row.status, row.isActive),
      createdAt:
        row.createdAt instanceof Date
          ? row.createdAt.toISOString().slice(0, 10)
          : String(row.createdAt ?? "").slice(0, 10),
    });
  }

  return Array.from(bySchoolId.values());
}

export async function updateSchoolStatusAction(
  schoolId: string,
  status: SchoolStatus,
): Promise<{ ok: boolean; error?: string }> {
  await requireAuthorizedAppUser("admin");

  try {
    const databaseStatus = UI_STATUS_TO_DB_STATUS[status];
    const isActive = status === "approved";

    await db
      .update(schools)
      .set({
        status: databaseStatus,
        isActive,
      })
      .where(eq(schools.id, schoolId));

    if (status === "suspended") {
      await db
        .update(appUsers)
        .set({ status: "inactive" })
        .where(eq(appUsers.schoolId, schoolId));
    } else if (status === "approved") {
      await db
        .update(appUsers)
        .set({ status: "active" })
        .where(eq(appUsers.schoolId, schoolId));
    }

    revalidatePath("/manage-schools");
    revalidatePath("/teacher/dashboard");

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to update school status.",
    };
  }
}

const academicYearSchema = z
  .string()
  .trim()
  .regex(/^\d{4}(-\d{4})?$/, "Academic year must be e.g. 2026 or 2026-2027.");

async function getAuthorizedSchoolId(): Promise<string> {
  const { appUser } = await requireAuthorizedAppUser("school");
  if (!appUser.schoolId) {
    throw new Error("Your account is not linked to a school.");
  }
  return appUser.schoolId;
}

export async function updateSchoolCurrentAcademicYearAction(
  nextAcademicYear: string,
) {
  const schoolId = await getAuthorizedSchoolId();
  const parsed = academicYearSchema.safeParse(nextAcademicYear);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid academic year.",
    };
  }

  try {
    await db
      .update(schools)
      .set({
        currentAcademicYear: parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(schools.id, schoolId));

    revalidatePath("/teacher/school-settings");
    revalidatePath("/teacher/terms-settings");
    return { ok: true as const, academicYear: parsed.data };
  } catch (err) {
    return {
      ok: false as const,
      error:
        err instanceof Error
          ? err.message
          : "Failed to update current academic year.",
    };
  }
}
