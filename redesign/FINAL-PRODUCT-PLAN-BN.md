# চূড়ান্ত পোর্টাল পরিকল্পনা — সত্যের সন্ধানে সব সময়

**শাখা:** `prototype/newsroom-ui-dec-2026`  
**অবস্থা:** ডিজাইন ও বাস্তবায়নের নির্দেশনা; production-এ প্রকাশিত নয়।

এই নথি ব্যবহারকারীর সঙ্গে নিশ্চিত করা চূড়ান্ত কাঠামো সংরক্ষণ করে। পরবর্তী কোড পরিবর্তনের সময় এই নথি অনুসরণ করতে হবে।

## ১. পোর্টালের কাঠামো

তিনটি ব্যবহারকারী-অংশ থাকবে, কিন্তু দর্শকদের জন্য আলাদা লাইভ-টিভি ওয়েবসাইট থাকবে না।

1. **অ্যাডমিন প্যানেল** — সংবাদ, প্রতিনিধি, লাইভ, প্রকাশনা, সামাজিক মাধ্যমের সংযোগ ও নিয়ন্ত্রণ।
2. **প্রতিনিধি প্যানেল** — অনুমোদিত প্রতিনিধি লগইন করে লিখিত সংবাদ জমা দেবেন এবং লাইভ সম্প্রচার শুরু করবেন।
3. **দর্শক নিউজ পোর্টাল** — একটিমাত্র public website; লগইন ছাড়াই সংবাদ পড়া ও লাইভ দেখা যাবে। লিখিত সংবাদ ও লাইভ ভিডিও একই সাইটে থাকবে।

অ্যাডমিন ও প্রতিনিধি প্যানেল একই অভ্যন্তরীণ প্যানেল-অ্যাপের পৃথক role-based dashboard/route হতে পারে; অনুমতি অবশ্যই server-side যাচাই করতে হবে। আলাদা public live-TV domain/page তৈরি করা হবে না।

## ২. দর্শক ওয়েবসাইটের নেভিগেশন

শীর্ষে স্পষ্ট দুটি প্রধান প্রবেশপথ:
- **সংবাদ পড়ুন** — লিখিত সংবাদ ও বিভাগসমূহ।
- **লাইভ ভিডিও দেখুন** — একই ওয়েবসাইটের live section; আলাদা ওয়েবসাইট নয়।

শীর্ষে বাংলা/English ভাষা পরিবর্তন থাকবে। দুই ভাষায় একই layout ও visual design থাকবে; শুধু লেখা/কনটেন্টের ভাষা বদলাবে।

### সংবাদ ক্যাটাগরি
প্রতিটি ক্যাটাগরি ক্লিক করলে ঐ ক্যাটাগরির সংবাদ তালিকা/আর্কাইভ খুলবে। মোবাইলে সহজে স্ক্রলযোগ্য category navigation এবং সার্চ থাকবে।

মূল ক্যাটাগরি:
- সর্বশেষ সংবাদ
- রাজনৈতিক সংবাদ
- খেলাধুলার খবর
- আন্তর্জাতিক সংবাদ
- সারাদেশে
- সড়ক দুর্ঘটনা
- আত্মহত্যা
- জনদুর্ভোগ
- আইন-কানুন
- অর্থনীতি
- সোশ্যাল মিডিয়া
- গল্প
- কবিতা

সম্প্রসারিত বিভাগ (প্রয়োজনে):
- শিক্ষা, স্বাস্থ্য ও চিকিৎসা, কৃষি, চাকরি ও নিয়োগ, বিজ্ঞান ও প্রযুক্তি, পরিবেশ ও জলবায়ু, অপরাধ ও আইনশৃঙ্খলা, প্রবাসের সংবাদ, ধর্ম ও সমাজ, বিনোদন, অনুসন্ধানী প্রতিবেদন, মতামত ও সম্পাদকীয়।

প্রতিনিধির submission form-এ নির্বাচিত category এবং public site-এর category slug একই কেন্দ্রীয় allowlist থেকে আসবে। অনুমোদিত সংবাদ স্বয়ংক্রিয়ভাবে নির্বাচিত বিভাগে দেখাবে।

