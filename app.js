function getYouTubeVideoId(value) {
  try {
    const u = new URL(value);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    let id = "";
    if (host === "youtu.be") id = u.pathname.split("/").filter(Boolean)[0] || "";
    else if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
      if (u.pathname === "/watch") id = u.searchParams.get("v") || "";
      else if (/^\/(embed|shorts)\//.test(u.pathname)) id = u.pathname.split("/")[2] || "";
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
  } catch { return ""; }
}


const cfg = window.PORTAL_CONFIG || {};
const languageParams = new URLSearchParams(location.search);
let language = languageParams.get("lang") === "en" ? "en" : (languageParams.get("lang") === "bn" ? "bn" : (localStorage.getItem("portal-language") === "en" ? "en" : "bn"));
const textFor = (bn, en) => language === "en" ? en : bn;
const translations = new Map([
  ["প্রচ্ছদ","Home"],["সর্বশেষ সংবাদ","Latest News"],["জাতীয়","National"],["সারাদেশ","Across Bangladesh"],["আন্তর্জাতিক","International"],["রাজনীতি","Politics"],["অর্থনীতি","Economy"],["খেলাধুলা","Sports"],["আমাদের সম্পর্কে","About Us"],["সাংবাদিক সুরক্ষা ডেস্ক","Journalist Protection Desk"],["লগইন","Login"],["দেশ-বিদেশের খবর, এক জায়গায়","News from Home and Around the World"],["সত্য, নিরপেক্ষতা ও জনস্বার্থকে সামনে রেখে সর্বশেষ সংবাদ পড়ুন।","Read the latest news with truth, fairness and public interest at the forefront."],["আজকের সংবাদ","Today's News"],["সংবাদ রিফ্রেশ","Refresh News"],["বিস্তারিত পড়ুন →","Read More →"],["সর্বশেষ গুরুত্বপূর্ণ সংবাদ জানতে চোখ রাখুন সত্যের সন্ধানে সব সময়-এ","Follow us for the latest important news."],["জনগণের কণ্ঠস্বর • সত্যের পক্ষে নির্ভীক","The people's voice • Fearless for truth"],["আপডেট থাকুন","Stay Updated"],["আমাদের অঙ্গীকার","Our Commitment"],["জনসাধারণের সংবাদ পোর্টাল","Public News Portal"],["সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা","Fearless in publishing truth, always beside the people"],["সরাসরি সম্প্রচার","Live Broadcast"],["সরাসরি সংবাদ সম্প্রচার","Live News Broadcast"],["সম্প্রচার শুরু হলে এখানে লাইভ ভিডিও দেখা যাবে।","Live video will appear here when a broadcast starts."],["এই মুহূর্তে কোনো লাইভ সম্প্রচার নেই।","There is no live broadcast at the moment."],["সংবাদ লোড হচ্ছে...","Loading news..."],["এখনো কোনো সংবাদ প্রকাশিত হয়নি।","No news has been published yet."],["সংবাদ লোড করা যায়নি: ","Could not load news: "],["Supabase সেটিংস যাচাই করুন।","Please check the Supabase settings."],["সংবাদের ছবি","News image"],["ছবিটি লোড করা যায়নি","Image could not be loaded"],["শিরোনাম নেই","Untitled"],["নাম উল্লেখ নেই","Name not provided"],["সূত্র","Source"],["রাজনৈতিক খবর","Politics"],["খেলাধুলার খবর","Sports"],["আন্তর্জাতিক খবর","International"],["সড়ক দুর্ঘটনা","Road Accident"],["জনদুর্ভোগ","Public Hardship"],["অর্থনীতি","Economy"],["গল্প","Stories"],["কবিতা","Poetry"]
]);
function applyReaderLanguage() {
  document.documentElement.lang = language;
  document.querySelectorAll("a,button,h1,h2,h3,p,span,small").forEach(node => {
    if (node.closest("#newsList") || node.closest("#languageButtons")) return;
    const value = node.textContent.trim();
    if (translations.has(value)) node.textContent = translations.get(value);
  });
  document.querySelectorAll("#languageButtons [data-language]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
    button.classList.toggle("active", button.dataset.language === language);
  });
}
document.querySelectorAll("#languageButtons [data-language]").forEach(button => button.addEventListener("click", () => {
  language = button.dataset.language === "en" ? "en" : "bn";
  localStorage.setItem("portal-language", language);
  const next = new URL(location.href);
  next.searchParams.set("lang", language);
  location.href = next.toString();
}));
applyReaderLanguage();

const ready =
  cfg.SUPABASE_URL?.startsWith("https://") &&
  cfg.SUPABASE_ANON_KEY?.length > 30;

const db = ready && window.supabase
  ? window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_ANON_KEY
    )
  : null;

const form = document.querySelector("#submitForm");
const msg = document.querySelector("#formMsg");

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

function message(el, text, kind = "") {
  if (!el) return;
  el.textContent = text;
  el.className = kind;
}

