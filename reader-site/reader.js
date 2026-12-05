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
  const categories = {
    "জাতীয়": "National", "সারাদেশ": "Across Bangladesh", "সারাদেশে": "Across Bangladesh",
    "আন্তর্জাতিক": "World", "আন্তর্জাতিক খবর": "World News",
    "রাজনীতি": "Politics", "রাজনৈতিক খবর": "Politics", "অর্থনীতি": "Economy",
    "খেলাধুলা": "Sports", "খেলাধুলার খবর": "Sports",
    "সড়ক দুর্ঘটনা": "Road Accidents", "আত্মহত্যা": "Suicide", "জনদুর্ভোগ": "Public Hardship",
    "গল্প": "Stories", "কবিতা": "Poetry", "আইন-কানুন": "Law", "সোশ্যাল মিডিয়া": "Social Media"
  };
  const copy = {
    bn: {
      strapline:"জনগণের কণ্ঠস্বর • সত্যের পক্ষে নির্ভীক", brandTagline:"সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা", artLabel:"সত্য • সাহস • জনতা", latestNews:"সর্বশেষ সংবাদ",
      kicker:"● নির্ভরযোগ্য সংবাদ, নির্ভীক কণ্ঠ", heroTitle:"সত্যের সন্ধানে,<br><em>জনতার পাশে সর্বদা।</em>",
      heroText:"দেশ, সমাজ ও মানুষের কথা—সত্য ও বস্তুনিষ্ঠতার সঙ্গে তুলে ধরাই আমাদের অঙ্গীকার।",
      readLatest:"সর্বশেষ সংবাদ পড়ুন", liveLabel:"সরাসরি সম্প্রচার",
      liveText:"সত্যের সন্ধানে সব সময়-এর সরাসরি সংবাদ সম্প্রচার",
      livePlaceholder:"সরাসরি সংবাদ সম্প্রচার", livePending:"প্রকৃত সম্প্রচার সংযোগ যুক্ত হলে এখানে লাইভ ভিডিও দেখা যাবে.",
      liveCaption:"📡 ওয়েবসাইটে সরাসরি সম্প্রচার এবং Facebook Live—দুই ব্যবস্থাই যুক্ত করার প্রস্তুতি চলছে।",
      stayUpdated:"আপডেট থাকুন", latestHeading:"সর্বশেষ সংবাদ", refresh:"রিফ্রেশ",
      all:"সব সংবাদ", more:"বিস্তারিত পড়ুন →", empty:"এখনো কোনো সংবাদ প্রকাশিত হয়নি।",
      noCategory:"এই বিভাগে এখনো কোনো সংবাদ নেই।", author:"সাংবাদিক: ",
      noTitle:"শিরোনাম নেই", noAuthor:"নাম উল্লেখ নেই", loading:"সংবাদ লোড হচ্ছে…",
      unavailable:"এই মুহূর্তে সংবাদ লোড করা যাচ্ছে না।", notReady:"সংবাদ সংযোগ প্রস্তুত নয়।",
      englishMissingTitle:"ইংরেজি শিরোনাম এখনো যোগ করা হয়নি",
      englishMissingBody:"এই সংবাদের ইংরেজি সংস্করণ এখনো প্রকাশ করা হয়নি।",
      imageAlt:"সংবাদের ছবি", dateLocale:"bn-BD", promiseTitle:"সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা",
      promiseText:"যাচাই করা তথ্য, বস্তুনিষ্ঠ সংবাদ এবং মানুষের কথা তুলে ধরাই আমাদের লক্ষ্য। পাঠকের আস্থা ও সাংবাদিকতার নৈতিকতাকে আমরা সর্বোচ্চ গুরুত্ব দিই।",
      promiseLabel:"আমাদের অঙ্গীকার", footerTag:"জনগণের কণ্ঠস্বর • সত্যের পক্ষে নির্ভীক",
      copyright:"সর্বস্বত্ব সংরক্ষিত।"
    },
    en: {
      strapline:"The voice of the people • Fearless for truth", brandTagline:"Fearless in truth, always with the people", artLabel:"TRUTH • COURAGE • PEOPLE", latestNews:"Latest News",
      kicker:"● Reliable journalism, fearless voices", heroTitle:"Seeking the Truth,<br><em>Always With the People.</em>",
      heroText:"Our commitment is to report the stories of people and society with accuracy, fairness and courage.",
      readLatest:"Read Latest News", liveLabel:"Live Broadcast",
      liveText:"Live news broadcast from Sotter Sondhane Shob Somoy",
      livePlaceholder:"Live News Broadcast", livePending:"The live video will appear here once a verified broadcast stream is connected.",
      liveCaption:"📡 Website streaming and Facebook Live integration are being prepared.",
      stayUpdated:"Stay Informed", latestHeading:"Latest News", refresh:"Refresh",
      all:"All News", more:"Read Full Story →", empty:"No news has been published yet.",
      noCategory:"There are no stories in this category yet.", author:"By: ",
      noTitle:"Title unavailable", noAuthor:"Not specified", loading:"Loading news…",
      unavailable:"News cannot be loaded right now.", notReady:"The news connection is not ready.",
      englishMissingTitle:"English headline not available yet",
      englishMissingBody:"The English version of this story has not been published yet.",
      imageAlt:"News image", dateLocale:"en-GB", promiseTitle:"Fearless in truth, always with the people",
      promiseText:"Our mission is to share verified information, objective reporting and the voices of people. We place readers’ trust and journalistic ethics first.",
      promiseLabel:"Our Commitment", footerTag:"The voice of the people • Fearless for truth",
      copyright:"All rights reserved."
    }
  };
  let language = "bn";
  try { language = localStorage.getItem("portal-language") === "en" ? "en" : "bn"; } catch {}

  function categoryLabel(value) {
    return language === "en" ? (categories[value] || value || "") : (value || "");
  }
  function formatDate(value) {
    try { return new Date(value).toLocaleString(copy[language].dateLocale, {dateStyle:"medium",timeStyle:"short"}); }
    catch { return ""; }
  }
  function applyLanguage() {
    const t = copy[language];
    document.documentElement.lang = language;
    document.title = language === "bn" ? "সত্যের সন্ধানে সব সময় | সংবাদ ও Live TV" : "Sotter Sondhane Shob Somoy | News & Live TV";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = language === "bn"
      ? "সত্যের সন্ধানে সব সময় — জনগণের কণ্ঠস্বর, সত্যের পক্ষে নির্ভীক। দেশ-বিদেশের সংবাদ."
      : "Sotter Sondhane Shob Somoy — fearless journalism for the people. News from Bangladesh and around the world.";
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      if (t[key] !== undefined) el.innerHTML = t[key];
    });
    document.querySelectorAll("[data-label-bn]").forEach(el => {
      el.textContent = language === "bn" ? el.dataset.labelBn : (el.dataset.labelEn || el.dataset.labelBn);
    });
    document.querySelectorAll("[data-category]").forEach(el => {
      const value = el.dataset.category;
      if (value) el.textContent = categoryLabel(value);
    });
    const toggle = document.getElementById("languageToggle");
    if (toggle) {
      toggle.textContent = language === "bn" ? "English" : "বাংলা";
      toggle.setAttribute("aria-label", language === "bn" ? "Switch to English" : "বাংলায় পরিবর্তন করুন");
    }
    try { localStorage.setItem("portal-language", language); } catch {}
    render();
  }
  document.getElementById("languageToggle")?.addEventListener("click", () => {
    language = language === "bn" ? "en" : "bn";
    applyLanguage();
  });

  function render() {
    if (!list) return;
    const items = selectedCategory ? allNews.filter(n => n.category === selectedCategory) : allNews;
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("div"); empty.className = "empty";
      empty.textContent = allNews.length ? copy[language].noCategory : copy[language].empty;
      list.append(empty); return;
    }
    for (const n of items) {
      const card = document.createElement("article"); card.className = "news-card";
      const title = language === "en" ? (n.title_en || "") : (n.title || "");
      const body = language === "en" ? (n.body_en || "") : (n.body || "");
      if (n.image_url) {
        const img = document.createElement("img"); img.src = n.image_url;
        img.alt = copy[language].imageAlt; img.loading = "lazy";
        img.onerror = () => img.remove(); card.append(img);
      }
      const inner = document.createElement("div"); inner.className = "news-card-in";
      if (n.category) { const cat = document.createElement("span"); cat.className = "category"; cat.textContent = categoryLabel(n.category); inner.append(cat); }
      const h = document.createElement("h3"), a = document.createElement("a");
      a.href = "article.html?id=" + encodeURIComponent(n.id);
      a.textContent = title || (language === "en" ? copy.en.englishMissingTitle : copy.bn.noTitle);
      h.append(a); inner.append(h);
      const p = document.createElement("p");
      const summary = body || (language === "en" ? copy.en.englishMissingBody : "");
      p.textContent = summary.length > 190 ? summary.slice(0,190) + "…" : summary;
      inner.append(p);
      const meta = document.createElement("div"); meta.className = "meta";
      meta.textContent = copy[language].author + (n.author || copy[language].noAuthor) + " • " + formatDate(n.created_at);
      inner.append(meta);
      const read = document.createElement("a"); read.className = "read"; read.href = a.href;
      read.textContent = copy[language].more; inner.append(read);
      card.append(inner); list.append(card);
    }
  }

  async function load() {
    if (!db) { list.textContent = copy[language].notReady; return; }
    list.textContent = copy[language].loading;
    let result = await db.from("news")
      .select("id,title,body,title_en,body_en,author,image_url,category,created_at")
      .eq("status","approved").order("created_at",{ascending:false}).limit(60);
    // Before the additive SQL migration is applied, keep the existing Bengali reader working.
    if (result.error) {
      result = await db.from("news")
        .select("id,title,body,author,image_url,category,created_at")
        .eq("status","approved").order("created_at",{ascending:false}).limit(60);
    }
    if (result.error) { list.textContent = copy[language].unavailable; return; }
    allNews = result.data || [];
    if (ticker) {
      const first = allNews[0];
      ticker.textContent = first ? (language === "en"
        ? (first.title_en || copy.en.englishMissingTitle)
        : (first.title || copy.bn.noTitle)) : copy[language].empty;
    }
    render();
  }
  document.querySelectorAll(".filter[data-category]").forEach(button => button.addEventListener("click", () => {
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
  applyLanguage();
  load();
})();