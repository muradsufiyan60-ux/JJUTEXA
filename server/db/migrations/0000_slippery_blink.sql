CREATE TABLE "admin_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"identifier" text NOT NULL,
	"display_name" text NOT NULL,
	"role" text NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "admin_sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"student_id_key" text PRIMARY KEY NOT NULL,
	"fails" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membership_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"reference_number" text NOT NULL,
	"full_name" text NOT NULL,
	"student_id" text NOT NULL,
	"student_id_key" text NOT NULL,
	"gender" text DEFAULT '' NOT NULL,
	"university_email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"college" text DEFAULT '' NOT NULL,
	"department" text DEFAULT '' NOT NULL,
	"academic_year" text NOT NULL,
	"technical_skills" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"technology_interests" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"previous_experience" text DEFAULT '' NOT NULL,
	"motivation" text DEFAULT '' NOT NULL,
	"contribution" text DEFAULT '' NOT NULL,
	"agreed_to_rules" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'Pending' NOT NULL,
	"membership_tier" text DEFAULT 'General Member' NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone,
	"is_demo_record" boolean DEFAULT false NOT NULL,
	CONSTRAINT "membership_applications_reference_number_unique" UNIQUE("reference_number"),
	CONSTRAINT "membership_applications_student_id_key_unique" UNIQUE("student_id_key")
);
--> statement-breakpoint
CREATE TABLE "student_cards" (
	"id" text PRIMARY KEY NOT NULL,
	"card_number" text NOT NULL,
	"student_id" text NOT NULL,
	"student_id_key" text NOT NULL,
	"full_name" text NOT NULL,
	"gender" text NOT NULL,
	"department" text NOT NULL,
	"course" text NOT NULL,
	"phone" text NOT NULL,
	"photo_url" text NOT NULL,
	"qr_payload" text NOT NULL,
	"qr_image" text NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_cards_card_number_unique" UNIQUE("card_number"),
	CONSTRAINT "student_cards_student_id_key_unique" UNIQUE("student_id_key")
);
--> statement-breakpoint
CREATE TABLE "student_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"student_id_key" text NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "student_sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE INDEX "membership_applications_status_idx" ON "membership_applications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "student_sessions_student_idx" ON "student_sessions" USING btree ("student_id_key");