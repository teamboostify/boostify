import { ChatInputCommandInteraction } from "discord.js";
import { and, eq, sum } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  boosters,
  customRoles,
  guilds,
  type Booster,
  type CustomRole,
} from "../db/schema.js";

export type BoosterWithRole = Booster & {
  customRole: CustomRole | null;
};

export interface BoosterResult {
  success: boolean;
  data: BoosterWithRole | null;
}

async function findGuildByDiscordId(discordId: string) {
  return db.query.guilds.findFirst({
    where: eq(guilds.discordId, discordId),
  });
}

async function findBoosterWithRole(userId: string, guildId: string) {
  return db.query.boosters.findFirst({
    where: and(eq(boosters.userId, userId), eq(boosters.guildId, guildId)),
    with: { customRole: true },
  });
}

export async function ensureGuild(
  discordId: string,
  name: string,
  iconUrl?: string | null,
) {
  return db
    .insert(guilds)
    .values({ discordId, name, iconUrl: iconUrl ?? null })
    .onConflictDoUpdate({
      target: guilds.discordId,
      set: { name, iconUrl: iconUrl ?? null },
    })
    .returning()
    .get();
}

export async function getBooster(
  userId: string,
  interaction: ChatInputCommandInteraction,
): Promise<BoosterResult | null> {
  const resolvedGuild = await interaction.guild?.fetch();
  if (!resolvedGuild) return null;

  const guild = await ensureGuild(
    resolvedGuild.id,
    resolvedGuild.name,
    resolvedGuild.iconURL(),
  );

  const data = await findBoosterWithRole(userId, guild.id);

  return { success: true, data: data ?? null };
}

export async function ensureBoosterWhileBoosting(
  userId: string,
  guildDiscordId: string,
  guildName: string,
  guildIconUrl?: string | null,
): Promise<BoosterWithRole> {
  const guild = await ensureGuild(guildDiscordId, guildName, guildIconUrl);
  const existing = await findBoosterWithRole(userId, guild.id);

  if (existing) {
    if (!existing.active) {
      await db
        .update(boosters)
        .set({ active: true })
        .where(eq(boosters.id, existing.id))
        .run();
      return { ...existing, active: true };
    }
    return existing;
  }

  const created = await db
    .insert(boosters)
    .values({
      userId,
      guildId: guild.id,
      active: true,
      boostCounts: 0,
    })
    .returning()
    .get();

  return { ...created, customRole: null };
}

export async function scheduleCustomRoleDeletionAfterGrace(
  userId: string,
  guildDiscordId: string,
): Promise<void> {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return;

  const booster = await findBoosterWithRole(userId, guild.id);
  if (!booster?.customRole) return;

  const graceMs = 3 * 24 * 60 * 60 * 1000;
  await db
    .update(customRoles)
    .set({ deleteScheduledAt: new Date(Date.now() + graceMs) })
    .where(eq(customRoles.id, booster.customRole.id))
    .run();
}

export async function clearPendingCustomRoleDeletion(
  boosterId: string,
): Promise<void> {
  const role = await db.query.customRoles.findFirst({
    where: eq(customRoles.boosterId, boosterId),
  });
  if (!role?.deleteScheduledAt) return;

  await db
    .update(customRoles)
    .set({ deleteScheduledAt: null })
    .where(eq(customRoles.id, role.id))
    .run();
}

export async function patchCustomRoleStoredName(
  userId: string,
  guildDiscordId: string,
  name: string,
): Promise<void> {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return;

  const booster = await findBoosterWithRole(userId, guild.id);
  if (!booster?.customRole) return;

  await db
    .update(customRoles)
    .set({ name })
    .where(eq(customRoles.id, booster.customRole.id))
    .run();
}

export async function getAllBoosters(guildDiscordId: string) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return [];

  return db.query.boosters.findMany({
    where: eq(boosters.guildId, guild.id),
    with: { customRole: true },
  });
}

export async function getActiveBoosters(guildDiscordId: string) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return [];

  return db.query.boosters.findMany({
    where: and(eq(boosters.guildId, guild.id), eq(boosters.active, true)),
    with: { customRole: true },
  });
}

