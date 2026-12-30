import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  verifyAndLinkAppUser,
  type AllowedUserType,
} from "@/db/queries/app-users";

export async function requireAuthorizedAppUser(requiredType?: AllowedUserType) {
  await connection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const check = await verifyAndLinkAppUser({
    authUserId: session.user.id,
    email: session.user.email,
    fullName: session.user.name,
  });

  if (!check.ok) {
    redirect("/login");
  }

  if (requiredType && check.appUser.userType !== requiredType) {
    redirect(check.redirectTo);
  }

  return { session, appUser: check.appUser };
}