// WhatsApp যোগাযোগ বাটন
const whatsappContact = document.createElement("a");
whatsappContact.href =
  "https://wa.me/8801518739647?text=" +
  encodeURIComponent("আসসালামু আলাইকুম, আমি পোর্টালের একজন সাংবাদিক। আপনার সঙ্গে যোগাযোগ করতে চাই।");
whatsappContact.textContent = "☘ WhatsApp-এ যোগাযোগ করুন";
whatsappContact.target = "_blank";
whatsappContact.rel = "noopener noreferrer";
whatsappContact.style.cssText =
  "position:fixed;bottom:18px;right:12px;z-index:9999;background:#25D366;color:white;padding:12px 15px;border-radius:30px;text-decoration:none;font-weight:bold;box-shadow:0 3px 12px #777;font-size:13px;";
document.body.appendChild(whatsappContact);


// লিংক কপি
async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url);
    alert("সংবাদের লিংক কপি হয়েছে।");
  } catch (e) {
    prompt("সংবাদের লিংক কপি করুন:", url);
  }
}


// শেয়ার বাটন
function addShareButtons(card, news) {
  const url =
    location.origin +
    "/news/" + encodeURIComponent(news.id);

  const title = news.title || "সত্যের সন্ধানে সব সময়";
  const shareText = title + "\n" + url;

  const shareBox = document.createElement("div");
  shareBox.className = "actions share-actions";
  shareBox.setAttribute("aria-label", "সংবাদ শেয়ার করুন");

  function makeLink(text, href, label) {
    const a = document.createElement("a");
    a.className = "button outline";
    a.textContent = text;
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", label || text);
    shareBox.appendChild(a);
  }

  async function shareWithPhone(titleText) {
    try {
      if (navigator.share) {
        await navigator.share({
          title: titleText,
          text: titleText,
          url
        });
      } else {
        await copyLink(url);
        alert("লিংক কপি হয়েছে। এখন Instagram বা Messenger খুলে পেস্ট করে শেয়ার করুন।");
      }
    } catch (e) {
      if (e.name !== "AbortError") {
        await copyLink(url);
      }
    }
  }

  makeLink(
    "📘 Facebook",
    "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url),
    "Facebook-এ সংবাদ শেয়ার করুন"
  );

  makeLink(
    "🟢 WhatsApp",
    "https://wa.me/?text=" + encodeURIComponent(shareText),
    "WhatsApp-এ সংবাদ শেয়ার করুন"
  );

  makeLink(
    "𝕏 Twitter",
    "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(title) +
      "&url=" + encodeURIComponent(url),
    "Twitter বা X-এ সংবাদ শেয়ার করুন"
  );

  const instagram = document.createElement("button");
  instagram.type = "button";
  instagram.className = "button outline";
  instagram.textContent = "📸 Instagram";
  instagram.setAttribute("aria-label", "Instagram-এ সংবাদ শেয়ার করুন");
  instagram.addEventListener("click", () => shareWithPhone(title));
  shareBox.appendChild(instagram);

  const messenger = document.createElement("button");
  messenger.type = "button";
  messenger.className = "button outline";
  messenger.textContent = "💬 Messenger";
  messenger.setAttribute("aria-label", "Messenger-এ সংবাদ শেয়ার করুন");
  messenger.addEventListener("click", () => shareWithPhone(title));
  shareBox.appendChild(messenger);

  card.appendChild(shareBox);
}


