# আজকের সিদ্ধান্ত ও কাজের ধারাবাহিকতা

প্রকল্প: **সত্যের সন্ধানে সব সময়**
শাখা: integration/modern-safety-live
উদ্দেশ্য: পরবর্তী সেশনে যেন আজকের সিদ্ধান্ত, সীমাবদ্ধতা ও অসমাপ্ত কাজ ভুলে না যায়।

> এই নথি পরিকল্পনা/গ্রহণযোগ্যতার শর্তের রেকর্ড। কোনো ফিচারকে বাস্তবে সম্পন্ন বলা হচ্ছে না, যদি না সংশ্লিষ্ট কোড লেখা, পরীক্ষা এবং ফলাফল নথিভুক্ত হয়।

## আজ নিশ্চিত করা সিদ্ধান্ত

### লাইভ সম্প্রচার
1. সক্রিয় ও অনুমোদিত প্রতিনিধি নিজের প্রতিনিধি পোর্টাল থেকে অ্যাডমিনের পূর্বানুমোদন ছাড়াই লাইভ শুরু করতে পারবেন।
2. অ্যাডমিন প্যানেল থেকেও অ্যাডমিন নিজে লাইভ শুরু করতে পারবেন।
3. লক্ষ্য: একই সম্প্রচার Facebook-এর অফিসিয়াল Page, অফিসিয়াল YouTube channel এবং নিউজ পোর্টালের দর্শক-প্লেয়ারে দেখা যাবে। একটি YouTube embed-কে Facebook+YouTube-এ একযোগে সম্প্রচার বলে দাবি করা যাবে না।
4. একাধিক প্রতিনিধি একই সময়ে আলাদা লাইভ করতে পারবেন—আর্কিটেকচার ও পরীক্ষা তা সমর্থন করলে।
5. লাইভ শুরু করার অধিকার এবং লিখিত সংবাদ প্রকাশের অধিকার আলাদা থাকবে।
6. প্রতিনিধি নিজের শুরু করা লাইভ সেশনই বন্ধ করতে পারবেন। অন্য প্রতিনিধির লাইভ বন্ধ/থামানো/নিয়ন্ত্রণ করা যাবে না।
7. অ্যাডমিন যেকোনো প্রতিনিধির লাইভ বন্ধ করতে পারবেন।
8. এই অধিকারগুলো অবশ্যই সার্ভারে যাচাই হবে। শুধু ব্রাউজারে বোতাম লুকিয়ে নিরাপত্তা নিশ্চিত হয়েছে বলা যাবে না।
9. অ্যাডমিন প্যানেলের Live Control Center-এ সব চলমান/শেষ হওয়া সেশন, শুরু করা প্রতিনিধি/অ্যাডমিন, শিরোনাম, session ID, শুরুর সময়, সময়কাল, অবস্থা, পোর্টালে দৃশ্যমানতা এবং প্রতিটি গন্তব্যের প্রকৃত অবস্থা দেখতে পারবেন।
10. অ্যাডমিন যেকোনো সেশন বন্ধ, পোর্টালে দেখানো/লুকানো, featured/ক্রম নির্ধারণ, প্রতিনিধির লাইভ অনুমতি আলাদাভাবে চালু/বন্ধ এবং প্রতিনিধিদের নতুন লাইভ শুরু সাময়িকভাবে globally pause/resume করতে পারবেন।
11. অ্যাডমিনের নিয়ন্ত্রণ লাইভের পূর্বানুমোদন নয়; এটি পর্যবেক্ষণ ও moderation।
12. কে শুরু/বন্ধ/অনুমতি বদল/দৃশ্যমানতা বদল করেছেন—actor, role, session, timestamp ও platform error/result সহ audit log রাখতে হবে।
13. লাইভ শেষ হলে প্রকৃত end time থেকে ২৪ ঘণ্টা পোর্টালে player/embed থাকবে; এরপর শুধু পোর্টাল থেকে স্বয়ংক্রিয়ভাবে সরবে। Facebook/YouTube-এর মূল রেকর্ডিং, প্রকাশিত লেখা, ছবি বা অন্য কনটেন্ট মুছবে না।

### লিখিত সংবাদ
- প্রতিনিধির জমা দেওয়া প্রতিটি লিখিত সংবাদ Pending থাকবে।
- অ্যাডমিন স্পষ্টভাবে যাচাই করে অনুমোদন না দেওয়া পর্যন্ত জনসাধারণের জন্য প্রকাশ হবে না।
- Live permission কখনোই লিখিত সংবাদ স্বয়ংক্রিয়ভাবে প্রকাশের অনুমতি নয়।

