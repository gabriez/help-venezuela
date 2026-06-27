CREATE TABLE "centers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"phone" text,
	"address" text,
	"description" text,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"resources" jsonb,
	"injured_count" integer,
	"available_beds" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "centers_type_check" CHECK ("centers"."type" in ('shelter','hospital','acopio'))
);
--> statement-breakpoint
CREATE TABLE "help_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"name" text NOT NULL,
	"phone" text,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"description" text NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now() NOT NULL,
	"expired" boolean DEFAULT false NOT NULL,
	CONSTRAINT "help_requests_type_check" CHECK ("help_requests"."type" in ('rescue','food','water','meds'))
);
--> statement-breakpoint
CREATE INDEX "centers_type_idx" ON "centers" USING btree ("type");--> statement-breakpoint
CREATE INDEX "help_requests_type_idx" ON "help_requests" USING btree ("type");--> statement-breakpoint
CREATE INDEX "help_requests_expired_idx" ON "help_requests" USING btree ("expired");