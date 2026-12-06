# দৈনিক কাজের নথি — ২০২৬-১২-০৭

শাখা: prototype/newsroom-ui-dec-2026
রিপোজিটরি: shohelrana102/sotter-sondhane-news
অবস্থা: prototype branch-এ সংরক্ষিত; production deploy বা main branch merge করা হয়নি।

## আজ নিশ্চিত হওয়া ডিজাইন সিদ্ধান্ত

1. পাঠানো রেফারেন্স ছবিগুলো থেকে ধারণা নিয়ে নিজস্ব newsroom design তৈরি হবে; কোনো সংবাদমাধ্যমের হুবহু নকল নয়।
2. একই public reader website বাংলাদেশ ও আন্তর্জাতিক পাঠক ব্যবহার করবেন।
3. ভাষা বদলানোর দুটি স্পষ্ট নিয়ন্ত্রণ থাকবে: **বাংলা নিউজ করুন** এবং **Switch to English**। ভাষা বদলালে নেভিগেশন, বিভাগ, বাটন, পেজের UI-সহ পুরো সাইটের interface ভাষা বদলাবে। বাংলা ও ইংরেজি সংবাদ কনটেন্ট আলাদা অনুবাদ/সংস্করণ হিসেবে পরিচালিত হবে; অনুবাদ না থাকলে ভুলভাবে স্বয়ংক্রিয় অনুবাদ দেখানো হবে না।
4. পাঠক একই public website-এ লিখিত সংবাদ পড়বেন এবং লাইভ ভিডিও দেখবেন; আলাদা live-only public website হবে না।
5. ডিজাইন হবে international editorial newsroom style: বড় lead story, সংবাদ-ছবি, বহু-কলামের খবর, breaking/latest news, category navigation, video/live area; responsive mobile + desktop।

## আজকের প্রতিনিধি পরিচয় সংক্রান্ত সিদ্ধান্ত ও কোড

- প্রতিনিধি সংবাদ জমা দেওয়ার সময় নিজের নাম বা পদবি লিখবেন না।
- সার্ভার authenticated user ID দিয়ে active representative profile যাচাই করবে।
- server-side verified profile-এর full_name থেকে news.author এবং authenticated user ID থেকে news.reporter_id বসবে; browser/request body থেকে author নেওয়া যাবে না।
- প্রতিনিধি ফরমে নিবন্ধিত নাম ও পদবির read-only preview দেখানো হবে।
- প্রকাশিত সংবাদে “প্রতিবেদক” ও প্রতিনিধির পদবি দেখাতে হবে।

### আজকের কোড পরিবর্তন

- redesign/journalist.html: submission form-এর উপরে read-only byline preview যোগ করা হয়েছে; authenticated profile load হলে নিবন্ধিত নাম ও পদবি দেখাবে।
- functions/api/reporter-portal.js: বর্তমান কোড ইতিমধ্যে server-side profile থেকে author: profile.full_name এবং reporter_id: user.id insert করে। এটি অপরিবর্তিত রাখা হয়েছে; browser থেকে author গ্রহণ করা হয় না।
- redesign/FINAL-PRODUCT-PLAN-BN.md: স্বয়ংক্রিয় byline-এর নিয়ম ও নিরাপত্তা শর্ত যোগ করা হয়েছে।

## অবশিষ্ট যাচাই / পরবর্তী কাজ

1. public news card ও article detail-এ “প্রতিবেদক” এবং পদবি সঠিকভাবে দেখানো।
2. root/legacy representative dashboard এবং redesign dashboard—কোন route production-এ ব্যবহৃত হবে তা যাচাই করে একই নিয়ম রাখা।
3. language switch-এ সম্পূর্ণ UI translation ও persistence বাস্তবায়ন।
4. category navigation/filter-কে central category registry ও server allowlist-এর সঙ্গে এক করা।
5. live form ও actual streaming provider integration; provider/cost/security যাচাই ছাড়া চালু নয়।
6. mobile/desktop runtime, Supabase integration, auth/role security, RLS, upload, admin approval, social sharing regression tests।
7. সব পরীক্ষা শেষ ও অনুমোদিত না হওয়া পর্যন্ত main branch merge বা production deploy নয়।

## যাচাইয়ের সীমা

এই commit-গুলো branch-এ সংরক্ষণ; static code change মাত্র। এটি end-to-end browser test, Supabase live test, production deployment বা live streaming integration সম্পন্ন হওয়ার প্রমাণ নয়।
