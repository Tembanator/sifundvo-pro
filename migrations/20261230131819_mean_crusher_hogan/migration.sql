CREATE TABLE "assessments" (
	"id" text PRIMARY KEY,
	"school_id" text NOT NULL,
	"academic_year" text DEFAULT '2026' NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "assessments_school_year_idx" ON "assessments" ("school_id","academic_year");--> statement-breakpoint
CREATE UNIQUE INDEX "assessments_school_year_name_idx" ON "assessments" ("school_id","academic_year","name");--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_school_id_schools_id_fkey" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE;