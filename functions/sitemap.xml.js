const SITE = "https://sotter-sondhane-news.pages.dev";
export async function onRequest({ env }) {
  const base = env.SUPABASE_URL;
  const key = env.SUPABASE_ANON_KEY;
  if (!base || !key) return new Response("Sitemap configuration unavailable", { status: 503 });
  const urls = [`<url><loc>${SITE}/</loc></url>`];
  if (key) {
    const endpoint = new URL(base + "/rest/v1/news");
    endpoint.search = new URLSearchParams({ status:"eq.approved", select:"id,created_at", order:"created_at.desc", limit:"5000" }).toString();
    const response = await fetch(endpoint, { headers:{ apikey:key, Authorization:"Bearer "+key } });
    if (response.ok) {
      const rows = await response.json();
      for (const row of rows) {
        if (!/^[1-9][0-9]{0,18}$/.test(String(row.id)) || BigInt(row.id) > 9223372036854775807n) continue;
        const loc = SITE + "/news/" + encodeURIComponent(row.id);
        const lastmod = row.created_at ? new Date(row.created_at).toISOString() : "";
        urls.push(`<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}<changefreq>weekly</changefreq></url>`);
      }
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
  return new Response(xml, { headers:{ "Content-Type":"application/xml; charset=utf-8", "Cache-Control":"public, max-age=900" } });
}