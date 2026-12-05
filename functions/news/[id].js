const SITE = "https://sotter-sondhane-news.pages.dev";
const esc = (value = "") => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const plain = value => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export async function onRequest({ params, env }) {
  const id = String(params.id || "");
  if (!/^[0-9a-f-]{8,64}$/i.test(id)) return new Response("সংবাদ পাওয়া যায়নি", { status: 404 });
  const base = env.SUPABASE_URL || "https://juitlxjvqzmuzumlphos.supabase.co";
  const key = env.SUPABASE_ANON_KEY;
  if (!key) return new Response("সাময়িক সমস্যা", { status: 503 });

  const read = async (fields) => {
    const endpoint = new URL(base + "/rest/v1/news");
    endpoint.search = new URLSearchParams({id:"eq."+id,status:"eq.approved",select:fields,limit:"1"}).toString();
    const response = await fetch(endpoint,{headers:{apikey:key,Authorization:"Bearer "+key}});
    if (!response.ok) return {error:true};
    const rows = await response.json();
    return {data:rows[0]||null};
  };
  let result = await read("id,title,body,title_en,body_en,author,image_url,category,created_at");
  if (result.error) result = await read("id,title,body,author,image_url,category,created_at");
  if (result.error) return new Response("সংবাদ লোড করা যায়নি", { status: 502 });
  const n = result.data;
  if (!n) return new Response("সংবাদ পাওয়া যায়নি", { status: 404, headers: {"Content-Type":"text/plain; charset=utf-8"} });

  const title = plain(n.title) || "সংবাদ";
  const description = plain(n.body).slice(0,300) || title;
  const canonical = SITE + "/news/" + encodeURIComponent(id);
  const image = /^https:\/\//i.test(n.image_url || "") ? n.image_url : "";
  const date = n.created_at ? new Date(n.created_at).toISOString() : new Date().toISOString();
  const schema = {"@context":"https://schema.org","@type":"NewsArticle",headline:title,description,datePublished:date,dateModified:date,author:{"@type":"Organization",name:n.author||"সত্যের সন্ধানে সব সময়"},publisher:{"@type":"Organization",name:"সত্যের সন্ধানে সব সময়",url:SITE},mainEntityOfPage:canonical,...(image?{image:[image]}:{})};
  const storyJson = JSON.stringify({
    title:n.title||"",body:n.body||"",title_en:n.title_en||"",body_en:n.body_en||"",
    author:n.author||"",category:n.category||"",created_at:date
  }).replace(/</g,"\\u003c");
  const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | সত্যের সন্ধানে সব সময়</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(canonical)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:type" content="article"><meta property="og:site_name" content="সত্যের সন্ধানে সব সময়"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(canonical)}">${image?'<meta property="og:image" content="'+esc(image)+'">':""}<meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,"\\u003c")}</script><link rel="stylesheet" href="/style.css"></head><body class="home-page"><header class="head"><div class="container masthead"><a class="logo" href="/"><span class="mic-logo">🎙️</span><span class="brand-copy"><strong>সত্যের সন্ধানে সব সময়</strong><small>সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা</small></span></a></div></header><main class="container"><article class="article-page" data-language-skip style="max-width:900px;margin:28px auto;padding:22px;background:#fff;border-radius:16px"><a href="/" class="article-back" id="articleBack">← প্রচ্ছদে ফিরুন</a><h1 id="articleTitle">${esc(title)}</h1><p class="article-meta"><span id="articleCategory">${esc(n.category||"সংবাদ")}</span> · <span id="articleAuthor">প্রতিনিধি: ${esc(n.author||"নাম উল্লেখ নেই")}</span> · <span id="articleDate">${esc(new Date(date).toLocaleString("bn-BD"))}</span></p>${image?'<img src="'+esc(image)+'" alt="'+esc(title)+'" style="width:100%;height:auto;border-radius:12px">':""}<div id="articleBody" class="article-body" style="white-space:pre-wrap;line-height:2">${esc(n.body||"")}</div><p><a id="shareFacebook" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}">Facebook-এ শেয়ার করুন</a> · <a id="shareWhatsApp" href="https://wa.me/?text=${encodeURIComponent(title+" "+canonical)}">WhatsApp-এ শেয়ার করুন</a></p></article></main><script>window.__NEWS_STORY__=${storyJson};window.__NEWS_URL__=${JSON.stringify(canonical)};</script><script src="/portal-language.js"></script><script>
(function(){
 const s=window.__NEWS_STORY__,url=window.__NEWS_URL__;
 const cats={"খেলাধুলার খবর":"Sports","রাজনৈতিক খবর":"Politics","আন্তর্জাতিক খবর":"International","সড়ক দুর্ঘটনা":"Road Accident","আত্মহত্যা":"Suicide","জনদুর্ভোগ":"Public Hardship","সারাদেশে":"Across the Country","গল্প":"Story","কবিতা":"Poetry","আইন-কানুন":"Law","সোশ্যাল মিডিয়া":"Social Media","অর্থনীতি":"Economy"};
 function apply(){
  const en=window.PortalLanguage?.get()==="en";
  const title=en?(s.title_en||"English headline not available yet"):(s.title||"শিরোনাম নেই");
  const body=en?(s.body_en||"The English version of this story has not been published yet."):(s.body||"");
  document.getElementById("articleTitle").textContent=title;
  document.getElementById("articleBody").textContent=body;
  document.getElementById("articleBack").textContent=en?"← Home":"← প্রচ্ছদে ফিরুন";
  document.getElementById("articleCategory").textContent=en?(cats[s.category]||s.category||"News"):(s.category||"সংবাদ");
  document.getElementById("articleAuthor").textContent=(en?"Representative: ":"প্রতিনিধি: ")+(s.author||(en?"Not specified":"নাম উল্লেখ নেই"));
  document.getElementById("articleDate").textContent=new Date(s.created_at).toLocaleString(en?"en-GB":"bn-BD");
  document.title=title+" | "+(en?"Sotter Sondhane Shob Somoy":"সত্যের সন্ধানে সব সময়");
  document.getElementById("shareFacebook").textContent=en?"Share on Facebook":"Facebook-এ শেয়ার করুন";
  document.getElementById("shareWhatsApp").textContent=en?"Share on WhatsApp":"WhatsApp-এ শেয়ার করুন";
  document.getElementById("shareWhatsApp").href="https://wa.me/?text="+encodeURIComponent(title+" "+url);
 }
 document.addEventListener("portal-language-change",apply);
 document.addEventListener("DOMContentLoaded",apply);
 setTimeout(apply,0);
})();
</script></body></html>`;
  return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=300"}});
}
