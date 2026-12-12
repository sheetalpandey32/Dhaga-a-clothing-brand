CREATE TYPE "product_status" AS ENUM('draft', 'active', 'archived');--> statement-breakpoint
CREATE TABLE "collections" (
	"id" serial PRIMARY KEY,
	"name" varchar(150) NOT NULL,
	"slug" varchar(180) NOT NULL UNIQUE,
	"description" text,
	"image_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "status" "product_status" DEFAULT 'draft'::"product_status" NOT NULL;