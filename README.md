# Nightfall Links

A responsive dark-themed link directory where visitors create categories and share links individually or in bulk.

## Website features

- Create custom categories
- Add a link to a category
- Bulk share multiple URLs
- Search and sort links
- Upvote links
- Responsive layout and Nightfall branding

## Discord integration scaffold

The repository now includes the server-side starter files for two-way Discord sharing:

- `discord-bot/`: Discord.js bot with a `/share` command that saves links to Supabase
- `supabase/schema.sql`: shared categories and links database schema
- `supabase/functions/notify-discord/`: website-to-Discord webhook function
- `DISCORD-SETUP.md`: setup and deployment instructions

**Important:** The website's current `index.html` is still using browser-local storage. The Discord bot and Supabase schema are scaffolded, but the website has not yet been switched to shared Supabase reads/writes. Follow `DISCORD-SETUP.md` and configure the Supabase project before enabling the live integration.

## Run locally

Open `index.html` in a browser.

## Deploy the website with GitHub Pages

1. Open the repository's **Settings**.
2. Select **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.

## Secrets

Never commit a real Discord bot token, Discord webhook URL, or Supabase service-role key. Store them as private environment variables on the bot host or Supabase. Only the Supabase anon/public key belongs in frontend configuration; Row Level Security must protect the database.
