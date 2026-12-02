CREATE TABLE "level_progress" (
	"player_id" uuid NOT NULL,
	"level_id" text NOT NULL,
	"completed" boolean DEFAULT false NOT NULL,
	"best_stars" smallint DEFAULT 0 NOT NULL,
	"best_time_ms" integer,
	"fewest_mistakes" smallint,
	"times_completed" integer DEFAULT 0 NOT NULL,
	"saved_game" jsonb,
	"first_completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "level_progress_player_id_level_id_pk" PRIMARY KEY("player_id","level_id"),
	CONSTRAINT "level_progress_stars_range" CHECK ("level_progress"."best_stars" between 0 and 3)
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "level_progress" ADD CONSTRAINT "level_progress_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "level_progress_level_idx" ON "level_progress" USING btree ("level_id");