// প্রকাশিত সংবাদ লোড
async function loadNews() {
  const list = document.querySelector("#newsList");
  if (!list) return;

  if (!db) {
    list.textContent = "Supabase সেটিংস যাচাই করুন।";
    return;
  }

  list.textContent = "সংবাদ লোড হচ্ছে...";

  const { data, error } = await db
    .from("news")
    .select("id,title,body,title_en,body_en,author,image_url,video_url,category,reporter_id,created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(60);

  if (error) {
    list.textContent = "সংবাদ লোড করা যায়নি: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!data || data.length === 0) {
    list.textContent = "এখনো কোনো সংবাদ প্রকাশিত হয়নি।";
    return;
  }

  const ticker = document.querySelector("#breakingNewsText");
  const displayTitle = n => language === "en" ? (n.title_en || ("[English translation unavailable] " + (n.title || ""))) : n.title;
  const displayBody = n => language === "en" ? (n.body_en || "English translation unavailable. Original Bengali text is available on the Bangla version.") : n.body;
  if (ticker && data[0]?.title) ticker.textContent = displayTitle(data[0]);

  for (const n of data) {
    const card = document.createElement("article");
    card.className = "news-card";
    card.id = "news-" + n.id;

    if (n.category) {
      const category = document.createElement("span");
      category.className = "news-category";
      category.textContent = language === "en" ? (translations.get(n.category) || n.category) : n.category;
      card.appendChild(category);
    }

    // ছবিকে কার্ডের প্রধান ভিজ্যুয়াল হিসেবে দেখানো
    if (n.image_url) {
      const im = document.createElement("img");
      im.src = n.image_url;
      im.alt = displayTitle(n) || textFor("সংবাদের ছবি", "News image");
      im.loading = "lazy";
      im.onerror = () => {
        im.alt = "ছবিটি লোড করা যায়নি";
        im.style.display = "none";
      };
      card.appendChild(im);
    }

    if (n.video_url) {
      const videoId = getYouTubeVideoId(n.video_url);
      if (videoId) {
        const frame = document.createElement("iframe");
        frame.src = "https://www.youtube-nocookie.com/embed/" + videoId;
        frame.title = displayTitle(n) || textFor("সংবাদের ভিডিও", "News video");
        frame.loading = "lazy";
        frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        frame.allowFullscreen = true;
        frame.style.cssText = "display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin:12px 0;";
        card.appendChild(frame);
      }
    }

    const h = document.createElement("h3");
    const detailLink = document.createElement("a");
    detailLink.href = "/news/" + encodeURIComponent(n.id);
    detailLink.textContent = displayTitle(n) || textFor("শিরোনাম নেই", "Untitled");
    detailLink.className = "news-detail-link";
    h.appendChild(detailLink);
    card.appendChild(h);

    const meta = document.createElement("small");
    meta.className = "news-byline";
    const reporterLink = document.createElement("a");
    reporterLink.href = n.reporter_id ? "reporter-profile.html?id=" + encodeURIComponent(n.reporter_id) : "#";
    reporterLink.textContent = textFor("প্রতিনিধি: ", "Representative: ") + (n.author || textFor("নাম উল্লেখ নেই", "Name not provided"));
    reporterLink.style.cssText = "display:block;color:#176b43;font-weight:bold;margin:8px 0;text-decoration:underline;";
    meta.textContent = new Date(n.created_at).toLocaleString(language === "en" ? "en-GB" : "bn-BD");

    const p = document.createElement("p");
    const body = String(displayBody(n) || "");
    p.textContent = body.length > 1000
      ? body.slice(0, 1000) + "…"
      : body;

    // কার্ডে সংক্ষিপ্ত অংশ; সম্পূর্ণ সংবাদ আলাদা পাতায় খুলবে
    card.append(reporterLink, meta, p);
    const readMore = document.createElement("a");
    readMore.href = "/news/" + encodeURIComponent(n.id);
    readMore.className = "news-read-more";
    readMore.textContent = textFor("বিস্তারিত পড়ুন →", "Read More →");
    card.appendChild(readMore);

    addShareButtons(card, n);
    list.appendChild(card);
  }

  if (location.hash.startsWith("#news-")) {
    const target = document.getElementById(
      decodeURIComponent(location.hash.slice(1))
    );

    if (target) target.scrollIntoView();
  }
}


// ছবি আপলোড
async function uploadNewsImage(file) {
  if (!file) return "";

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("শুধু JPG, PNG, WEBP অথবা GIF ছবি দিন।");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("ছবির আকার ৫ MB-এর বেশি হতে পারবে না।");
  }

  const extension = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif"
  }[file.type];

  const fileName =
    Date.now() + "-" +
    Math.random().toString(36).slice(2) +
    "." + extension;

  const { data, error } = await db.storage
    .from("news-images")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type
    });

  if (error) {
    throw new Error("ছবি আপলোড হয়নি: " + error.message);
  }

  const { data: publicData } = db.storage
    .from("news-images")
    .getPublicUrl(data.path);

  return publicData.publicUrl;
}


// নিউজ জমা
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!db) {
      message(msg, "Supabase সেটিংস যাচাই করুন।", "error");
      return;
    }

    const d = Object.fromEntries(new FormData(form));
    const fileInput = document.querySelector("#imageFile");
    const file = fileInput?.files?.[0] || null;
    const btn = form.querySelector('button[type="submit"]');

    if (btn) btn.disabled = true;

    try {
      let imageUrl = "";

      if (file) {
        message(msg, "ছবি আপলোড হচ্ছে, অপেক্ষা করুন...");
        imageUrl = await uploadNewsImage(file);
      }

      message(msg, "নিউজ জমা হচ্ছে...");

      const { data, error } = await db.rpc("submit_news", {
        p_title: d.title,
        p_body: d.body,
        p_author: d.author,
        p_phone: d.phone || "",
        p_image_url: imageUrl
      });

      if (error) {
        throw new Error("নিউজ জমা হয়নি: " + error.message);
      }

      message(
        msg,
        data?.message ||
          "নিউজ জমা হয়েছে। অ্যাডমিন অনুমোদনের পর প্রকাশিত হবে।",
        "success"
      );

      form.reset();

    } catch (error) {
      message(msg, error.message, "error");

    } finally {
      if (btn) btn.disabled = false;
    }
  });
}


// রিফ্রেশ
const refresh = document.querySelector("#refresh");

if (refresh) {
  refresh.addEventListener("click", loadNews);
}

loadNews();
