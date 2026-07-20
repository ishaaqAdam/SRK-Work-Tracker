/**
 * Anthropic API proxy — deploy free on Cloudflare Workers.
 * Your API key stays server-side; the tracker page only knows this worker's URL.
 *
 * Setup (~5 minutes):
 * 1. dash.cloudflare.com → Workers & Pages → Create Worker → paste this file → Deploy
 * 2. Worker → Settings → Variables → add a SECRET named ANTHROPIC_API_KEY with your key
 * 3. Optional but recommended: replace ALLOWED_ORIGIN below with your GitHub Pages URL,
 *    e.g. "https://yourname.github.io" — so only your site can use your key.
 * 4. In the tracker's "AI setup" card, paste the worker URL (https://xxx.workers.dev)
 *    into the Proxy URL field and save. Leave the API key field empty.
 */

const ALLOWED_ORIGIN = "https://ishaaqAdam.github.io/SRK-Work-Tracker/index.html"; // tighten to "https://yourname.github.io" once deployed

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST" || !new URL(request.url).pathname.endsWith("/v1/messages")) {
      return new Response("Not found", { status: 404, headers: cors });
    }

    const body = await request.text();
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body,
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
