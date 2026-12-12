CREATE TYPE "user_role" AS ENUM('user', 'admin');--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "role" TO "user_role";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "user_role" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "user_role" SET DATA TYPE "user_role" USING "user_role"::text::"user_role";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "user_role" SET DEFAULT 'user'::"user_role";--> statement-breakpoint
DROP TYPE "role";