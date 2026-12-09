const SITE = "https://sotter-sondhane-news.pages.dev";
const esc = (value = "") => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const plain = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
export async function onRequest({ request, params, env }) {
  const id = String(params.id || "");
  if (!/^[1-9][0-9]{0,18}$/.test(id) || BigInt(id) > 9223372036854775807n) return new Response("সংবাদ পাওয়া যায়নি", { status: 404 });
  const base = env.SUPABASE_URL;
  const key = env.SUPABASE_ANON_KEY;
  if (!base || !key) return new Response("সাময়িক সমস্যা", { status: 503 });
  const endpoint = new URL(base + "/rest/v1/news");
  endpoint.search = new URLSearchParams({ id: "eq." + id, status: "eq.approved", select: "id,title,body,title_en,body_en,author,image_url,category,created_at,news_country,source_name,source_url", limit: "1" }).toString();
  const response = await fetch(endpoint, { headers: { apikey: key, Authorization: "Bearer " + key } });
  if (!response.ok) return new Response("সংবাদ লোড করা যায়নি", { status: 502 });
  const rows = await response.json();
  const n = rows[0];
  if (!n) return new Response("সংবাদ পাওয়া যায়নি", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const lang = new URL(request.url).searchParams.get("lang") === "en" ? "en" : "bn";
  const title = plain(lang === "en" ? (n.title_en || n.title) : n.title) || "সংবাদ";
  const articleBody = lang === "en" ? (n.body_en || n.body) : n.body;
  const description = plain(articleBody).slice(0, 300) || title;
  const canonical = SITE + "/news/" + encodeURIComponent(id);
  const image = /^https:\/\//i.test(n.image_url || "") ? n.image_url : "";
  const sourceUrl = /^https:\/\//i.test(n.source_url || "") ? n.source_url : "";
  const date = n.created_at ? new Date(n.created_at).toISOString() : new Date().toISOString();
  const schema = { "@context":"https://schema.org", "@type":"NewsArticle", headline:title, description, datePublished:date, dateModified:date, author:{ "@type":"Organization", name:n.author || "সত্যের সন্ধানে সব সময়" }, publisher:{ "@type":"Organization", name:"সত্যের সন্ধানে সব সময়", url:SITE }, mainEntityOfPage:canonical, ...(image ? { image:[image] } : {}) };
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | সত্যের সন্ধানে সব সময়</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:type" content="article"><meta property="og:site_name" content="সত্যের সন্ধানে সব সময়"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">${image ? `<meta property="og:image" content="${esc(image)}">` : ""}<meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,"\\u003c")}</script><link rel="stylesheet" href="/style.css"></head><body class="home-page"><header class="head"><div class="container masthead"><a class="logo" href="/"><span class="mic-logo">স</span><span class="brand-copy"><strong>সত্যের সন্ধানে সব সময়</strong><small>সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা</small></span></a></div></header><main class="container"><article class="article-page" style="max-width:900px;margin:28px auto;padding:22px;background:#fff;border-radius:16px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><a href="/" class="article-back">${lang === "en" ? "← Back to homepage" : "← প্রচ্ছদে ফিরুন"}</a><a href="${canonical}${lang === "en" ? "" : "?lang=en"}">${lang === "en" ? "বাংলা" : "Read in English"}</a></div><h1>${esc(title)}</h1><p class="article-meta">${esc(n.category || "সংবাদ")} · ${lang === "en" ? "Representative" : "প্রতিনিধি"}: ${esc(n.author || (lang === "en" ? "Not provided" : "নাম উল্লেখ নেই"))} · ${esc(new Date(date).toLocaleString(lang === "en" ? "en-GB" : "bn-BD"))}</p>${n.news_country ? `<p class="article-meta">সংবাদ-দেশ: ${esc(n.news_country)}</p>` : ""}${n.source_name ? `<p class="article-meta">সূত্র: ${esc(n.source_name)}${sourceUrl ? ` · <a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">সূত্র দেখুন</a>` : ""}</p>` : ""}${image ? `<img src="${esc(image)}" alt="${esc(title)}" style="width:100%;height:auto;border-radius:12px">` : ""}<div class="article-body" style="white-space:pre-wrap;line-height:2">${esc(articleBody || "")}</div><p><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}">Facebook-এ শেয়ার করুন</a> · <a href="https://wa.me/?text=${encodeURIComponent(title + " " + canonical)}">WhatsApp-এ শেয়ার করুন</a></p></article></main></body></html>`;
  return new Response(html, { headers: { "Content-Type":"text/html; charset=utf-8", "Cache-Control":"public, max-age=300" } });
}