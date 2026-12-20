ALTER TABLE "products" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "product_status";--> statement-breakpoint
CREATE TYPE "product_status" AS ENUM('inStock', 'outofstock', 'ships_later');--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "status" SET DATA TYPE "product_status" USING "status"::"product_status";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "status" SET DEFAULT 'ships_later'::"product_status";