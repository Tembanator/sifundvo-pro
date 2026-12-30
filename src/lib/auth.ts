import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/db/drizzle";
import { schema, user as authUserTable } from "@/db/schema";
import {
  findAppUserByAuthUserId,
  findAppUserByEmail,
  isAllowedUserType,
  verifyAndLinkAppUser,
} from "@/db/queries/app-users";
import { headers } from "next/headers";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          const preUploaded = await findAppUserByEmail(newUser.email);
          if (!preUploaded) {
            throw new APIError("FORBIDDEN", {
              message:
                "This email is not registered in app_users. Contact your focal teacher or administrator.",
            });
          }

          if (!isAllowedUserType(preUploaded.userType)) {
            throw new APIError("FORBIDDEN", {
              message:
                "Only school users and administrators are allowed to register.",
            });
          }

          if (preUploaded.status !== "active") {
            throw new APIError("FORBIDDEN", {
              message: "This app user account is inactive.",
            });
          }

          return {
            data: {
              ...newUser,
              name: preUploaded.fullName || newUser.name,
            },
          };
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          const [authUser] = await db
            .select({
              id: authUserTable.id,
              email: authUserTable.email,
              name: authUserTable.name,
            })
            .from(authUserTable)
            .where(eq(authUserTable.id, session.userId))
            .limit(1);

          if (authUser) {
            await verifyAndLinkAppUser({
              authUserId: authUser.id,
              email: authUser.email,
              fullName: authUser.name,
            });
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type NavUserInfo = {
  isAuthenticated: boolean;
  userType: "school" | "admin" | null;
};

export async function getNavUserAction(): Promise<NavUserInfo> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { isAuthenticated: false, userType: null };
  }

  const appUser =
    (await findAppUserByAuthUserId(session.user.id)) ??
    (await findAppUserByEmail(session.user.email));

  if (
    !appUser ||
    (appUser.userType !== "school" && appUser.userType !== "admin")
  ) {
    return { isAuthenticated: true, userType: null };
  }

  return {
    isAuthenticated: true,
    userType: appUser.userType,
  };
}
