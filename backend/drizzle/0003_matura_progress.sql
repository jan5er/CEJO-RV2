CREATE TABLE "matura_results" (
	"session_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"question_id" text NOT NULL,
	"points_earned" integer NOT NULL,
	"points_possible" integer NOT NULL,
	"topics" text[] NOT NULL,
	"regions" text[] NOT NULL,
	CONSTRAINT "matura_results_session_id_position_pk" PRIMARY KEY("session_id","position")
);
--> statement-breakpoint
CREATE TABLE "matura_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL,
	"points_earned" integer NOT NULL,
	"points_possible" integer NOT NULL,
	"topic_filter" text[] DEFAULT '{}'::text[] NOT NULL,
	"region_filter" text[] DEFAULT '{}'::text[] NOT NULL
);
--> statement-breakpoint
ALTER TABLE "matura_results" ADD CONSTRAINT "matura_results_session_id_matura_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."matura_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matura_sessions" ADD CONSTRAINT "matura_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;