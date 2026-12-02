CREATE TABLE `boosters` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`guild_id` text NOT NULL,
	`boosted_at` integer NOT NULL,
	`boost_counts` integer DEFAULT 1 NOT NULL,
	`expires_at` integer,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`guild_id`) REFERENCES `guilds`(`id`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `boosters_guild_id_idx` ON `boosters` (`guild_id`);--> statement-breakpoint
CREATE INDEX `boosters_user_id_idx` ON `boosters` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `boosters_user_id_guild_id_key` ON `boosters` (`user_id`,`guild_id`);--> statement-breakpoint
CREATE TABLE `custom_roles` (
	`id` text PRIMARY KEY NOT NULL,
	`booster_id` text NOT NULL,
	`discord_role_id` text NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`color` text,
	`gradient_color` text,
	`holographic` integer DEFAULT false NOT NULL,
	`icon` text,
	`delete_scheduled_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`booster_id`) REFERENCES `boosters`(`id`) ON UPDATE cascade ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `custom_roles_booster_id_key` ON `custom_roles` (`booster_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `custom_roles_discord_role_id_key` ON `custom_roles` (`discord_role_id`);--> statement-breakpoint
CREATE INDEX `custom_roles_delete_scheduled_at_idx` ON `custom_roles` (`delete_scheduled_at`);--> statement-breakpoint
CREATE TABLE `guild_settings` (
	`uid` text PRIMARY KEY NOT NULL,
	`gid` text NOT NULL,
	`greet_channel_id` text NOT NULL,
	`log_channel_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`last_checkup` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `guild_settings_gid_key` ON `guild_settings` (`gid`);--> statement-breakpoint
CREATE TABLE `guilds` (
	`id` text PRIMARY KEY NOT NULL,
	`discord_id` text NOT NULL,
	`name` text NOT NULL,
	`icon_url` text,
	`gradient_min_boosts` integer DEFAULT 2 NOT NULL,
	`holographic_min_boosts` integer DEFAULT 3 NOT NULL,
	`role_icon_min_boosts` integer DEFAULT 3 NOT NULL,
	`level_roles` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `guilds_discord_id_key` ON `guilds` (`discord_id`);