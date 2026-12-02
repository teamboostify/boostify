import { relations } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * A reward-role entry as stored in the `guild.levelRoles` JSON column.
 *
 * Declared as a type alias rather than an interface on purpose: it is a plain
 * JSON value, so it round-trips through `JSON.stringify`/`JSON.parse` without
 * losing its shape.
 */
export type LevelRoleConfig = {
  minBoosts: number;
  discordRoleId: string;
  name?: string;
};

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
  integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

const updatedAt = () =>
  integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdate(() => new Date());

export const guilds = sqliteTable(
  "guilds",
  {
    id: id(),
    discordId: text("discord_id").notNull(),
    name: text("name").notNull(),
    iconUrl: text("icon_url"),
    gradientMinBoosts: integer("gradient_min_boosts").notNull().default(2),
    holographicMinBoosts: integer("holographic_min_boosts")
      .notNull()
      .default(3),
    roleIconMinBoosts: integer("role_icon_min_boosts").notNull().default(3),
    levelRoles: text("level_roles", { mode: "json" }).$type<
      LevelRoleConfig[] | null
    >(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex("guilds_discord_id_key").on(table.discordId)],
);

export const boosters = sqliteTable(
  "boosters",
  {
    id: id(),
    userId: text("user_id").notNull(),
    guildId: text("guild_id")
      .notNull()
      .references(() => guilds.id, { onDelete: "cascade", onUpdate: "cascade" }),
    boostedAt: integer("boosted_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
    boostCounts: integer("boost_counts").notNull().default(1),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("boosters_guild_id_idx").on(table.guildId),
    index("boosters_user_id_idx").on(table.userId),
    uniqueIndex("boosters_user_id_guild_id_key").on(
      table.userId,
      table.guildId,
    ),
  ],
);

export const customRoles = sqliteTable(
  "custom_roles",
  {
    id: id(),
    boosterId: text("booster_id")
      .notNull()
      .references(() => boosters.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    discordRoleId: text("discord_role_id").notNull(),
    name: text("name").notNull().default(""),
    color: text("color"),
    gradientColor: text("gradient_color"),
    holographic: integer("holographic", { mode: "boolean" })
      .notNull()
      .default(false),
    icon: text("icon"),
    deleteScheduledAt: integer("delete_scheduled_at", {
      mode: "timestamp_ms",
    }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    uniqueIndex("custom_roles_booster_id_key").on(table.boosterId),
    uniqueIndex("custom_roles_discord_role_id_key").on(table.discordRoleId),
    index("custom_roles_delete_scheduled_at_idx").on(table.deleteScheduledAt),
  ],
);

export const guildSettings = sqliteTable(
  "guild_settings",
  {
    uid: text("uid")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    gid: text("gid").notNull(),
    greetChannelId: text("greet_channel_id").notNull(),
    logChannelId: text("log_channel_id").notNull(),
    createdAt: createdAt(),
    lastCheckup: integer("last_checkup", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [uniqueIndex("guild_settings_gid_key").on(table.gid)],
);

export const guildsRelations = relations(guilds, ({ many }) => ({
  boosters: many(boosters),
}));

export const boostersRelations = relations(boosters, ({ one }) => ({
  guild: one(guilds, {
    fields: [boosters.guildId],
    references: [guilds.id],
  }),
  customRole: one(customRoles, {
    fields: [boosters.id],
    references: [customRoles.boosterId],
  }),
}));

export const customRolesRelations = relations(customRoles, ({ one }) => ({
  booster: one(boosters, {
    fields: [customRoles.boosterId],
    references: [boosters.id],
  }),
}));

export type Guild = typeof guilds.$inferSelect;
export type Booster = typeof boosters.$inferSelect;
export type CustomRole = typeof customRoles.$inferSelect;
export type GuildSetting = typeof guildSettings.$inferSelect;
