CREATE TABLE "collections" (
	"id" serial PRIMARY KEY,
	"name" varchar(150) NOT NULL,
	"slug" varchar(180) NOT NULL UNIQUE,
	"description" text,
	"image_url" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now()
);
