/* Central category registry for the public newsroom.
 * Keep these labels aligned with the representative submission allowlist
 * and the server-side validation in /api/reporter-portal.
 */
(function attachNewsCategories(global) {
  "use strict";

  const categories = [
    { slug: "latest", bn: "সর্বশেষ সংবাদ", en: "Latest News", aliases: [] },
    { slug: "politics", bn: "রাজনৈতিক সংবাদ", en: "Politics", aliases: ["রাজনৈতিক খবর", "রাজনীতি"] },
    { slug: "sports", bn: "খেলাধুলার খবর", en: "Sports", aliases: ["খেলাধুলা", "খেলার খবর"] },
    { slug: "international", bn: "আন্তর্জাতিক সংবাদ", en: "International", aliases: ["আন্তর্জাতিক খবর"] },
    { slug: "national", bn: "সারাদেশে", en: "National", aliases: ["জাতীয় সংবাদ", "জাতীয় সংবাদ"] },
    { slug: "road-accidents", bn: "সড়ক দুর্ঘটনা", en: "Road Accidents", aliases: ["সড়ক দুর্ঘটনা"] },
    { slug: "suicide", bn: "আত্মহত্যা", en: "Suicide", aliases: [] },
    { slug: "public-suffering", bn: "জনদুর্ভোগ", en: "Public Issues", aliases: [] },
    { slug: "law", bn: "আইন-কানুন", en: "Law", aliases: ["আইন কানুন"] },
    { slug: "economy", bn: "অর্থনীতি", en: "Economy", aliases: [] },
    { slug: "social-media", bn: "সোশ্যাল মিডিয়া", en: "Social Media", aliases: ["সোশ্যাল মিডিয়া"] },
    { slug: "stories", bn: "গল্প", en: "Stories", aliases: [] },
    { slug: "poetry", bn: "কবিতা", en: "Poetry", aliases: [] },
    { slug: "education", bn: "শিক্ষা", en: "Education", aliases: [] },
    { slug: "health", bn: "স্বাস্থ্য ও চিকিৎসা", en: "Health", aliases: ["স্বাস্থ্য"] },
    { slug: "agriculture", bn: "কৃষি ও কৃষক", en: "Agriculture", aliases: ["কৃষি"] },
    { slug: "jobs", bn: "চাকরি ও নিয়োগ", en: "Jobs", aliases: ["চাকরি"] },
    { slug: "science-tech", bn: "বিজ্ঞান ও প্রযুক্তি", en: "Science & Technology", aliases: ["প্রযুক্তি"] },
    { slug: "environment", bn: "পরিবেশ ও জলবায়ু", en: "Environment & Climate", aliases: ["পরিবেশ"] },
    { slug: "crime", bn: "অপরাধ ও আইনশৃঙ্খলা", en: "Crime", aliases: ["অপরাধ"] },
    { slug: "expatriates", bn: "প্রবাসের সংবাদ", en: "Expatriate News", aliases: ["প্রবাসী সংবাদ"] },
    { slug: "religion-society", bn: "ধর্ম ও সমাজ", en: "Religion & Society", aliases: [] },
    { slug: "entertainment", bn: "বিনোদন", en: "Entertainment", aliases: [] },
    { slug: "investigative", bn: "অনুসন্ধানী প্রতিবেদন", en: "Investigations", aliases: ["অনুসন্ধানী সংবাদ"] },
    { slug: "opinion", bn: "মতামত ও সম্পাদকীয়", en: "Opinion & Editorial", aliases: ["মতামত", "সম্পাদকীয়"] }
  ];

  const normalize = value => String(value || "")
    .trim()
    .toLocaleLowerCase("bn-BD")
    .replace(/[\u200c\u200d]/g, "")
    .replace(/\s+/g, " ");

  function findCategory(slug) {
    return categories.find(item => item.slug === slug) || null;
  }

  function matchesCategory(newsCategory, slug) {
    if (!slug || slug === "latest") return true;
    const item = findCategory(slug);
    if (!item) return false;
    const value = normalize(newsCategory);
    return [item.bn, item.en, ...item.aliases].some(label => normalize(label) === value);
  }

  global.PORTAL_NEWS_CATEGORIES = Object.freeze(categories);
  global.PORTAL_CATEGORY_TOOLS = Object.freeze({ findCategory, matchesCategory });
})(window);
