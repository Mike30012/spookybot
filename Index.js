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
  SlashCommandBuilder,
  MessageFlags
} = require('discord.js');

const TOKEN = process.env.BOT_TOKEN;
const VERIFY_ROLE_ID = process.env.VERIFY_ROLE_ID || '';
const ADMIN_ROLE_ID = process.env.ADMIN_ROLE_ID || '';
const MODERATOR_ROLE_ID = process.env.MODERATOR_ROLE_ID || '';
const SUPPORT_ROLE_ID = process.env.SUPPORT_ROLE_ID || '';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const commands = [
  new SlashCommandBuilder().setName('ping').setDescription('Zeigt die Latenz des Bots'),
  new SlashCommandBuilder().setName('setup').setDescription('Erstellt die Server-Struktur').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName('deleteall').setDescription('Löscht alle Kanäle').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName('ticketpanel').setDescription('Sendet die Ticket-Panels').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  new SlashCommandBuilder().setName('verifypanel').setDescription('Sendet das Verify-Panel').setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
].map((c) => c.toJSON());

client.once('clientReady', async () => {
  console.log(`✅ SpookyBot eingeloggt als ${client.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});

function createRulesEmbed() {
  return new EmbedBuilder()
    .setTitle('📜 Server-Regelwerk')
    .setDescription(
      'Willkommen auf unserem Discord-Server! Bitte halte dich an die folgenden Regeln, damit sich hier jeder wohlfühlt:\n\n' +
      '**§1 Respekt & Umgangston**\nBehandle alle Mitglieder und Teammitglieder freundlich und respektvoll. Beleidigungen, Mobbing, Rassismus oder Hassrede werden nicht toleriert.\n\n' +
      '**§2 Kein Spam & Eigenwerbung**\nUnterlasse das Spammen von Nachrichten, Emojis oder Pings. Werbung für fremde Server, Kanäle oder Produkte ist ohne Erlaubnis verboten.\n\n' +
      '**§3 Passende Kanäle nutzen**\nAchte darauf, deine Nachrichten und Anliegen in den dafür vorgesehenen Text- und Sprachkanälen zu posten.\n\n' +
      '**§4 Keine NSFW- oder illegalen Inhalte**\nDas Teilen von jugendgefährdenden, gewaltverherrlichenden oder illegalen Inhalten führt zum sofortigen Ausschluss.\n\n' +
      '**§5 Support & Tickets**\nNutze das Ticket-System nur für ernsthafte Anliegen. Missbrauch von Tickets oder Support-Kanälen wird sanktioniert.\n\n' +
      '**§6 Anweisungen des Teams**\nDen Anweisungen von Admins, Moderatoren und Supportern ist stets Folge zu leisten.'
    )
    .setColor(0xef4444)
    .setFooter({ text: 'Mit dem Betreten des Servers akzeptierst du automatisch dieses Regelwerk.' });
}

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
        new ButtonBuilder()
          .setCustomId('verify_btn')
          .setLabel('Jetzt verifizieren')
          .setStyle(ButtonStyle.Success)
      )
    ]
  };
}

async function sendTicketPanels(channel) {
  const e1 = new EmbedBuilder()
    .setTitle('Bewerbung')
    .setDescription(
      'Hier hast du die Möglichkeit, dich für verschiedene Rollen zu bewerben.\n\n' +
      '**Allgemeine Voraussetzungen:**\n' +
      '• Freundlicher und respektvoller Umgang\n' +
      '• Funktionierendes Mikrofon & Discord-Aktivität\n' +
      '• Geistige Reife & Teamfähigkeit\n\n' +
      'Klicke unten auf deinen gewünschten Bereich, um die Bewerbungs-Vorlage im Ticket zu erhalten!'
    )
    .setColor(0xeab308);

  const r1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_supporter').setLabel('Supporter').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_builder').setLabel('Builder').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_content').setLabel('Content').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_creator').setLabel('Creator').setStyle(ButtonStyle.Primary)
  );
  await channel.send({ embeds: [e1], components: [r1] });

  const e2 = new EmbedBuilder()
    .setTitle('Allgemeiner Support')
    .setDescription('Erstelle ein Ticket für dein Anliegen, um gezielten Support in verschiedenen Bereichen zu erhalten – z. B. Regelverstöße, Bug-Reports oder Entbannungsanträge.')
    .setColor(0x3b82f6);

  const r2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_support').setLabel('Support').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_bug-report').setLabel('Bug-Report').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_entbannung').setLabel('Entbannung').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket_plot-highlight').setLabel('Plot Highlight').setStyle(ButtonStyle.Primary)
  );

  const r3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_clan-verifizierung').setLabel('Clan Verifizierung').setStyle(ButtonStyle.Primary)
  );
  await channel.send({ embeds: [e2], components: [r2, r3] });
}

function getTicketDescription(slug, member) {
  const templates = {
    supporter:
      `Hallo ${member},\nschön, dass du dich als **Supporter** bewerben möchtest! Bitte kopiere die folgende Vorlage und fülle sie aus:\n\n` +
      `**📋 Bewerbungs-Vorlage (Supporter):**\n` +
      `• **Vorname & Ingame-Name:**\n` +
      `• **Alter:**\n` +
      `• **Onlinezeiten (pro Woche):**\n` +
      `• **Hast du bereits Erfahrung im Support?**\n` +
      `• **Deine Stärken & Schwächen:**\n` +
      `• **Warum möchtest du Supporter bei uns werden?**`,

    builder:
      `Hallo ${member},\nschön, dass du dich als **Builder** bewerben möchtest! Bitte fülle folgende Punkte aus:\n\n` +
      `**📋 Bewerbungs-Vorlage (Builder):**\n` +
      `• **Vorname & Ingame-Name:**\n` +
      `• **Alter:**\n` +
      `• **Welche Baustile beherrschst du am besten?** (z. B. Mittelalter, Modern, Terraforming)\n` +
      `• **Kennst du dich mit WorldEdit / Axiom aus?**\n` +
      `• **Bilder / Screenshots deiner bisherigen Bauwerke:**`,

    content:
      `Hallo ${member},\nschön, dass du dich als **Content** bewerben möchtest! Bitte fülle folgende Punkte aus:\n\n` +
      `**📋 Bewerbungs-Vorlage (Content):**\n` +
      `• **Vorname & Ingame-Name:**\n` +
      `• **Alter:**\n` +
      `• **In welchem Bereich möchtest du mitwirken?** (z. B. Konzepte, Events, Social Media, Gamedesign)\n` +
      `• **Hast du bereits Referenzprojekte oder Ideen für den Server?**\n` +
      `• **Warum passt du gut ins Content-Team?**`,

    creator:
      `Hallo ${member},\nschön, dass du dich als **Creator** bewerben möchtest! Bitte fülle folgende Punkte aus:\n\n` +
      `**📋 Bewerbungs-Vorlage (Creator):**\n` +
      `• **Vorname & Ingame-Name:**\n` +
      `• **Alter:**\n` +
      `• **Plattform(en) & Kanal-Links:** (YouTube, TikTok, Twitch)\n` +
      `• **Aktuelle Abonnenten / Follower & durchschnittliche Aufrufe:**\n` +
      `• **Welche Inhalte planst du auf unserem Server?**`
  };

  return (
    templates[slug] ||
    `Hallo ${member},\nbitte beschreibe dein Anliegen so genau wie möglich. Ein Teammitglied kümmert sich bald darum!`
  );
}

client.on('interactionCreate', async (i) => {
  try {
    if (i.isChatInputCommand()) {
      const { commandName, guild, channel } = i;

      if (commandName === 'ping') return i.reply(`Pong! ${client.ws.ping} ms`);
      if (commandName === 'verifypanel') {
        await channel.send(createVerifyEmbed());
        return i.reply({ content: '✅ Gesendet.', flags: MessageFlags.Ephemeral });
      }
      if (commandName === 'ticketpanel') {
        await sendTicketPanels(channel);
        return i.reply({ content: '✅ Gesendet.', flags: MessageFlags.Ephemeral });
      }

      if (commandName === 'deleteall' && guild) {
        await i.reply({ content: '🗑️ Lösche alle Kanäle...', flags: MessageFlags.Ephemeral });
        for (const [, ch] of await guild.channels.fetch()) {
          if (ch) {
            await ch.delete().catch(() => {});
            await sleep(250);
          }
        }
        const c = await guild.channels.create({ name: 'allgemein', type: ChannelType.GuildText });
        return c.send('✅ Alles gelöscht! Führe jetzt **`/setup`** aus.');
      }

      if (commandName === 'setup' && guild) {
        await i.deferReply({ flags: MessageFlags.Ephemeral });
        const ro = [
          {
            id: guild.roles.everyone.id,
            allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory],
            deny: [PermissionFlagsBits.SendMessages]
          }
        ];

        const rulesCh = await guild.channels.create({ name: '📜・regeln', type: ChannelType.GuildText, permissionOverwrites: ro });
        await rulesCh.send({ embeds: [createRulesEmbed()] });

        const vCh = await guild.channels.create({ name: '✅・verifizieren', type: ChannelType.GuildText, permissionOverwrites: ro });
        await vCh.send(createVerifyEmbed());

        const c1 = await guild.channels.create({ name: 'Community Talk', type: ChannelType.GuildCategory });
        await guild.channels.create({ name: 'Community Talk', type: ChannelType.GuildVoice, parent: c1.id });
        await guild.channels.create({ name: 'WÜNSCHE WARTERAUM', type: ChannelType.GuildVoice, parent: c1.id });

