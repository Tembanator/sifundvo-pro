import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  verifyAndLinkAppUser,
  type AllowedUserType,
} from "@/db/queries/app-users";

export async function requireAuthorizedAppUser(requiredType?: AllowedUserType) {
  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  let check: Awaited<ReturnType<typeof verifyAndLinkAppUser>> | null = null;

  try {
    await connection();

    session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id || !session?.user?.email) {
      session = null;
    } else {
      check = await verifyAndLinkAppUser({
        authUserId: session.user.id,
        email: session.user.email,
        fullName: session.user.name,
      });
    }
  } catch (error) {
    console.error("[requireAuthorizedAppUser] Auth/verification error:", error);
    redirect("/login");
  }

  if (!session?.user || !check) {
    redirect("/login");
  }

  if (!check.ok) {
    redirect("/login");
  }

  if (requiredType && check.appUser.userType !== requiredType) {
    redirect(check.redirectTo);
  }

  return { session, appUser: check.appUser };
}
