ALTER TABLE "centers" DROP CONSTRAINT "centers_type_check";--> statement-breakpoint
ALTER TABLE "centers" ADD COLUMN "person_name" text;--> statement-breakpoint
ALTER TABLE "centers" ADD COLUMN "vehicle_model" text;--> statement-breakpoint
ALTER TABLE "centers" ADD COLUMN "vehicle_type" text;--> statement-breakpoint
ALTER TABLE "centers" ADD COLUMN "action_type" text;--> statement-breakpoint
ALTER TABLE "centers" ADD CONSTRAINT "centers_type_check" CHECK ("centers"."type" in ('shelter','hospital','acopio','vehicle','personnel'));