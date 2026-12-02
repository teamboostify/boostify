import {
  ChannelType,
  Client,
  ContainerBuilder,
  Events,
  Interaction,
  MessageFlags
} from "discord.js";
import { db } from "../db/index.js";
import { guildSettings } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { SystemColors } from "../libs/colors.js";
import { DiscordClient } from "../base/types/discord.js";

export default {
  name: Events.InteractionCreate,
  async execute(_client: DiscordClient, interaction: Interaction) {
    if (!interaction.isModalSubmit()) return;
    if (!interaction.guild) return;
    if (interaction.customId != 'setupboostifymodal' && interaction.customId != 'configboostifymodal') return;
    const boostchannel = interaction.fields.getSelectedChannels('boostchannel', true, [ChannelType.GuildText, ChannelType.GuildAnnouncement]);
    const logsChannel = interaction.fields.getSelectedChannels('logs', true, [ChannelType.GuildText]);

    const setup = await db.query.guildSettings.findFirst({
      where: eq(guildSettings.gid, interaction.guild.id),
    });

    const boostChannelId = boostchannel.first()
    const logChannelId = logsChannel.first()

    if (!boostChannelId || !logChannelId) {
      return interaction.reply({ content: 'Please select both channels.', ephemeral: true });
    }

    await db
      .insert(guildSettings)
      .values({
        gid: interaction.guild.id,
        greetChannelId: boostChannelId.id,
        logChannelId: logChannelId.id,
      })
      .onConflictDoUpdate({
        target: guildSettings.gid,
        set: {
          greetChannelId: boostChannelId.id,
          logChannelId: logChannelId.id,
        },
      })
      .run();

    const container = new ContainerBuilder()
    .setAccentColor(SystemColors.main)
    .addTextDisplayComponents(
      (txt) => txt.setContent([
        `## ${!setup ? "Aaannndd... we're done!" : "Configuration changed" }`,
        `- Boost notifications: ${boostChannelId}\n- Logs: ${logChannelId}`
      ].join('\n'))
    );

    await interaction.reply({
      components: [container],
      flags: [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2]
    })
  }
};