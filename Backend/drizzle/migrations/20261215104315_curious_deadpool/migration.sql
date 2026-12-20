CREATE TYPE "gender" AS ENUM('men', 'women', 'unisex');--> statement-breakpoint
ALTER TABLE "product_variants" ADD COLUMN "price" numeric(10,2);--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "gender" "gender" DEFAULT 'unisex'::"gender" NOT NULL;--> statement-breakpoint
ALTER TABLE "product_images" DROP COLUMN "created_at";--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "size" SET DEFAULT 'One Size';--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "size" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "color" SET DEFAULT 'Default';--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "color" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "sku" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "product_size_color_unique" ON "product_variants" ("product_id","size","color");