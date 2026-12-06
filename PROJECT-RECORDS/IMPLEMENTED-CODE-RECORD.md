# IMPLEMENTED CODE RECORD — বাস্তব কোড পরিবর্তনের তালিকা

প্রকল্প: **সত্যের সন্ধানে সব সময়**  
শাখা: `integration/modern-safety-live`

এই নথিতে কেবল এই শাখায় বাস্তবে লেখা/সংশোধন করা কোডের পথ ও উদ্দেশ্য লেখা হবে। এটি production-এ প্রকাশিত হয়েছে—এমন প্রমাণ নয়। প্রতিটি কাজের পরীক্ষার অবস্থা `TEST-RESULTS-AND-VALIDATION.md`-এ দেখুন।

## 2026-12-07 — পূর্ববর্তী কোড পর্যালোচনা ও সংশোধন

### প্রতিনিধি আবেদন: সংবাদ সংগ্রহের এলাকা
- `reporter.html` — বাধ্যতামূলক `news_collection_area` ইনপুট যোগ; আবেদন API-তে পাঠানো।
- `functions/api/submit-reporter-application.js` — সার্ভারে ঘরটি যাচাই ও আবেদন রেকর্ডে সংরক্ষণ।
- `functions/api/approve-reporter.js` — অনুমোদনের সময় তথ্যটি Auth metadata ও প্রতিনিধি প্রোফাইলে কপি।
- `functions/api/reporter-portal.js` — প্রোফাইল API-তে ক্ষেত্রটি ফেরত।
- `admin.js` — আবেদন ও সক্রিয় প্রতিনিধি তালিকায় ক্ষেত্রটি দেখানো।
- `reporter-dashboard.html` — প্রতিনিধির নিজের পোর্টালে ক্ষেত্রটি দেখানো।
- `migrations/20261207_add_news_collection_area.sql` — প্রয়োজনীয় DB column যোগের SQL draft। **এটি Supabase-এ চালানো হয়নি।**

### SEO সংবাদ URL ও sitemap
- `functions/news/[id].js` — `news.id` bigint/identity হওয়ায় UUID-সদৃশ ID validation বদলে positive 64-bit integer validation।
- `functions/sitemap.xml.js` — একই numeric ID validation; ফলে valid numeric news ID sitemap-এ বাদ পড়বে না।

### Live API-এর নিরাপদ state transition
- `functions/api/live-video.js`:
  - পুরোনো ended session-এর expiry অনুপস্থিত/অবৈধ হলে public API আর সেটি অনির্দিষ্টকাল দেখায় না।
  - End action শুধু সক্রিয় session-এ প্রয়োগ হয়; আগেই শেষ হলে 409 ফেরায়, end time/24-hour timer বারবার reset হয় না।
  - একই single-session slot-এ আরেকটি active live থাকলে নতুন start overwrite করে না; 409 ফেরায়।

### SQL migration formatting
- `migrations/20261124_fix_application_delete_and_news_category.sql` — SQL statement-এর মাঝখানে literal `\\n` text ছিল; প্রকৃত line break দিয়ে ঠিক করা হয়েছে।

## সীমাবদ্ধতা ও সতর্কতা
- সব পরিবর্তন শুধু integration branch-এ।
- Supabase migration প্রয়োগ, production deploy বা main merge করা হয়নি।
- নতুন collection-area field ব্যবহার করতে হলে মালিকের অনুমতির পর `migrations/20261207_add_news_collection_area.sql` Supabase-এ চালাতে হবে।
- Live API এখনো legacy single-session এবং admin-only ব্যবস্থা; representative self-start, multiple concurrent sessions, full Live Control Center বা Facebook+YouTube multistreaming এখনো বাস্তবায়িত নয়।
- Runtime/preview integration test চালানো হয়নি; তাই কোনো সংশোধনকে functional PASS বলা হচ্ছে না।
