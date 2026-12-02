ALTER TABLE "level_progress" ADD COLUMN "charm_id" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "recovery_code" text;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_recoveryCode_unique" UNIQUE("recovery_code");