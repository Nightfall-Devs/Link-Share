// Deploy with Supabase CLI. Set DISCORD_WEBHOOK_URL as a private function secret.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const webhook = Deno.env.get("DISCORD_WEBHOOK_URL");
  if (!webhook) return new Response("Discord webhook is not configured", { status: 503 });

  try {
    const body = await req.json();
    const title = String(body.title || "").slice(0, 100);
    const url = String(body.url || "");
    const category = String(body.category || "").slice(0, 32);
    const description = String(body.description || "").slice(0, 220);
    const author = String(body.author || "Anonymous").slice(0, 32);
    const parsed = new URL(url);
    if (!title || !["http:", "https:"].includes(parsed.protocol)) {
      return new Response("Invalid link", { status: 400 });
    }

    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [{
          title, url: parsed.href,
          description: description || "A new link was shared on the website.",
          color: 0x8b5cf6,
          fields: [
            { name: "Category", value: category || "Uncategorized", inline: true },
            { name: "Shared by", value: author, inline: true }
          ],
          footer: { text: "Nightfall Links · Website" }
        }]
      })
    });
    if (!response.ok) return new Response("Discord notification failed", { status: 502 });
    return new Response("Posted", { status: 200 });
  } catch {
    return new Response("Invalid request", { status: 400 });
  }
});
