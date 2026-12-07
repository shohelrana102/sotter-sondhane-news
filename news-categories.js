// Shared category taxonomy for the public site, admin dashboard and representative portal.
(function (global) {
  const groups = [
  {
    "title": "জাতীয় ও স্থানীয় সংবাদ",
    "items": [
      "জাতীয় সংবাদ",
      "সারাদেশে",
      "বিভাগীয় সংবাদ",
      "জেলা সংবাদ",
      "উপজেলা সংবাদ",
      "গ্রামবাংলার সংবাদ",
      "জনদুর্ভোগ",
      "উন্নয়ন ও অবকাঠামো"
    ]
  },
  {
    "title": "রাজনীতি ও প্রশাসন",
    "items": [
      "রাজনৈতিক খবর",
      "সরকার ও প্রশাসন",
      "নির্বাচন",
      "সংসদ",
      "রাজনৈতিক দল",
      "স্থানীয় সরকার",
      "কূটনীতি"
    ]
  },
  {
    "title": "আন্তর্জাতিক সংবাদ",
    "items": [
      "আন্তর্জাতিক খবর",
      "বিশ্ব রাজনীতি",
      "যুদ্ধ ও সংঘাত",
      "আন্তর্জাতিক সম্পর্ক",
      "জাতিসংঘ",
      "প্রবাসী সংবাদ",
      "বিশ্বের বিভিন্ন দেশের খবর"
    ]
  },
  {
    "title": "অপরাধ, আইন ও নিরাপত্তা",
    "items": [
      "অপরাধ",
      "দুর্নীতি",
      "আইন-কানুন",
      "আদালত",
      "মানবাধিকার",
      "পুলিশ ও আইনশৃঙ্খলা",
      "সাইবার অপরাধ",
      "সাংবাদিক নির্যাতন ও হয়রানি"
    ]
  },
  {
    "title": "দুর্ঘটনা ও দুর্যোগ",
    "items": [
      "সড়ক দুর্ঘটনা",
      "অগ্নিকাণ্ড",
      "নৌ ও রেল দুর্ঘটনা",
      "প্রাকৃতিক দুর্যোগ",
      "বন্যা ও ঘূর্ণিঝড়",
      "ভূমিকম্প",
      "উদ্ধার ও ত্রাণ"
    ]
  },
  {
    "title": "অর্থনীতি ও ব্যবসা",
    "items": [
      "অর্থনীতি",
      "ব্যবসা-বাণিজ্য",
      "ব্যাংক ও আর্থিক খাত",
      "শেয়ারবাজার",
      "কৃষি অর্থনীতি",
      "দ্রব্যমূল্য",
      "চাকরি ও কর্মসংস্থান"
    ]
  },
  {
    "title": "শিক্ষা ও প্রযুক্তি",
    "items": [
      "শিক্ষা",
      "পরীক্ষা ও ফলাফল",
      "উচ্চশিক্ষা",
      "বিজ্ঞান",
      "প্রযুক্তি",
      "তথ্যপ্রযুক্তি",
      "কৃত্রিম বুদ্ধিমত্তা"
    ]
  },
  {
    "title": "স্বাস্থ্য ও পরিবেশ",
    "items": [
      "স্বাস্থ্য",
      "চিকিৎসা",
      "জনস্বাস্থ্য",
      "পরিবেশ",
      "জলবায়ু পরিবর্তন",
      "নদী ও পানি",
      "প্রাণী ও জীববৈচিত্র্য"
    ]
  },
  {
    "title": "সমাজ ও মানবিক সংবাদ",
    "items": [
      "মানবিক সংবাদ",
      "অসহায় মানুষের কথা",
      "নারী ও শিশু",
      "শিশু অধিকার",
      "সামাজিক সমস্যা",
      "নিখোঁজ সংবাদ",
      "আত্মহত্যা",
      "সফলতার গল্প"
    ]
  },
  {
    "title": "খেলাধুলা ও বিনোদন",
    "items": [
      "খেলাধুলার খবর",
      "ক্রিকেট",
      "ফুটবল",
      "অন্যান্য খেলা",
      "বিনোদন",
      "চলচ্চিত্র",
      "সংস্কৃতি",
      "তারকাদের সংবাদ"
    ]
  },
  {
    "title": "ধর্ম, সাহিত্য ও মতামত",
    "items": [
      "ধর্মীয় সংবাদ",
      "ইসলামিক সংবাদ",
      "সাহিত্য",
      "গল্প",
      "কবিতা",
      "মতামত",
      "সম্পাদকীয়",
      "কলাম"
    ]
  },
  {
    "title": "ডিজিটাল ও বিশেষ আয়োজন",
    "items": [
      "সোশ্যাল মিডিয়া",
      "অনুসন্ধানী প্রতিবেদন",
      "বিশেষ প্রতিবেদন",
      "ফ্যাক্ট চেক",
      "সাক্ষাৎকার",
      "ভিডিও সংবাদ",
      "সরাসরি সম্প্রচার",
      "পাঠকের মতামত"
    ]
  }
];
  const values = [...new Set(groups.flatMap(group => group.items))];
  function populateNewsCategorySelect(select, placeholder = "ক্যাটাগরি নির্বাচন করুন", includeAll = false) {
    if (!select) return;
    const current = select.value;
    select.replaceChildren();
    const first = document.createElement("option");
    first.value = "";
    first.textContent = includeAll ? "সব ক্যাটাগরি" : placeholder;
    select.appendChild(first);
    for (const group of groups) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.title;
      for (const value of group.items) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        optgroup.appendChild(option);
      }
      select.appendChild(optgroup);
    }
    if (current && values.includes(current)) select.value = current;
  }
  global.PORTAL_NEWS_CATEGORY_GROUPS = groups;
  global.PORTAL_NEWS_CATEGORY_VALUES = values;
  global.populateNewsCategorySelect = populateNewsCategorySelect;
})(window);
