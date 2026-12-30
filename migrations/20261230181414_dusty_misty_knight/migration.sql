CREATE TYPE "curriculum_type" AS ENUM('CBE', 'OBE');--> statement-breakpoint
CREATE TABLE "classes" (
	"id" text PRIMARY KEY,
	"school_id" text NOT NULL,
	"name" text NOT NULL,
	"curriculum" "curriculum_type" DEFAULT 'CBE'::"curriculum_type" NOT NULL,
	"streams_count" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "classes_school_idx" ON "classes" ("school_id");--> statement-breakpoint
CREATE UNIQUE INDEX "classes_school_name_idx" ON "classes" ("school_id","name");--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_school_id_schools_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE;