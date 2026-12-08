ALTER TABLE "matura_results" ADD COLUMN "seconds" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "matura_sessions" ADD COLUMN "duration_seconds" integer DEFAULT 0 NOT NULL;