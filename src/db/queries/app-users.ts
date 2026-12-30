import { eq } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { appUsers, schools, type AppUser } from "@/db/schema";

export type AllowedUserType = "school" | "admin";

export type AppUserAuthCheckResult =
  | { ok: true; appUser: AppUser; redirectTo: string }
  | {
      ok: false;
      reason:
        | "not_found"
        | "invalid_user_type"
        | "inactive_user"
        | "inactive_school";
      message: string;
    };

export function isAllowedUserType(
  userType: string | null | undefined,
): userType is AllowedUserType {
  return userType === "school" || userType === "admin";
}

export function getRedirectPathForUserType(userType: AllowedUserType): string {
  return userType === "admin" ? "/manage-schools" : "/teacher/dashboard";
}

export async function findAppUserByEmail(
  email: string,
): Promise<AppUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return null;

  const [record] = await db
    .select()
    .from(appUsers)
    .where(eq(appUsers.email, normalizedEmail))
    .limit(1);

  return record ?? null;
}

export async function findAppUserByAuthUserId(
  authUserId: string,
): Promise<AppUser | null> {
  if (!authUserId) return null;

  const [record] = await db
    .select()
    .from(appUsers)
    .where(eq(appUsers.authUserId, authUserId))
    .limit(1);

  return record ?? null;
}

/**
 * Verifies that the user exists in app_users, has an allowed userType
 * ("admin" | "school"), is active, and links authUserId if not yet set.
 */
export async function verifyAndLinkAppUser(input: {
  authUserId: string;
  email: string;
  fullName?: string;
}): Promise<AppUserAuthCheckResult> {
  const existing =
    (await findAppUserByAuthUserId(input.authUserId)) ??
    (await findAppUserByEmail(input.email));

  if (!existing) {
    return {
      ok: false,
      reason: "not_found",
      message:
        "Your account is not in app users. Contact your focal teacher or administrator.",
    };
  }

  if (!isAllowedUserType(existing.userType)) {
    return {
      ok: false,
      reason: "invalid_user_type",
      message:
        "Access denied: your user type is not authorized for this workspace.",
    };
  }

  if (existing.status !== "active") {
    return {
      ok: false,
      reason: "inactive_user",
      message: "Your app user account is inactive.",
    };
  }

  if (existing.userType === "school" && existing.schoolId) {
    const [school] = await db
      .select({ status: schools.status, isActive: schools.isActive })
      .from(schools)
      .where(eq(schools.id, existing.schoolId))
      .limit(1);

    if (!school || school.status !== "active" || !school.isActive) {
      return {
        ok: false,
        reason: "inactive_school",
        message:
          "Your school is pending approval or inactive. Access to teacher pages is blocked.",
      };
    }
  }

  const nextFullName = input.fullName?.trim() || existing.fullName;
  const needsUpdate =
    existing.authUserId !== input.authUserId ||
    !existing.activatedAt ||
    nextFullName !== existing.fullName;

  let linkedUser = existing;
  if (needsUpdate) {
    const [updated] = await db
      .update(appUsers)
      .set({
        authUserId: input.authUserId,
        fullName: nextFullName,
        activatedAt: existing.activatedAt ?? new Date(),
      })
      .where(eq(appUsers.id, existing.id))
      .returning();

    if (updated) {
      linkedUser = updated;
    }
  }

  return {
    ok: true,
    appUser: linkedUser,
    redirectTo: getRedirectPathForUserType(existing.userType),
  };
}

// import { requireAuthorizedAppUser } from "@/lib/current-app-user";

// export default async function ManageSchoolsPage() {
//   const { appUser } = await requireAuthorizedAppUser("admin");
//   // render manage schools UI...
// }
