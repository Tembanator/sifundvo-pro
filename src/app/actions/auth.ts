"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  findAppUserByEmail,
  isAllowedUserType,
  verifyAndLinkAppUser,
} from "@/db/queries/app-users";

export type AuthActionState = {
  error?: string;
};

const signUpSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters."),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signUpAction(
  _prevState: AuthActionState | null,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    name: getFormString(formData, "name"),
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
    confirmPassword: getFormString(formData, "confirm-password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid form details.",
    };
  }

  const preUploaded = await findAppUserByEmail(parsed.data.email);
  if (!preUploaded) {
    return {
      error: "No pre-uploaded account found in app_users for this email.",
    };
  }

  if (!isAllowedUserType(preUploaded.userType)) {
    return {
      error: "Access denied: only school or admin users are permitted.",
    };
  }

  if (preUploaded.status !== "active") {
    return { error: "Your app user account is inactive." };
  }

  let destination = "/teacher/dashboard";

  try {
    const created = await auth.api.signUpEmail({
      headers: await headers(),
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
    });

    if (!created?.user) {
      return { error: "Could not create your account." };
    }

    const check = await verifyAndLinkAppUser({
      authUserId: created.user.id,
      email: created.user.email,
      fullName: created.user.name,
    });

    if (!check.ok) {
      await auth.api.signOut({ headers: await headers() }).catch(() => {});
      return { error: check.message };
    }

    destination = check.redirectTo;
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Could not create your account.",
    };
  }

  redirect(destination);
}

export async function signInAction(
  _prevState: AuthActionState | null,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: getFormString(formData, "email"),
    password: getFormString(formData, "password"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Please check your credentials.",
    };
  }

  const preUploaded = await findAppUserByEmail(parsed.data.email);
  if (!preUploaded) {
    return {
      error:
        "This email does not exist in app_users. Contact your administrator.",
    };
  }

  if (!isAllowedUserType(preUploaded.userType)) {
    return {
      error: "Access denied: only school or admin users are permitted.",
    };
  }

  if (preUploaded.status !== "active") {
    return { error: "Your app user account is inactive." };
  }

  let destination = "/teacher/dashboard";

  try {
    const signedIn = await auth.api.signInEmail({
      headers: await headers(),
      body: {
        email: parsed.data.email,
        password: parsed.data.password,
      },
    });

    if (!signedIn?.user) {
      return { error: "Invalid email or password." };
    }

    const check = await verifyAndLinkAppUser({
      authUserId: signedIn.user.id,
      email: signedIn.user.email,
      fullName: signedIn.user.name,
    });

    if (!check.ok) {
      await auth.api.signOut({ headers: await headers() }).catch(() => {});
      return { error: check.message };
    }

    destination = check.redirectTo;
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Invalid email or password.",
    };
  }

  redirect(destination);
}

export async function signOutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}
