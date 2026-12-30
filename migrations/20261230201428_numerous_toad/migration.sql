DROP INDEX "app_users_class_stream_idx";--> statement-breakpoint
ALTER TABLE "app_users" DROP COLUMN "assigned_class";--> statement-breakpoint
ALTER TABLE "app_users" DROP COLUMN "assigned_stream";