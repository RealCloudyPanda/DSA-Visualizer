CREATE TABLE "attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"owner" text NOT NULL,
	"question_id" text NOT NULL,
	"plan_id" text,
	"started_at" bigint NOT NULL,
	"submitted_at" bigint NOT NULL,
	"score" integer,
	"mode" text NOT NULL,
	"client_mutation_id" text NOT NULL,
	CONSTRAINT "attempts_owner_mutation" UNIQUE("owner","client_mutation_id")
);
--> statement-breakpoint
CREATE TABLE "entries" (
	"plan_id" text NOT NULL,
	"section_id" text NOT NULL,
	"question_id" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "entries_plan_id_question_id_pk" PRIMARY KEY("plan_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "mocks" (
	"id" text PRIMARY KEY NOT NULL,
	"owner" text NOT NULL,
	"question_ids" jsonb NOT NULL,
	"deadline" bigint NOT NULL,
	"state" text NOT NULL,
	"frozen_at" bigint
);
--> statement-breakpoint
CREATE TABLE "operations" (
	"owner" text NOT NULL,
	"mutation_id" text NOT NULL,
	"revision" integer NOT NULL,
	"result" text DEFAULT '' NOT NULL,
	CONSTRAINT "operations_owner_mutation_id_pk" PRIMARY KEY("owner","mutation_id")
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id" text PRIMARY KEY NOT NULL,
	"owner" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"template" text,
	"revision" integer DEFAULT 0 NOT NULL,
	"archived_at" bigint,
	"created_at" bigint NOT NULL,
	"updated_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "progress" (
	"owner" text NOT NULL,
	"question_id" text NOT NULL,
	"status" text NOT NULL,
	"starred" boolean DEFAULT false NOT NULL,
	"next_review" bigint,
	"updated_at" bigint NOT NULL,
	CONSTRAINT "progress_owner_question_id_pk" PRIMARY KEY("owner","question_id")
);
--> statement-breakpoint
CREATE TABLE "sections" (
	"id" text PRIMARY KEY NOT NULL,
	"plan_id" text NOT NULL,
	"title" text NOT NULL,
	"position" integer NOT NULL,
	"optional" boolean DEFAULT false NOT NULL,
	CONSTRAINT "sections_id_plan" UNIQUE("id","plan_id")
);
--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_section_id_plan_id_sections_id_plan_id_fk" FOREIGN KEY ("section_id","plan_id") REFERENCES "public"."sections"("id","plan_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sections" ADD CONSTRAINT "sections_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;