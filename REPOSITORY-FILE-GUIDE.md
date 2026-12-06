# REPOSITORY-FILE-GUIDE

প্রকল্প: **সত্যের সন্ধানে সব সময়**
কাজের শাখা: `integration/modern-safety-live`

এই ফাইল-নাম পদ্ধতি ব্যবহার করলে ভবিষ্যতে অন্য কেউও সহজে কাজ খুঁজে পাবে।

## ফাইলের নামের শ্রেণি

| Prefix | অর্থ | কী থাকবে |
|---|---|---|
| `PLAN-` | পরিকল্পনামূলক | সিদ্ধান্ত, চাহিদা, নকশা, কাজের তালিকা |
| `TEST-` | পরীক্ষামূলক/পরীক্ষার রেকর্ড | টেস্ট কেস, PASS/FAIL, ত্রুটি ও পুনঃপরীক্ষা |
| `EXPERIMENTAL-` | পরীক্ষামূলক কোড | prototype, proof-of-concept, অসম্পূর্ণ পরীক্ষা |
| `SECURITY-` | নিরাপত্তা | authorization, access control, threat review |
| `MIGRATION-` | ডাটাবেস পরিবর্তনের খসড়া | SQL migration draft; অনুমতি ছাড়া চালানো যাবে না |
| `IMPLEMENTED-` | বাস্তবে লেখা কোডের নথি | শুধু code review ও পরীক্ষার পরে সম্পন্ন অংশ |

## প্রধান নথি
- [PLAN-TODAYS-DECISIONS-AND-IMPLEMENTATION-STATUS.md](PLAN-TODAYS-DECISIONS-AND-IMPLEMENTATION-STATUS.md) — সর্বশেষ সিদ্ধান্ত ও কোন কাজ বাকি/সম্পন্ন তার অবস্থা।
- [PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md](PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md) — লাইভ ও সামাজিক মাধ্যমের পূর্ণ চাহিদা।
- [PLAN-PORTAL-MASTER-PLAN.md](PLAN-PORTAL-MASTER-PLAN.md) — সামগ্রিক নিউজ পোর্টাল পরিকল্পনা।
- [TEST-RESULTS-AND-VALIDATION.md](TEST-RESULTS-AND-VALIDATION.md) — চালানো পরীক্ষার প্রকৃত ফলাফল।
- [EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE.md](EXPERIMENTAL-CODE-AND-PROTOTYPE-GUIDE.md) — prototype সংরক্ষণ ও ব্যবহারের নিয়ম।

## বাধ্যতামূলক কাজের নিয়ম
- প্রতিটি পরিবর্তন নির্দিষ্ট branch-এ commit করতে হবে।
- PLAN নথি feature সম্পন্ন হওয়ার প্রমাণ নয়।
- TEST নথিতে কেবল সত্যিকারের চালানো পরীক্ষার ফল লিখতে হবে।
- EXPERIMENTAL কোড production-এ ব্যবহার করা যাবে না।
- main/production deploy বা Supabase migration চালানোর আগে মালিকের স্পষ্ট অনুমতি নিতে হবে।
- পুরোনো কার্যকর login, news approval, storage, duplicate protection ও security নষ্ট করা যাবে না।
