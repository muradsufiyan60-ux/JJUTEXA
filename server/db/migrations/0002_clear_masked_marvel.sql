CREATE TABLE "membership_id_counters" (
	"year" integer PRIMARY KEY NOT NULL,
	"last_value" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "membership_applications" ADD COLUMN "membership_id" text;--> statement-breakpoint
ALTER TABLE "student_cards" ADD COLUMN "membership_id" text;--> statement-breakpoint
ALTER TABLE "membership_applications" ADD CONSTRAINT "membership_applications_membership_id_unique" UNIQUE("membership_id");--> statement-breakpoint
ALTER TABLE "student_cards" ADD CONSTRAINT "student_cards_membership_id_unique" UNIQUE("membership_id");