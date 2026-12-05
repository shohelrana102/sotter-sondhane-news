(() => {
  const cfg = window.READER_CONFIG || {};
  const ready = cfg.SUPABASE_URL?.startsWith("https://") && cfg.SUPABASE_ANON_KEY?.length > 30;
  const db = ready && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const list = document.getElementById("newsList");
  const ticker = document.getElementById("ticker");
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  let allNews = [];
  let selectedCategory = "";

  function formatDate(value) {
    try { return new Date(value).toLocaleString("bn-BD", {dateStyle:"medium",timeStyle:"short"}); }
    catch { return ""; }
  }
  function render() {
    if (!list) return;
    const items = selectedCategory ? allNews.filter(n => n.category === selectedCategory) : allNews;
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("div"); empty.className = "empty";
      empty.textContent = allNews.length ? "এই বিভাগে এখনো কোনো সংবাদ নেই।" : "এখনো কোনো সংবাদ প্রকাশিত হয়নি।";
      list.append(empty); return;
    }
    for (const n of items) {
      const card = document.createElement("article"); card.className = "news-card";
      if (n.image_url) {
        const img = document.createElement("img"); img.src = n.image_url; img.alt = n.title || "সংবাদের ছবি"; img.loading = "lazy";
        img.onerror = () => img.remove(); card.append(img);
      }
      const inner = document.createElement("div"); inner.className = "news-card-in";
      if (n.category) { const cat = document.createElement("span"); cat.className = "category"; cat.textContent = n.category; inner.append(cat); }
      const h = document.createElement("h3"), a = document.createElement("a");
      a.href = "article.html?id=" + encodeURIComponent(n.id); a.textContent = n.title || "শিরোনাম নেই"; h.append(a); inner.append(h);
      const p = document.createElement("p"); const body = String(n.body || ""); p.textContent = body.length > 190 ? body.slice(0,190) + "…" : body; inner.append(p);
      const meta = document.createElement("div"); meta.className = "meta"; meta.textContent = "সাংবাদিক: " + (n.author || "নাম উল্লেখ নেই") + " • " + formatDate(n.created_at); inner.append(meta);
      const read = document.createElement("a"); read.className = "read"; read.href = a.href; read.textContent = "বিস্তারিত পড়ুন →"; inner.append(read);
      card.append(inner); list.append(card);
    }
  }
  async function load() {
    if (!db) { list.textContent = "সংবাদ সংযোগ প্রস্তুত নয়।"; return; }
    list.textContent = "সংবাদ লোড হচ্ছে…";
    const {data,error} = await db.from("news").select("id,title,body,author,image_url,category,created_at").eq("status","approved").order("created_at",{ascending:false}).limit(60);
    if (error) { list.textContent = "এই মুহূর্তে সংবাদ লোড করা যাচ্ছে না।"; return; }
    allNews = data || [];
    if (ticker && allNews[0]?.title) ticker.textContent = allNews[0].title;
    render();
  }
  document.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
    selectedCategory = button.dataset.category || "";
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", (b.dataset.category || "") === selectedCategory));
    render();
  }));
  document.querySelectorAll(".nav a[data-category]").forEach(a => a.addEventListener("click", () => {
    selectedCategory = a.dataset.category || "";
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", (b.dataset.category || "") === selectedCategory));
    render();
  }));
  document.getElementById("refresh")?.addEventListener("click", load);
  load();
})();