const { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes, EmbedBuilder } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CLIENT_ID = '1493570079537889320';
const GUILD_ID = '1456729030459134115';
const LOG_CHANNEL_ID = '1457384858065047663';

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const commands = [
  new SlashCommandBuilder()
    .setName('구매완료')
    .setDescription('구매 로그 작성')
    .addStringOption(option =>
      option.setName('구매자').setDescription('구매자').setRequired(true))
    .addStringOption(option =>
      option.setName('아이템').setDescription('아이템').setRequired(true))
    .addStringOption(option =>
      option.setName('가격').setDescription('가격').setRequired(true))
    .addStringOption(option =>
      option.setName('판매자').setDescription('판매자').setRequired(true))
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  console.log('명령어 등록 중...');
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: commands },
  );
  console.log('명령어 등록 완료!');
})();

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === '구매완료') {
    const buyer = interaction.options.getString('구매자');
    const item = interaction.options.getString('아이템');
    const price = interaction.options.getString('가격');
    const seller = interaction.options.getString('판매자');

    const embed = new EmbedBuilder()
      .setTitle('🧾 구매 로그')
      .setColor(0x57F287)
      .setDescription(
        `👤 구매자: ${buyer}\n🏪 판매자: ${seller}\n\n📦 아이템: ${item}\n💰 가격: ${price}`
      );

    const logChannel = client.channels.cache.get(LOG_CHANNEL_ID);

    if (!logChannel) {
      console.log('❌ 채널 못 찾음:', LOG_CHANNEL_ID);
      return interaction.reply({ content: '❌ 로그 채널 못 찾음', ephemeral: true });
    }

    console.log('✅ 채널 찾음:', logChannel.name);

    await logChannel.send({ embeds: [embed] });

    await interaction.reply({
      content: '✅ 구매 로그 완료!',
      ephemeral: true
    });
  }
});

client.login(TOKEN);