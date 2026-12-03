const {
  Client,
  GatewayIntentBits,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  REST,
  Routes,
  SlashCommandBuilder
} = require('discord.js');

const TOKEN = process.env.BOT_TOKEN;
const VERIFY_ROLE_ID = process.env.VERIFY_ROLE_ID || '';
const SUPPORT_ROLE_ID = process.env.SUPPORT_ROLE_ID || '';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Zeigt die Latenz des Bots'),
  new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Erstellt die komplette Server-Struktur nach Vorlage')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('ticketpanel')
    .setDescription('Sendet das Ticket-Panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder()
    .setName('verifypanel')
    .setDescription('Sendet das Verifizierungs-Panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map(c => c.toJSON());

client.once('ready', async () => {
  console.log(`✅ SpookyBot eingeloggt als ${client.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});

function createVerifyEmbed() {
  return {
    embeds: [
      new EmbedBuilder()
        .setTitle('✅ Verifizierung')
        .setDescription('Klicke auf den Button unten, um dich zu verifizieren und Zugriff auf alle Kanäle zu erhalten.')
        .setColor(0x22c55e)
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('verify_btn').setLabel('Jetzt verifizieren').setStyle(ButtonStyle.Success)
      )
    ]
  };
}

function createTicketEmbed() {
  return {
    embeds: [
      new EmbedBuilder()
        .setTitle('📩 Ticketsupport')
        .setDescription('Wähle unten eine Kategorie aus, um ein privates Support-Ticket zu erstellen.\n\n**Supportzeiten:** 16 – 21 Uhr')
        .setColor(0x8b5cf6)
    ],
    components: [
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_allgemein').setLabel('Allgemeiner Support').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('ticket_bug-bedrock').setLabel('Bug Bedrock').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('ticket_bug-java').setLabel('Bug Java').setStyle(ButtonStyle.Secondary)
      )
    ]
  };
}

client.on('interactionCreate', async (interaction) => {
  if (interaction.isChatInputCommand()) {
    const { commandName, guild, channel } = interaction;

    if (commandName === 'ping') {
      return interaction.reply(`Pong! ${client.ws.ping} ms`);
    }

    if (commandName === 'verifypanel') {
      await channel.send(createVerifyEmbed());
      return interaction.reply({ content: '✅ Verify-Panel gesendet.', ephemeral: true });
    }

    if (commandName === 'ticketpanel') {
      await channel.send(createTicketEmbed());
      return interaction.reply({ content: '✅ Ticket-Panel gesendet.', ephemeral: true });
    }

    if (commandName === 'setup' && guild) {
      await interaction.deferReply({ ephemeral: true });
      const everyone = guild.roles.everyone;
      const readOnly = [{ id: everyone.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory], deny: [PermissionFlagsBits.SendMessages] }];

      // 1. Oberer Bereich
      await guild.channels.create({ name: '📜・regeln', type: ChannelType.GuildText, permissionOverwrites: readOnly });
      const verifyCh = await guild.channels.create({ name: '✅・verifizieren', type: ChannelType.GuildText, permissionOverwrites: readOnly });
      await verifyCh.send(createVerifyEmbed());

      // 2. Community Talk
      const catComm = await guild.channels.create({ name: 'Community Talk', type: ChannelType.GuildCategory });
      await guild.channels.create({ name: 'Community Talk', type: ChannelType.GuildStageVoice, parent: catComm.id });
      await guild.channels.create({ name: 'WÜNSCHE WARTERAUM', type: ChannelType.GuildVoice, parent: catComm.id });

      // 3. Informationen
      const catInfo = await guild.channels.create({ name: '🔔 Informationen', type: ChannelType.GuildCategory });
      for (const name of ['📣・wichtig', '💸・aktionen', '🎉・events', '✨・highlights', '📰・updates']) {
        await guild.channels.create({ name, type: ChannelType.GuildText, parent: catInfo.id, permissionOverwrites: readOnly });
      }
      await guild.channels.create({ name: '💎・nitro-booster', type: ChannelType.GuildText, parent: catInfo.id });

      // 4. Support (16 - 21 Uhr)
      const catSupp = await guild.channels.create({ name: '💡 Support (16 - 21 Uhr)', type: ChannelType.GuildCategory });
      await guild.channels.create({ name: '❓・faq', type: ChannelType.GuildText, parent: catSupp.id, permissionOverwrites: readOnly });
      await guild.channels.create({ name: '✋・kleine-fragen', type: ChannelType.GuildText, parent: catSupp.id });
      const ticketCh = await guild.channels.create({ name: '📩・ticketsupport', type: ChannelType.GuildText, parent: catSupp.id, permissionOverwrites: readOnly });
      await ticketCh.send(createTicketEmbed());
      await guild.channels.create({ name: '🎤・Sprachsupport', type: ChannelType.GuildVoice, parent: catSupp.id });

      // 5. Allgemein
      const catAllg = await guild.channels.create({ name: '💬 Allgemein', type: ChannelType.GuildCategory });
      for (const name of ['💬・allgemein', '🎲・discord-games', '🤖・befehle']) {
        await guild.channels.create({ name, type: ChannelType.GuildText, parent: catAllg.id });
      }
      for (const name of ['Talk 1', 'Talk 2', 'Talk 3']) {
        await guild.channels.create({ name, type: ChannelType.GuildVoice, parent: catAllg.id });
      }

      // 6. Minecraft
      const catMc = await guild.channels.create({ name: '🎮 Minecraft', type: ChannelType.GuildCategory });
      for (const name of ['chat', 'cb1', 'cb2', 'cb3', 'cb4', 'cb5', 'cb6', 'clan-werbung']) {
        await guild.channels.create({ name, type: ChannelType.GuildText, parent: catMc.id });
      }
      for (const name of ['Talk 1', 'Talk 2', 'Talk 3']) {
        await guild.channels.create({ name, type: ChannelType.GuildVoice, parent: catMc.id });
      }

      // 7. Sprachkanäle
      const catVoice = await guild.channels.create({ name: '🔊 Sprachkanäle', type: ChannelType.GuildCategory });
      await guild.channels.create({ name: '🔧・einstellungen', type: ChannelType.GuildText, parent: catVoice.id });

      return interaction.editReply('✅ Server-Struktur wurde erfolgreich nach Vorlage erstellt!');
    }
  }

  if (interaction.isButton()) {
    const { customId, member, guild, channel } = interaction;

    if (customId === 'verify_btn') {
      if (VERIFY_ROLE_ID && guild) {
        const role = guild.roles.cache.get(VERIFY_ROLE_ID);
        if (role) await member.roles.add(role).catch(() => {});
      }
      return interaction.reply({ content: '✅ Du wurdest erfolgreich verifiziert!', ephemeral: true });
    }

    if (customId === 'ticket_close') {
      await interaction.reply('🔒 Ticket wird in 5 Sekunden geschlossen...');
      setTimeout(() => channel.delete().catch(() => {}), 5000);
      return;
    }

    if (customId.startsWith('ticket_')) {
      await interaction.deferReply({ ephemeral: true });
      const slug = customId.replace('ticket_', '');
      const num = Math.floor(100000 + Math.random() * 900000);
      const thread = await channel.threads.create({
        name: `ticket-#${num}-${slug}`,
        type: ChannelType.PrivateThread,
        invitable: false
      });
      await thread.members.add(member.id);
      if (SUPPORT_ROLE_ID) await thread.send(`<@&${SUPPORT_ROLE_ID}>`).catch(() => {});

      const embed = new EmbedBuilder()
        .setTitle(`Ticket #${num} (${slug})`)
        .setDescription(`Hallo ${member},\nbitte beschreibe dein Anliegen so genau wie möglich. Ein Teammitglied kümmert sich bald darum!`)
        .setColor(0x22c55e);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 Ticket schließen').setStyle(ButtonStyle.Danger)
      );

      await thread.send({ embeds: [embed], components: [row] });
      return interaction.editReply(`✅ Dein privates Ticket wurde erstellt: ${thread}`);
    }
  }
});

client.login(TOKEN);
