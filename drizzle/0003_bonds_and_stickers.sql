CREATE TABLE "familiar_bonds" (
	"player_id" uuid NOT NULL,
	"familiar_id" text NOT NULL,
	"affection" integer DEFAULT 0 NOT NULL,
	"pets" integer DEFAULT 0 NOT NULL,
	"last_pet_on" date,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "familiar_bonds_player_id_familiar_id_pk" PRIMARY KEY("player_id","familiar_id")
);
--> statement-breakpoint
CREATE TABLE "player_stickers" (
	"player_id" uuid NOT NULL,
	"sticker_id" text NOT NULL,
	"earned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "player_stickers_player_id_sticker_id_pk" PRIMARY KEY("player_id","sticker_id")
);
--> statement-breakpoint
ALTER TABLE "familiar_bonds" ADD CONSTRAINT "familiar_bonds_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_stickers" ADD CONSTRAINT "player_stickers_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;