### বিনামূল্যে শুরু
- প্রথম পর্যায়ে কোনো paid subscription, paid multistream relay বা recurring paid service চালু করা যাবে না।
- বিনামূল্যের workflow আগে যাচাই করা হবে: OBS Studio-ভিত্তিক computer workflow এবং platform-supported live destinations; পোর্টালে YouTube embed ব্যবহার করলে সেটিকে YouTube stream-এর embed বলেই বর্ণনা করতে হবে।
- একাধিক remote প্রতিনিধি থেকে browser-এর এক ক্লিকে Facebook+YouTube+portal-এ একই সঙ্গে সম্প্রচার বিনামূল্যে সম্ভব—এমন দাবি যাচাই ছাড়া করা যাবে না।
- ভবিষ্যতে paid provider/hosting/relay দরকার হলে খরচ ও সুবিধা জানিয়ে মালিকের স্পষ্ট অনুমতি নিতে হবে। অনুমতি ছাড়া trial-to-paid বা subscription চালু করা যাবে না।
- ব্যবহারকারীর internet/data খরচ আলাদা; সেটিকে service subscription-এর সঙ্গে গুলিয়ে ফেলা যাবে না।

### অফিসিয়াল সামাজিক লিংক
- Facebook profile: https://www.facebook.com/profile.php?id=61596431916430
- Facebook Page: https://www.facebook.com/profile.php?id=61596725588111
- YouTube channel: https://www.youtube.com/channel/UCs1PzF4f_CL2UGub-b8YksA
- ফুটারে unobtrusive social links রাখা হবে; masthead অযথা ভিড় করা যাবে না।

## নিরাপত্তা ও প্রকাশের নিয়ম
- সব কাজ integration branch-এ; production/main branch-এ merge বা deploy নয়, যতক্ষণ না মালিক স্পষ্ট অনুমতি দেন।
- Supabase migration প্রয়োগ নয়, যতক্ষণ না মালিক স্পষ্ট অনুমতি দেন।
- service-role key, OAuth token, Facebook/Google password, stream key বা অন্য secret public repository/client code-এ রাখা যাবে না।
- বিদ্যমান admin login, representative login, news submission/approval, image upload/storage, duplicate protection, RLS ও account controls অক্ষত রাখতে হবে।

## পরীক্ষার গ্রহণযোগ্যতা
- প্রতিনিধি A নিজের লাইভ বন্ধ করতে পারবেন।
- অ্যাডমিন প্রতিনিধি A বা B—যেকোনো লাইভ বন্ধ করতে পারবেন।
- প্রতিনিধি A সরাসরি API request করেও প্রতিনিধি B-এর লাইভ বন্ধ করতে পারবেন না।
- লিখিত সংবাদ admin approval ছাড়া public হবে না।
- একাধিক concurrent session হলে dashboard সঠিকভাবে আলাদা করে দেখাবে।
- ২৪ ঘণ্টা শেষে portal embed সরবে, কিন্তু external recording ও unrelated news/media থাকবে।
- Facebook/YouTube/website status প্রকৃত provider response থেকে দেখাতে হবে; ব্যর্থতা লুকানো যাবে না।
- mobile/desktop এবং Bangla/English-এ পরীক্ষা করতে হবে।

## বাস্তবায়নের অবস্থা — সর্বশেষ নিশ্চিত রেকর্ড
- index.html-এর public footer-এ Facebook profile ও YouTube link যোগ করা হয়েছে integration branch-এ।
- Commit: 044b8b5ed0076ffdc3903114a5a91771ec78618a.
- PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md-এ পূর্ণ live/admin/ownership/24-hour এবং free-first শর্ত সংরক্ষিত।
- এই নথি requirements record; কোড সম্পন্ন হওয়ার প্রমাণ নয়।
- Representative self-start, admin self-start, multistream, concurrent sessions, full Live Control Center, owner-only stop authorization, audit log, এবং 24-hour expiry—এসবকে বাস্তবায়িত বলা যাবে না যতক্ষণ না কোড লেখা ও পরীক্ষা হয়।
- বর্তমান inspected functions/api/live-video.js ছিল admin-only single featured stream; পূর্ণ চাহিদা পূরণ করে না। API/DB architecture পুনরায় inspect করে নিরাপদে ধাপে ধাপে বদলাতে হবে।