export async function getTotalBoosts(guildDiscordId: string): Promise<number> {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return 0;

  const result = db
    .select({ total: sum(boosters.boostCounts) })
    .from(boosters)
    .where(eq(boosters.guildId, guild.id))
    .get();

  return result?.total ? Number(result.total) : 0;
}

export async function registerBoost(
  userId: string,
  guildDiscordId: string,
  guildName: string,
  guildIconUrl?: string | null,
) {
  const guild = await ensureGuild(guildDiscordId, guildName, guildIconUrl);

  const existing = await findBoosterWithRole(userId, guild.id);

  if (existing) {
    const updated = await db
      .update(boosters)
      .set({
        active: true,
        boostCounts: (existing.boostCounts ?? 0) + 1,
        boostedAt: new Date(),
      })
      .where(eq(boosters.id, existing.id))
      .returning()
      .get();

    return { ...updated, customRole: existing.customRole };
  }

  const created = await db
    .insert(boosters)
    .values({
      userId,
      guildId: guild.id,
      active: true,
      boostCounts: 1,
    })
    .returning()
    .get();

  return { ...created, customRole: null };
}

export async function removeBoost(userId: string, guildDiscordId: string) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return null;

  const existing = await findBoosterWithRole(userId, guild.id);
  if (!existing) return null;

  const updated = await db
    .update(boosters)
    .set({ active: false })
    .where(eq(boosters.id, existing.id))
    .returning()
    .get();

  return { ...updated, customRole: existing.customRole };
}

export async function addBoostCount(
  userId: string,
  guildDiscordId: string,
  amount: number,
) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return null;

  const existing = await findBoosterWithRole(userId, guild.id);
  if (!existing) return null;

  return db
    .update(boosters)
    .set({ boostCounts: (existing.boostCounts ?? 0) + amount })
    .where(eq(boosters.id, existing.id))
    .returning()
    .get();
}

export async function removeBoostCount(
  userId: string,
  guildDiscordId: string,
  amount: number,
) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return null;

  const booster = await findBoosterWithRole(userId, guild.id);
  if (!booster) return null;

  return db
    .update(boosters)
    .set({ boostCounts: Math.max(0, (booster.boostCounts ?? 0) - amount) })
    .where(eq(boosters.id, booster.id))
    .returning()
    .get();
}

export interface CustomRoleData {
  name?: string | null;
  color?: string | null;
  gradientColor?: string | null;
  holographic?: boolean | null;
  icon?: string | null;
}

export async function setCustomRole(
  userId: string,
  guildDiscordId: string,
  discordRoleId: string | null,
  data?: CustomRoleData,
) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return null;

  const booster = await findBoosterWithRole(userId, guild.id);
  if (!booster) return null;

  if (discordRoleId === null) {
    await db
      .delete(customRoles)
      .where(eq(customRoles.boosterId, booster.id))
      .run();
    return null;
  }

  const name = data?.name?.trim() ?? "";

  const createValues: typeof customRoles.$inferInsert = {
    boosterId: booster.id,
    discordRoleId,
    name,
    ...(data?.color ? { color: data.color } : {}),
    ...(data?.gradientColor ? { gradientColor: data.gradientColor } : {}),
    ...(data?.holographic ? { holographic: true } : {}),
    ...(data?.icon ? { icon: data.icon } : {}),
  };

  const updateValues: Partial<typeof customRoles.$inferInsert> = {
    discordRoleId,
    ...(name ? { name } : {}),
    ...(data?.color !== undefined ? { color: data.color } : {}),
    ...(data?.gradientColor !== undefined
      ? { gradientColor: data.gradientColor }
      : {}),
    ...(data?.holographic !== undefined && data.holographic !== null
      ? { holographic: data.holographic }
      : {}),
    ...(data?.icon !== undefined ? { icon: data.icon } : {}),
  };

  return db
    .insert(customRoles)
    .values(createValues)
    .onConflictDoUpdate({
      target: customRoles.boosterId,
      set: updateValues,
    })
    .returning()
    .get();
}

export async function getCustomRole(
  userId: string,
  guildDiscordId: string,
) {
  const guild = await findGuildByDiscordId(guildDiscordId);
  if (!guild) return null;

  const booster = await findBoosterWithRole(userId, guild.id);

  return booster?.customRole ?? null;
}
