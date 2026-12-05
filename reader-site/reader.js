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

  const copy={bn:{strapline:"জনগণের কণ্ঠস্বর • সত্যের পক্ষে নির্ভীক",latestNews:"সর্বশেষ সংবাদ",kicker:"● নির্ভরযোগ্য সংবাদ, নির্ভীক কণ্ঠ",heroTitle:"সত্যের সন্ধানে,<br><em>জনতার পাশে সর্বদা।</em>",heroText:"দেশ, সমাজ ও মানুষের কথা—সত্য ও বস্তুনিষ্ঠতার সঙ্গে তুলে ধরাই আমাদের অঙ্গীকার।",readLatest:"সর্বশেষ সংবাদ পড়ুন",liveLabel:"সরাসরি সম্প্রচার",liveText:"সত্যের সন্ধানে সব সময়-এর সরাসরি সংবাদ সম্প্রচার",livePlaceholder:"সরাসরি সংবাদ সম্প্রচার",livePending:"প্রকৃত সম্প্রচার সংযোগ যুক্ত হলে এখানে লাইভ ভিডিও দেখা যাবে।",stayUpdated:"আপডেট থাকুন",latestHeading:"সর্বশেষ সংবাদ",refresh:"রিফ্রেশ",all:"সব সংবাদ",more:"বিস্তারিত পড়ুন →",empty:"এখনো কোনো সংবাদ প্রকাশিত হয়নি।",author:"সাংবাদিক: ",dateLocale:"bn-BD"},en:{strapline:"The voice of the people • Fearless for truth",latestNews:"Latest News",kicker:"● Reliable journalism, fearless voices",heroTitle:"Seeking the Truth,<br><em>Always With the People.</em>",heroText:"Our commitment is to report the stories of people and society with accuracy, fairness and courage.",readLatest:"Read Latest News",liveLabel:"Live broadcast",liveText:"Live news broadcast from Sotter Sondhane Shob Somoy",livePlaceholder:"Live news broadcast",livePending:"The live video will appear here once a verified broadcast stream is connected.",stayUpdated:"Stay informed",latestHeading:"Latest News",refresh:"Refresh",all:"All news",more:"Read full story →",empty:"No news has been published yet.",author:"By: ",dateLocale:"en-GB"}};
  let language="bn";
  function applyLanguage(){const t=copy[language];document.documentElement.lang=language;document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.innerHTML=t[key];});document.querySelectorAll("[data-label-bn]").forEach(el=>{el.textContent=language==="bn"?el.dataset.labelBn:el.dataset.labelEn;});const toggle=document.getElementById("languageToggle");if(toggle)toggle.textContent=language==="bn"?"English":"বাংলা";document.querySelectorAll(".filter[data-category='']").forEach(el=>el.textContent=t.all);render();}
  document.getElementById("languageToggle")?.addEventListener("click",()=>{language=language==="bn"?"en":"bn";applyLanguage();});


  function formatDate(value) {
    try { return new Date(value).toLocaleString(language==="bn"?"bn-BD":"en-GB", {dateStyle:"medium",timeStyle:"short"}); }
    catch { return ""; }
  }
  function render() {
    if (!list) return;
    const items = selectedCategory ? allNews.filter(n => n.category === selectedCategory) : allNews;
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("div"); empty.className = "empty";
      empty.textContent = allNews.length ? (language==="bn"?"এই বিভাগে এখনো কোনো সংবাদ নেই।":"No stories in this section yet.") : copy[language].empty;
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
      const meta = document.createElement("div"); meta.className = "meta"; meta.textContent = (language==="bn"?"সাংবাদিক: ":"By: ") + (n.author || (language==="bn"?"নাম উল্লেখ নেই":"Not specified")) + " • " + formatDate(n.created_at); inner.append(meta);
      const read = document.createElement("a"); read.className = "read"; read.href = a.href; read.textContent = copy[language].more; inner.append(read);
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