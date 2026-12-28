// Cloudflare Worker entry: the site OpenNext builds (.open-next/worker.js), plus what Vercel
// did on its own: byte ranges for the videos and HSTS.
import site from "./.open-next/worker.js";
import { fileWithRange } from "./cloudflare/file-with-range.mjs";

const worker = {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const response = pathname.startsWith("/videos/")
      ? await fileWithRange(request, env.ASSETS)
      : await site.fetch(request, env, ctx);
    const out = new Response(response.body, response);
    out.headers.set("Strict-Transport-Security", "max-age=63072000");
    return out;
  },
};

export default worker;
