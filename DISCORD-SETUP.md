# Nightfall Links + Discord setup

This adds the server-side pieces for two-way sharing. The site can remain on GitHub Pages; Supabase is the shared database and the Discord bot runs on a Node.js host.

## 1. Create the shared database

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and the **anon/public** key for the website.
4. Keep the **service_role** key private. It belongs only in the Discord bot host's environment variables.

The schema currently permits public reads, category creation, link submissions, and upvotes. Public submissions can attract spam; add authentication, rate limiting, or a moderation queue before promoting the site widely.

## 2. Create the Discord bot

1. In the Discord Developer Portal, create an application and add a Bot.
2. Enable the bot's application-command capability and invite it to your server with the scopes `bot` and `applications.commands`. Give it permission to view and send messages in the link-sharing channel.
3. Copy the bot token privately. Never put it in website JavaScript, GitHub, or a message.
4. Set these environment variables on a Node.js host:

| Variable | Value |
|---|---|
| `DISCORD_BOT_TOKEN` | Private bot token |
| `DISCORD_APPLICATION_ID` | Application ID |
| `DISCORD_GUILD_ID` | Your server ID (optional; speeds up command registration) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Private service-role key |
| `LINKS_CHANNEL_ID` | Channel where bot shares should be announced (optional) |

5. Deploy the `discord-bot` folder as a Node.js service, run `npm install`, then run `npm run register` once and `npm start` to keep the bot online.

Members can then use `/share` with a URL, category, title, and description. It saves directly to the shared database, so the website can display it.

## 3. Website → Discord

1. Create a Discord webhook for the channel where website submissions should appear.
2. Deploy the Supabase Edge Function `supabase/functions/notify-discord/index.ts` using the Supabase CLI.
3. Set the private function secret `DISCORD_WEBHOOK_URL` to the webhook URL.
4. The website should call the deployed `notify-discord` function after a successful database insert.

Do not expose the webhook URL or service-role key in frontend code.

## 4. Finish connecting the website

The existing `index.html` is still the browser-storage version. To enable shared website data, configure the Supabase project URL and anon/public key in the site's frontend integration. The anon key is designed to be public; database permissions are enforced by Row Level Security. Do not paste private bot tokens or service-role keys into the site.

## Security notes

- Only accept `http://` and `https://` URLs.
- Keep bot tokens, webhook URLs, and service-role keys in private host secrets.
- Use a moderation queue or login/rate limits if you need stronger spam protection.
