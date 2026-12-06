# PROJECT RECORDS — ফাইল খুঁজে পাওয়ার নির্দেশিকা

প্রকল্প: **সত্যের সন্ধানে সব সময়**  
Repository: `shohelrana102/sotter-sondhane-news`  
বর্তমান কাজের শাখা: `integration/modern-safety-live`

## নতুন ডেভেলপার কোথা থেকে শুরু করবেন
প্রথমে এই ফোল্ডারের ফাইলগুলো পড়ুন: **[PROJECT-RECORDS ফোল্ডার খুলুন](./PROJECT-RECORDS/)**

### প্রধান নথি
1. [PLAN-TODAYS-DECISIONS-AND-IMPLEMENTATION-STATUS.md](./PROJECT-RECORDS/PLAN-TODAYS-DECISIONS-AND-IMPLEMENTATION-STATUS.md) — সর্বশেষ সিদ্ধান্ত, কাজের অবস্থা ও পরবর্তী কাজ।
2. [PLAN-PORTAL-MASTER-PLAN.md](./PROJECT-RECORDS/PLAN-PORTAL-MASTER-PLAN.md) — পুরো নিউজ পোর্টালের মাস্টার পরিকল্পনা।
3. [PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md](./PROJECT-RECORDS/PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md) — লাইভ সম্প্রচার ও সামাজিক মাধ্যমের বিস্তারিত শর্ত।
4. [TEST-RESULTS-AND-VALIDATION.md](./PROJECT-RECORDS/TEST-RESULTS-AND-VALIDATION.md) — বাস্তবে চালানো পরীক্ষার PASS/FAIL/BLOCKED ফল।
5. [IMPLEMENTED-CODE-RECORD.md](./IMPLEMENTED-CODE-RECORD.md) — বাস্তবে কোন কোড ফাইলে কী পরিবর্তন হয়েছে তার সূচি।
6. [EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE.md](./PROJECT-RECORDS/EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE.md) — পরীক্ষামূলক কোড কোথায়/কীভাবে রাখতে হবে।
7. [REPOSITORY-FILE-GUIDE.md](./PROJECT-RECORDS/REPOSITORY-FILE-GUIDE.md) — ফাইলের নামকরণ ও সংরক্ষণের নিয়ম।

## কোড কোথায়?
ওয়েবসাইটের আসল source code root directory-তে এবং `functions/`, `migrations/` ইত্যাদি ফোল্ডারে আছে। পরিকল্পনার নথিকে source code মনে করবেন না। পরীক্ষামূলক কোডের নামে `EXPERIMENTAL-` prefix ব্যবহার করুন।

## গুরুত্বপূর্ণ নিরাপত্তা
- কাজের আগে branch ও বর্তমান code পরীক্ষা করুন।
- `main`/production-এ merge বা deploy এবং Supabase migration চালাতে মালিকের স্পষ্ট অনুমতি লাগবে।
- কোনো secret, password, service-role key, OAuth token বা stream key repository-তে লিখবেন না।
- TEST ফাইলে পরীক্ষা না চালিয়ে PASS লিখবেন না।
