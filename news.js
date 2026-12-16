const cfg = window.PORTAL_CONFIG || {};
const db = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase
  ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
  : null;
const root = document.querySelector("#article");
const params = new URLSearchParams(location.search);
const pathId = decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || "");
const id = params.get("id") || (pathId && pathId !== "news.html" ? pathId : "");
let language = params.get("lang") === "en" ? "en" : (params.get("lang") === "bn" ? "bn" : (localStorage.getItem("portal-language") === "en" ? "en" : "bn"));
const t = (bn, en) => language === "en" ? en : bn;
function el(tag, value, cls) {
  const node = document.createElement(tag);
  if (value !== undefined && value !== null) node.textContent = value;
  if (cls) node.className = cls;
  return node;
}
function setLanguage(next) {
  language = next === "en" ? "en" : "bn";
  localStorage.setItem("portal-language", language);
  const url = new URL(location.href);
  url.searchParams.set("lang", language);
  location.href = url.toString();
}
document.querySelectorAll("#languageButtons [data-language]").forEach(button => {
  button.setAttribute("aria-pressed", String(button.dataset.language === language));
  button.addEventListener("click", () => setLanguage(button.dataset.language));
});
document.documentElement.lang = language;
async function load() {
  if (!root) return;
  if (!db || !id) {
    root.textContent = t("সংবাদটি খুঁজে পাওয়া যায়নি।", "Article not found.");
    return;
  }
  const { data, error } = await db.from("news")
    .select("id,title,body,title_en,body_en,author,image_url,video_url,category,created_at,status,news_country,source_name,source_url")
    .eq("id", id).eq("status", "approved").maybeSingle();
  if (error || !data) {
    root.textContent = t("সংবাদটি পাওয়া যায়নি বা প্রকাশিত নয়।", "This article was not found or is not published.");
    return;
  }
  root.innerHTML = "";
  const back = el("a", t("← সব সংবাদ", "← All news"), "article-back");
  back.href = "/?lang=" + language + "#news";
  root.append(back);
  const title = language === "en"
    ? (data.title_en || (data.title ? "[English translation unavailable] " + data.title : "Untitled"))
    : (data.title || "শিরোনাম নেই");
  root.append(el("h1", title));
  root.append(el("div",
    t("প্রতিনিধি: ", "Representative: ") + (data.author || t("নাম উল্লেখ নেই", "Name not provided")) +
    " • " + new Date(data.created_at).toLocaleString(language === "en" ? "en-GB" : "bn-BD"),
    "article-meta"));
  if (language === "en" && (!data.title_en || !data.body_en)) {
    root.append(el("p", "English translation unavailable for some or all of this article. Switch to Bangla to read the original.", "article-meta"));
  }
  if (data.category) root.append(el("span", language === "en" ? ({"রাজনৈতিক খবর":"Politics","খেলাধুলার খবর":"Sports","আন্তর্জাতিক খবর":"International","সড়ক দুর্ঘটনা":"Road Accident","আত্মহত্যা":"Suicide","জনদুর্ভোগ":"Public Hardship","সারাদেশে":"Across Bangladesh","গল্প":"Stories","কবিতা":"Poetry","আইন-কানুন":"Law","সোশ্যাল মিডিয়া":"Social Media","অর্থনীতি":"Economy"}[data.category] || data.category) : data.category, "news-category"));
  if (data.news_country) root.append(el("p", t("সংবাদ-দেশ: ", "News country: ") + data.news_country, "article-meta"));
  if (data.source_name) {
    const src = el("p", t("সূত্র: ", "Source: ") + data.source_name, "article-meta");
    if (/^https:\/\//i.test(data.source_url || "")) {
      const link = el("a", t("সূত্র দেখুন", "View source"));
      link.href = data.source_url; link.target = "_blank"; link.rel = "noopener noreferrer";
      src.append(" · ", link);
    }
    root.append(src);
  }
  if (data.image_url) {
    const img = el("img"); img.src = data.image_url; img.alt = title; img.onerror = () => img.remove(); root.append(img);
  }
  if (data.video_url) {
    try {
      const u = new URL(data.video_url), host = u.hostname.replace(/^www\./, "");
      const videoId = host === "youtu.be" ? u.pathname.split("/").filter(Boolean)[0] : (u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop());
      if (/^[A-Za-z0-9_-]{11}$/.test(videoId || "")) {
        const frame = el("iframe"); frame.src = "https://www.youtube-nocookie.com/embed/" + videoId;
        frame.title = t("সংবাদের ভিডিও", "News video"); frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true; frame.style.cssText = "width:100%;aspect-ratio:16/9;border:0;border-radius:12px"; root.append(frame);
      }
    } catch {}
  }
  const body = language === "en"
    ? (data.body_en || t("ইংরেজি অনুবাদ পাওয়া যায়নি। মূল বাংলা সংবাদ পড়তে Bangla নির্বাচন করুন।", "English translation unavailable. Choose Bangla to read the original."))
    : (data.body || "");
  root.append(el("div", body, "article-body"));
  const box = el("div", null, "article-share");
  const url = location.href;
  for (const [label, href] of [
    ["Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)],
    ["WhatsApp", "https://wa.me/?text=" + encodeURIComponent(title + " " + url)],
    ["X", "https://twitter.com/intent/tweet?text=" + encodeURIComponent(title) + "&url=" + encodeURIComponent(url)]
  ]) {
    const link = el("a", label); link.href = href; link.target = "_blank"; link.rel = "noopener noreferrer"; box.append(link);
  }
  root.append(box);
}
load();