## ২.১ প্রতিনিধি পরিচয় স্বয়ংক্রিয়ভাবে যুক্ত হওয়া

- প্রতিনিধি সংবাদ জমা দেওয়ার ফরমে নিজের নাম বা পদবি লিখবেন না।
- লগইন করা Supabase user ID দিয়ে server-side-এ সক্রিয় প্রতিনিধি profile খুঁজে নিতে হবে।
- সংবাদ insert করার সময় author, reporter_id এবং প্রয়োজনীয় contact metadata কেবল সেই verified profile থেকে নিতে হবে; request body-তে পাঠানো author/name কখনো বিশ্বাস করা যাবে না।
- প্রতিনিধি ফরমে read-only পরিচয়-প্রিভিউ দেখানো হবে: নিবন্ধিত পূর্ণ নাম ও পদবি।
- প্রকাশিত সংবাদে “প্রতিবেদক: [নিবন্ধিত নাম]” এবং পদবি দেখানো হবে; অ্যাডমিন অনুমোদনের পরই public byline দৃশ্যমান হবে।
- অ্যাডমিন profile-এর নাম/পদবি সংশোধন করলে পরবর্তী জমা ও display-এর জন্য canonical profile-ই ব্যবহার হবে। পুরোনো সংবাদে byline পরিবর্তন হবে কি না, তা editorial audit trail রেখে নিয়ন্ত্রণ করতে হবে।

## ৩. লিখিত সংবাদ ও সামাজিক প্রকাশনা

- লিখিত সংবাদ প্রকাশের পর ওয়েবসাইটে পূর্ণ সংবাদ থাকবে।
- Facebook-এর জন্য headline, photo, short description ও article link-সহ post তৈরি হবে।
- ব্যক্তিগত Facebook profile-এ user-confirmed/manual share; official API দিয়ে personal profile-এ নির্ভরযোগ্য auto-post ধরে নেওয়া যাবে না।
- Facebook Page-এ auto-publish কেবল Page OAuth, Meta permissions ও server-side token setup সম্পন্ন হলে।
- YouTube-এ লিখিত সংবাদ/ছবি একা upload করা হবে না; প্রকৃত ভিডিও থাকলেই video upload/live হবে।
- Facebook link preview-এর জন্য প্রতিটি article-এ সঠিক Open Graph title, description, image ও canonical URL লাগবে।
- social posting কেবল সংবাদ website-এ approved/published হওয়ার পর হবে; duplicate prevention ও per-platform status/log থাকবে।

## ৪. লাইভ সম্প্রচার

প্রতিনিধি প্যানেলের **ভিডিও লাইভ** action থেকে একই নিউজ পোর্টালের live section-এ এবং সংযুক্ত Facebook/YouTube destination-এ একই live programme পাঠানোর ব্যবস্থা হবে। আলাদা live-TV website হবে না।

### লাইভ শুরু করার বাধ্যতামূলক ফরম
- পূর্ণ সংবাদ শিরোনাম
- সংক্ষিপ্ত বিবরণ
- প্রতিনিধির নাম (authenticated account থেকে; নিজে বদলাতে পারবেন না)
- ঘটনাস্থল
- সংবাদ বিভাগ
- দেশীয়/আন্তর্জাতিক নির্বাচন
- আন্তর্জাতিক হলে উৎসের নাম ও মূল URL বাধ্যতামূলক
- নীতিমালা ও সম্মতির checkbox

সমস্ত required field এবং checkbox পূরণ না হলে server live session তৈরি/শুরু করতে দেবে না। শুধু browser-side validation যথেষ্ট নয়।

### সম্প্রচার ও অ্যাডমিন নিয়ন্ত্রণ
- অনুমোদিত ও সক্রিয় প্রতিনিধি নিজের authenticated account থেকে লাইভ শুরু করতে পারবেন।
- লাইভ status, representative, title, location, start/end time, destinations এবং errors অ্যাডমিন dashboard-এ দেখা যাবে।
- অ্যাডমিন লাইভ বন্ধ/terminate করতে পারবেন; action server-side permission দিয়ে সুরক্ষিত হবে।
- একাধিক destination-এ stream পাঠানো provider-এর simulcast/RTMP capability এবং Meta/YouTube account eligibility-এর ওপর নির্ভর করবে।
- YouTube ও Facebook-এ OAuth/stream key নিরাপদ server-side storage-এ থাকবে; browser, repository বা public config-এ secret রাখা যাবে না।
- Stream provider, bandwidth, storage, simultaneous destinations ও platform limits যাচাই করে খরচ অনুমোদনের আগে live service production-এ চালু করা যাবে না।

