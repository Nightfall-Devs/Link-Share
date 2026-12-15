require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { createClient } = require("@supabase/supabase-js");

const required = ["DISCORD_BOT_TOKEN", "DISCORD_APPLICATION_ID", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];
for (const key of required) {
  if (!process.env[key]) throw new Error("Missing required environment variable: " + key);
}

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const shareCommand = new SlashCommandBuilder()
  .setName("share")
  .setDescription("Share a link to Nightfall Links")
  .addStringOption(o => o.setName("url").setDescription("The https:// or http:// link").setRequired(true))
  .addStringOption(o => o.setName("category").setDescription("A Nightfall Links category").setRequired(true))
  .addStringOption(o => o.setName("title").setDescription("A short title").setRequired(false))
  .addStringOption(o => o.setName("description").setDescription("Why is this link useful?").setRequired(false));

async function register() {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN);
  const route = process.env.DISCORD_GUILD_ID
    ? Routes.applicationGuildCommands(process.env.DISCORD_APPLICATION_ID, process.env.DISCORD_GUILD_ID)
    : Routes.applicationCommands(process.env.DISCORD_APPLICATION_ID);
  await rest.put(route, { body: [shareCommand.toJSON()] });
  console.log("Registered /share command.");
}

client.once("ready", () => console.log(`Nightfall Links bot online as ${client.user.tag}`));

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "share") return;
  await interaction.deferReply({ ephemeral: true });

  try {
    const rawUrl = interaction.options.getString("url", true).trim();
    let parsed;
    try { parsed = new URL(rawUrl); } catch { throw new Error("That URL is not valid. Include https://"); }
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only http:// and https:// links are accepted.");

    const categoryName = interaction.options.getString("category", true).trim().slice(0, 32);
    if (!categoryName) throw new Error("Please provide a category.");
    const title = (interaction.options.getString("title") || parsed.hostname.replace(/^www\./, "")).trim().slice(0, 100);
    const description = (interaction.options.getString("description") || "").trim().slice(0, 220);

    const { data: category, error: categoryError } = await db
      .from("categories").upsert({ name: categoryName }, { onConflict: "name" }).select("id").single();
    if (categoryError) throw categoryError;

    const { data: link, error } = await db.from("links").insert({
      title, url: parsed.href, description, category_id: category.id,
      author: interaction.user.username.slice(0, 32), source: "discord"
    }).select("id").single();
    if (error) throw error;

    const channelId = process.env.LINKS_CHANNEL_ID;
    if (channelId) {
      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (channel && channel.isTextBased()) {
        const embed = new EmbedBuilder()
          .setColor(0x8b5cf6).setTitle(title).setURL(parsed.href)
          .setDescription(description || "Shared from Discord.")
          .addFields({ name: "Category", value: categoryName, inline: true }, { name: "Shared by", value: interaction.user.username, inline: true })
          .setFooter({ text: "Nightfall Links" });
        await channel.send({ embeds: [embed] });
      }
    }

    await interaction.editReply("Your link was added to Nightfall Links: " + parsed.href);
  } catch (error) {
    console.error(error);
    await interaction.editReply("I couldn't add that link: " + (error.message || "Please try again."));
  }
});

if (process.argv.includes("--register")) {
  register().catch(error => { console.error(error); process.exit(1); });
} else {
  client.login(process.env.DISCORD_BOT_TOKEN);
}
