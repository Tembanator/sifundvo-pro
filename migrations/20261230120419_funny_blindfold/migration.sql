CREATE TYPE "app_user_role" AS ENUM('admin', 'focal', 'class', 'normal');--> statement-breakpoint
CREATE TYPE "app_user_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "app_user_type" AS ENUM('school', 'admin');--> statement-breakpoint
CREATE TYPE "eswatini_region" AS ENUM('Hhohho', 'Manzini', 'Lubombo', 'Shiselweni');--> statement-breakpoint
CREATE TYPE "school_level" AS ENUM('primary', 'high');--> statement-breakpoint
CREATE TYPE "school_status" AS ENUM('pending', 'active', 'inactive');--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app_users" (
	"id" text PRIMARY KEY,
	"auth_user_id" text UNIQUE,
	"email" text NOT NULL UNIQUE,
	"full_name" text NOT NULL,
	"user_type" "app_user_type" DEFAULT 'school'::"app_user_type" NOT NULL,
	"role" "app_user_role" DEFAULT 'normal'::"app_user_role" NOT NULL,
	"status" "app_user_status" DEFAULT 'active'::"app_user_status" NOT NULL,
	"school_id" text,
	"assigned_class" text,
	"assigned_stream" text,
	"phone" text,
	"pre_uploaded_by_email" text,
	"activated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "terms" (
	"id" text PRIMARY KEY,
	"school_id" text NOT NULL,
	"academic_year" text DEFAULT '2026' NOT NULL,
	"name" text NOT NULL,
	"opening_date" date NOT NULL,
	"closing_date" date NOT NULL,
	"is_current" boolean DEFAULT false NOT NULL,
	"is_final_term" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "schools" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"region" "eswatini_region" DEFAULT 'Hhohho'::"eswatini_region" NOT NULL,
	"level" "school_level" DEFAULT 'high'::"school_level" NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"postal_address" text,
	"motto" text,
	"current_academic_year" text DEFAULT '2026' NOT NULL,
	"headteacher_name" text NOT NULL,
	"letterhead_url" text,
	"stamp_url" text,
	"headteacher_signature_url" text,
	"status" "school_status" DEFAULT 'pending'::"school_status" NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"registered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "app_users_school_id_idx" ON "app_users" ("school_id");--> statement-breakpoint
CREATE INDEX "app_users_user_type_idx" ON "app_users" ("user_type");--> statement-breakpoint
CREATE INDEX "app_users_role_idx" ON "app_users" ("role");--> statement-breakpoint
CREATE INDEX "app_users_status_idx" ON "app_users" ("status");--> statement-breakpoint
CREATE INDEX "app_users_class_stream_idx" ON "app_users" ("assigned_class","assigned_stream");--> statement-breakpoint
CREATE INDEX "terms_school_year_idx" ON "terms" ("school_id","academic_year");--> statement-breakpoint
CREATE UNIQUE INDEX "terms_single_current_per_year_idx" ON "terms" ("school_id","academic_year") WHERE "is_current" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "terms_single_final_per_year_idx" ON "terms" ("school_id","academic_year") WHERE "is_final_term" = true;--> statement-breakpoint
CREATE INDEX "schools_name_idx" ON "schools" ("name");--> statement-breakpoint
CREATE INDEX "schools_region_idx" ON "schools" ("region");--> statement-breakpoint
CREATE INDEX "schools_status_idx" ON "schools" ("status");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "app_users" ADD CONSTRAINT "app_users_school_id_schools_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "terms" ADD CONSTRAINT "terms_school_id_schools_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;