## ৫. লাইভ শেষ হওয়ার পর ভিডিওর ২৪ ঘণ্টার নিয়ম

- লাইভ শেষ হলে portal-hosted playback/recording সর্বোচ্চ ২৪ ঘণ্টা পর্যন্ত থাকবে।
- নির্ধারিত সময় পেরোলে portal storage থেকে video object স্বয়ংক্রিয়ভাবে delete হবে; এটি নির্ভরযোগ্য server-side scheduled deletion হবে, browser timer নয়।
- Facebook ও YouTube-এ সফলভাবে সংরক্ষিত কপি তাদের নিজ নিজ প্ল্যাটফর্মে থাকবে; portal cleanup সেগুলো delete করবে না।
- Portal database-এ ভিডিও ফাইল নয়, প্রয়োজনীয় metadata/audit log রাখা যাবে: session ID, representative ID, title, category, location, start/end timestamps, deletion timestamp, destination URLs ও publish status।
- Facebook/YouTube-এ কপি সফল হয়েছে বলে নিশ্চিত না হলে admin-কে সতর্ক করতে হবে; social copy না থাকলে সেটি গোপন করে সফল বলা যাবে না।
- ব্যবহারকারী-নির্ধারিত ২৪ ঘণ্টার deletion policy আইনগত hold/প্রমাণ সংরক্ষণ-সংক্রান্ত বাধ্যবাধকতার সঙ্গে সংঘাতে এলে, কেবল প্রয়োজনীয় সীমিত তথ্য/কপি আইনসম্মতভাবে সংরক্ষণের জন্য আলাদা admin/legal hold প্রক্রিয়া প্রয়োজন। কোনো গোপন backup রাখা যাবে না।

## ৬. নিরাপত্তা ও সম্পাদকীয় নীতি

- public readers-এর জন্য login বাধ্যতামূলক নয়।
- প্রতিনিধি account কেবল admin invite/approval দিয়ে।
- admin/reporter permissions server-side যাচাই; Supabase service-role key কখনো client-এ নয়।
- pending, rejected বা held news public হবে না।
- লাইভে AI risk signal দিতে পারে, কিন্তু একা সত্য-মিথ্যার চূড়ান্ত সিদ্ধান্ত বা শাস্তি দেবে না; গুরুতর তাৎক্ষণিক ঝুঁকিতে human review।
- সাংবাদিকের নিরাপত্তা ও source privacy-র বাস্তব সীমাবদ্ধতা স্পষ্টভাবে জানাতে হবে; absolute anonymity/legal guarantee নয়।

## ৭. বাস্তবায়ন ধাপ ও production guardrails

1. Public newsroom navigation, categories, search ও live section UI সম্পন্ন করা।
2. Existing Supabase public feed/auth/admin/reporter APIs-এর সঙ্গে route-by-route integration ও regression tests।
3. Live consent form, authenticated session creation, streaming provider integration ও admin controls।
4. Meta/YouTube OAuth, simulcast, recording publication status এবং destination monitoring।
5. ২৪ ঘণ্টার server-side deletion job, retry/failure alert, audit metadata ও tests।
6. Mobile/desktop, access-control, RLS, upload limits, duplicate submissions, deletion lifecycle ও social failure পরীক্ষা।
7. সব পরীক্ষা পাসের পরেই production deploy।

কোনো Supabase production schema/RLS change, paid streaming service activation, OAuth credential, বা existing production behaviour-এ ঝুঁকিপূর্ণ পরিবর্তনের আগে ব্যবহারকারীর অনুমোদন নিতে হবে। এই prototype branch-এর static validation-কে end-to-end integration test বা production readiness বলা যাবে না।
