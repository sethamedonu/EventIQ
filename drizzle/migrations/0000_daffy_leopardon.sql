CREATE TYPE "public"."app_role" AS ENUM('admin', 'registration_officer', 'checkin_officer');--> statement-breakpoint
CREATE TYPE "public"."registration_type" AS ENUM('online', 'walk_in');--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"action" varchar(100) NOT NULL,
	"entity" varchar(50),
	"entity_id" uuid,
	"actor_id" uuid,
	"actor_label" varchar(120),
	"meta" json DEFAULT '{}'::json NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "event_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_name" varchar(255) DEFAULT 'Summit Event' NOT NULL,
	"event_date" timestamp,
	"venue" varchar(255),
	"logo_url" text,
	"primary_color" varchar(7) DEFAULT '#000000' NOT NULL,
	"accent_color" varchar(7) DEFAULT '#ffffff' NOT NULL,
	"registration_open" boolean DEFAULT true NOT NULL,
	"show_qr" boolean DEFAULT true NOT NULL,
	"show_registration_number" boolean DEFAULT true NOT NULL,
	"badge_layout" varchar(20) DEFAULT 'standard' NOT NULL,
	"badge_font_size" integer DEFAULT 14 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "participants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_number" varchar(20) NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"organisation" varchar(255) NOT NULL,
	"phone" varchar(30),
	"position" varchar(120),
	"registration_type" "registration_type" DEFAULT 'online' NOT NULL,
	"checked_in_at" timestamp,
	"checked_in_by" uuid,
	"badge_print_count" integer DEFAULT 0 NOT NULL,
	"badge_printed_at" timestamp,
	"deleted_at" timestamp,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "participants_registration_number_unique" UNIQUE("registration_number")
);
--> statement-breakpoint
CREATE TABLE "signup_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"token" varchar(64),
	"token_expires_at" timestamp,
	"max_uses" integer DEFAULT 1 NOT NULL,
	"use_count" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "staff_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"display_name" varchar(120) NOT NULL,
	"password_hash" text NOT NULL,
	"role" "app_role" DEFAULT 'registration_officer' NOT NULL,
	"disabled" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "staff_profiles_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_staff_profiles_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_checked_in_by_staff_profiles_id_fk" FOREIGN KEY ("checked_in_by") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "participants" ADD CONSTRAINT "participants_created_by_staff_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signup_settings" ADD CONSTRAINT "signup_settings_updated_by_staff_profiles_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."staff_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "participants_email_idx" ON "participants" USING btree ("email");--> statement-breakpoint
CREATE INDEX "participants_name_idx" ON "participants" USING btree ("full_name");--> statement-breakpoint
CREATE INDEX "participants_reg_num_idx" ON "participants" USING btree ("registration_number");