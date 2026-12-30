import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm/_relations";
import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  index,
  pgEnum,
  type AnyPgColumn,
  date,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const appUserTypeEnum = pgEnum("app_user_type", ["school", "admin"]);

export const appUserRoleEnum = pgEnum("app_user_role", [
  "admin",
  "focal",
  "class",
  "normal",
]);

export const appUserStatusEnum = pgEnum("app_user_status", [
  "active",
  "inactive",
]);

export const eswatiniRegionEnum = pgEnum("eswatini_region", [
  "Hhohho",
  "Manzini",
  "Lubombo",
  "Shiselweni",
]);

export const schoolLevelEnum = pgEnum("school_level", ["primary", "high"]);

export const schoolStatusEnum = pgEnum("school_status", [
  "pending",
  "active",
  "inactive",
]);

export const schools = pgTable(
  "schools",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),

    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    region: eswatiniRegionEnum("region").notNull().default("Hhohho"),
    level: schoolLevelEnum("level").notNull().default("high"),
    phone: text("phone").notNull(),
    email: text("email"),
    postalAddress: text("postal_address"),
    motto: text("motto"),
    currentAcademicYear: text("current_academic_year")
      .notNull()
      .default("2026"),
    headteacherName: text("headteacher_name").notNull(),

    letterheadUrl: text("letterhead_url"),
    stampUrl: text("stamp_url"),
    headteacherSignatureUrl: text("headteacher_signature_url"),

    status: schoolStatusEnum("status").notNull().default("pending"),
    isActive: boolean("is_active").notNull().default(false),
    registeredAt: timestamp("registered_at", { withTimezone: true })
      .notNull()
      .defaultNow(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("schools_name_idx").on(table.name),
    index("schools_region_idx").on(table.region),
    index("schools_status_idx").on(table.status),
  ],
);

export const appUsers = pgTable(
  "app_users",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),

    authUserId: text("auth_user_id").unique(),

    email: text("email").notNull().unique(),
    fullName: text("full_name").notNull(),

    userType: appUserTypeEnum("user_type").notNull().default("school"),
    role: appUserRoleEnum("role").notNull().default("normal"),
    status: appUserStatusEnum("status").notNull().default("active"),

    schoolId: text("school_id").references((): AnyPgColumn => schools.id, {
      onDelete: "cascade",
    }),

    phone: text("phone"),
    preUploadedByEmail: text("pre_uploaded_by_email"),
    activatedAt: timestamp("activated_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("app_users_school_id_idx").on(table.schoolId),
    index("app_users_user_type_idx").on(table.userType),
    index("app_users_role_idx").on(table.role),
    index("app_users_status_idx").on(table.status),
  ],
);

export type AppUser = typeof appUsers.$inferSelect;
export type NewAppUser = typeof appUsers.$inferInsert;
export type School = typeof schools.$inferSelect;
export type NewSchool = typeof schools.$inferInsert;

// TERMS

export const schoolTerms = pgTable(
  "terms",
  {
    id: text("id").primaryKey(),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "cascade" }),
    academicYear: text("academic_year").notNull().default("2026"),
    name: text("name").notNull(),
    openingDate: date("opening_date").notNull(),
    closingDate: date("closing_date").notNull(),
    isCurrent: boolean("is_current").notNull().default(false),
    isFinalTerm: boolean("is_final_term").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("terms_school_year_idx").on(t.schoolId, t.academicYear),
    uniqueIndex("terms_single_current_per_year_idx")
      .on(t.schoolId, t.academicYear)
      .where(sql`${t.isCurrent} = true`),
    uniqueIndex("terms_single_final_per_year_idx")
      .on(t.schoolId, t.academicYear)
      .where(sql`${t.isFinalTerm} = true`),
  ],
);

// ASSESSMENTS

export const assessments = pgTable(
  "assessments",
  {
    id: text("id").primaryKey(),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "cascade" }),
    academicYear: text("academic_year").notNull().default("2026"),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("assessments_school_year_idx").on(t.schoolId, t.academicYear),
    uniqueIndex("assessments_school_year_name_idx").on(
      t.schoolId,
      t.academicYear,
      t.name,
    ),
  ],
);

export const curriculumTypeEnum = pgEnum("curriculum_type", ["CBE", "OBE"]);

// CLASSES

export const classes = pgTable(
  "classes",
  {
    id: text("id").primaryKey(),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    curriculum: curriculumTypeEnum("curriculum").notNull().default("CBE"),
    streamsCount: integer("streams_count").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [
    index("classes_school_idx").on(t.schoolId),
    uniqueIndex("classes_school_name_idx").on(t.schoolId, t.name),
  ],
);

export const classesRelations = relations(classes, ({ one }) => ({
  school: one(schools, {
    fields: [classes.schoolId],
    references: [schools.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const schoolsRelations = relations(schools, ({ many }) => ({
  users: many(appUsers),
  terms: many(schoolTerms),
  assessments: many(assessments),
  classes: many(classes),
}));

export const appUsersRelations = relations(appUsers, ({ one }) => ({
  school: one(schools, {
    fields: [appUsers.schoolId],
    references: [schools.id],
  }),
}));

export const schoolTermsRelations = relations(schoolTerms, ({ one }) => ({
  school: one(schools, {
    fields: [schoolTerms.schoolId],
    references: [schools.id],
  }),
}));

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  school: one(schools, {
    fields: [assessments.schoolId],
    references: [schools.id],
  }),
}));

export const schema = {
  user,
  session,
  account,
  verification,
  schools,
  appUsers,
  classes,
  userRelations,
  sessionRelations,
  accountRelations,
  schoolsRelations,
  appUsersRelations,
  classesRelations,
  schoolTermsRelations,
  assessmentsRelations,
  schoolTerms,
  assessments,
};