## পরবর্তী কাজের ক্রম
1. integration branch-এর বর্তমান tree ও API routes পুনরায় inspect করা।
2. live endpoint, reporter authorization, admin authorization এবং SQL schema-র সামঞ্জস্য যাচাই।
3. multi-session schema ও audit log-এর migration draft তৈরি (Supabase-এ প্রয়োগ নয়)।
4. server-side start/stop permission ও session ownership implementation।
5. representative portal ও admin Live Control Center UI।
6. provider/OBS integration-এর free-first proof-of-concept; বাস্তব destination test ছাড়া multistream সম্পন্ন দাবি নয়।
7. unit/integration/security tests এবং ফলাফল এই নথিতে update।
8. owner review ও explicit approval-এর পরই production release বিবেচনা।


## 2026-12-07 — পূর্ববর্তী কোড পর্যালোচনা ও সংশোধন
- প্রতিনিধি আবেদনপত্রে বাধ্যতামূলক সংবাদ সংগ্রহের এলাকা field যুক্ত করে form, submission API, approval API, admin list এবং representative profile-এ সংযুক্ত করা হয়েছে।
- `news.id` ডাটাবেসে bigint হওয়ার সঙ্গে article route ও sitemap-এর ID validation মিলিয়ে সংশোধন করা হয়েছে; আগের UUID-সদৃশ validation সংখ্যাসূচক সংবাদ ID-কে ভুলভাবে বাদ দিত।
- Live API-তে ended session-এর invalid/missing expiry, repeated end এবং active session overwrite-এর ঝুঁকি কমানোর guard যোগ করা হয়েছে।
- একটি SQL migration ফাইলে literal `\\n` formatting ত্রুটি ঠিক করা হয়েছে।
- বিস্তারিত কোড-রেকর্ড: [IMPLEMENTED-CODE-RECORD.md](IMPLEMENTED-CODE-RECORD.md)।
- পরীক্ষার অবস্থা: static source review করা হয়েছে; runtime test এখনো BLOCKED। নতুন collection-area migration draft Supabase-এ চালানো হয়নি।


## 2026-12-07 — নতুন প্রতিনিধি সংবাদ ও লাইভ নির্দেশনা
- বাংলাদেশের বাইরের দেশের সংবাদে প্রতিনিধি ফরমে সূত্রের নাম বাধ্যতামূলক করা হয়েছে; সূত্র URL ঐচ্ছিক কিন্তু সমর্থিত। সংবাদ-দেশ ও সূত্র public article-এও দেখানো হবে।
- পেস্ট/ড্রপ signal এবং পোর্টালের সাম্প্রতিক সংবাদে exact/high-overlap match পেলে সংবাদ auto-publish হবে না; red warning সহ pending admin review-তে থাকবে।
- কপি শনাক্তকরণ সব ইন্টারনেট সাইটের plagiarism scan নয়; এটি paste/drop signal ও portal-internal comparison। অ্যাডমিনকে উৎস ও মৌলিকতা যাচাই করতে হবে।
- একাধিক প্রতিনিধি একই সময়ে লাইভ এবং বাধ্যতামূলক title/location/short description নতুন requirement হিসেবে live spec-এ যুক্ত হয়েছে; বর্তমান live backend এখনো single-session, তাই এটি বাস্তবায়িত নয়।
- SQL migration draft Supabase-এ চালানো হয়নি।

## 2026-12-07 — Concurrent Live implementation draft
- একাধিক স্বাধীন লাইভ সেশনের জন্য SQL migration, secure API, প্রতিনিধি live form, admin Live Control Center এবং public homepage multi-session rendering integration branch-এ যোগ করা হয়েছে।
- প্রতিনিধি নিজের লাইভ বন্ধ করতে পারবেন; অ্যাডমিন যেকোনো লাইভ বন্ধ/লুকাতে পারবেন। Global representative-live pause এবং per-representative live permission আছে।
- JavaScript syntax parse ও static source checks সফল। Supabase migration, authenticated API security tests, concurrency tests এবং real browser/platform tests বাকি।
- এটি এখনো public URL/YouTube/Facebook embed registration; ফোনের ক্যামেরা থেকে সরাসরি streaming start বা FB+YouTube automatic multistream নয়।