# PROJECT RECORDS — ফাইল খুঁজে পাওয়ার নির্দেশিকা

প্রকল্প: **সত্যের সন্ধানে সব সময়**  
Repository: `shohelrana102/sotter-sondhane-news`  
বর্তমান কাজের শাখা: `integration/modern-safety-live`

## নতুন ডেভেলপার কোথা থেকে শুরু করবেন
প্রথমে এক জায়গায় সাজানো সব পরিকল্পনা, কোড-রেকর্ড ও পরীক্ষার নথি দেখতে **[PROJECT-RECORDS ফোল্ডার খুলুন](./PROJECT-RECORDS/)**।

### প্রধান নথি
1. [সর্বশেষ সিদ্ধান্ত ও কাজের অবস্থা](./PROJECT-RECORDS/PLAN-TODAYS-DECISIONS-AND-IMPLEMENTATION-STATUS.md)
2. [পুরো পোর্টালের মাস্টার পরিকল্পনা](./PROJECT-RECORDS/PLAN-PORTAL-MASTER-PLAN.md)
3. [লাইভ ও সামাজিক মাধ্যমের শর্ত](./PROJECT-RECORDS/PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md)
4. [পরীক্ষার ফলাফল — PASS/FAIL/BLOCKED](./PROJECT-RECORDS/TEST-RESULTS-AND-VALIDATION.md)
5. [বাস্তব কোড পরিবর্তনের রেকর্ড](./PROJECT-RECORDS/IMPLEMENTED-CODE-RECORD.md)
5. [পরীক্ষামূলক কোড ও prototype-এর নিয়ম](./PROJECT-RECORDS/EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE.md)
6. [ফাইল সংরক্ষণ ও নামকরণের নির্দেশিকা](./PROJECT-RECORDS/REPOSITORY-FILE-GUIDE.md)

## আসল কোড কোথায়?
ওয়েবসাইটের source code repository-র root directory এবং `functions/`, `migrations/` ইত্যাদি ফোল্ডারে আছে। `PROJECT-RECORDS`-এ পরিকল্পনা ও কাজের রেকর্ড রাখা হয়; এটি source code-এর বিকল্প নয়।

## কাজের নিরাপত্তা
- কাজ শুরুর আগে branch ও বর্তমান code পরীক্ষা করুন।
- `main`/production-এ merge বা deploy এবং Supabase migration চালাতে মালিকের স্পষ্ট অনুমতি লাগবে।
- password, service-role key, OAuth token, stream key বা অন্য secret repository-তে লিখবেন না।
- পরীক্ষা না চালিয়ে TEST নথিতে PASS লিখবেন না।
