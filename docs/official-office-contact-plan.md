# অফিসিয়াল অফিস যোগাযোগ নম্বর — বাস্তবায়ন পরিকল্পনা

**অবস্থা:** পরিকল্পনা সংরক্ষিত; এখনো কার্যকর কোড নয়।  
**টার্গেট:** `design/newsroom-refresh-2026-12-08` শাখা / PR #8।  
**গুরুত্বপূর্ণ:** এই নথি একা কোনো Production পরিবর্তন করে না। কোড ও ডেটাবেস migration আলাদাভাবে তৈরি, পরীক্ষা এবং অনুমোদনের পর প্রয়োগ করতে হবে।

## ১. নিশ্চিত ব্যবহারকারীর চাহিদা

- বর্তমানে ওয়েবসাইটে থাকা WhatsApp নম্বর, `wa.me` লিংক এবং পূর্বনির্ধারিত বার্তা অপরিবর্তিত থাকবে।
- অফিসিয়াল অফিস ফোন নম্বর হবে আলাদা যোগাযোগের মাধ্যম; WhatsApp নম্বরকে অফিস নম্বর ধরে নেওয়া যাবে না।
- অ্যাডমিন প্যানেল থেকে অফিস নম্বর যোগ, পরিবর্তন এবং প্রকাশ/গোপন করার নিয়ন্ত্রণ থাকবে।
- প্রকাশিত অফিস নম্বর দর্শকদের পাবলিক ওয়েবসাইটে এবং লগইন করা প্রতিনিধির অ্যাকাউন্টে দেখা যাবে।
- নম্বর খালি থাকলে দুই জায়গাতেই নম্বরের অংশ দেখানো হবে না; কোনো ডিফল্ট/কাল্পনিক নম্বর দেখানো যাবে না।
- নম্বর পরিবর্তনে সোর্স কোড সম্পাদনা বা পুনরায় deploy করতে হবে না।

## ২. প্রস্তাবিত ডেটাবেস কাঠামো (Draft SQL)

Production-এ চালানোর আগে বর্তমান schema, RLS, migration order এবং backup যাচাই করতে হবে।

```sql
create table if not exists public.portal_contact_settings (
  id integer primary key check (id = 1),
  office_phone text not null default '',
  office_phone_public boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

insert into public.portal_contact_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.portal_contact_settings enable row level security;

-- Browser clients receive no direct table access.
revoke all on public.portal_contact_settings from anon, authenticated;
grant select, insert, update on public.portal_contact_settings to service_role;
```

সার্ভার-সাইড API-ই public/representative view-তে প্রকাশযোগ্য নম্বর দেবে এবং কেবল যাচাইকৃত অ্যাডমিনকে update করতে দেবে। বাস্তব migration-এ grants, policy, schema conventions এবং service-role access পূর্ণভাবে যাচাই করতে হবে।

## ৩. প্রস্তাবিত API আচরণ

- `GET /api/office-contact`: প্রকাশযোগ্য নম্বর থাকলে `{ office_phone, visible: true }`; না থাকলে `{ office_phone: "", visible: false }`।
- `POST /api/office-contact`: কেবল authenticated portal admin; `office_phone` ও `office_phone_public` validate করে সংরক্ষণ।
- ফোন নম্বর string হিসেবে রাখবে, যাতে `+`, country code এবং leading zero নষ্ট না হয়।
- ইনপুট trim হবে; দৈর্ঘ্য/অনুমোদিত অক্ষর যাচাই হবে; error response-এ secret বা service-role key থাকবে না।
- Public GET-এ admin-only metadata, `updated_by`, token বা অন্য ব্যক্তিগত তথ্য ফেরত যাবে না।
- Cache policy এমন হবে যাতে অ্যাডমিন নম্বর বদলালে পুরোনো নম্বর দীর্ঘ সময় cache-এ না থাকে।

## ৪. UI-তে কোথায় থাকবে

### অ্যাডমিন প্যানেল
- “অফিসিয়াল যোগাযোগ নম্বর” নামে আলাদা সেটিংস কার্ড।
- অফিস নম্বরের input field।
- “ওয়েবসাইট ও প্রতিনিধি অ্যাকাউন্টে দেখান” toggle।
- Save action ও সফল/ব্যর্থতার বার্তা।
- WhatsApp নম্বর/লিংকের কোনো field বা value এখানে overwrite করা যাবে না।

### দর্শকদের ওয়েবসাইট
- “অফিসিয়াল অফিস নম্বর” label সহ নম্বর।
- নম্বর প্রকাশের অনুমতি না থাকলে বা নম্বর খালি থাকলে contact block-টি লুকানো থাকবে।
- ফোনে tap করলে `tel:` link ব্যবহার করা যেতে পারে।

### প্রতিনিধি অ্যাকাউন্ট
- লগইনের পর dashboard-এর contact/help অংশে একই অফিস নম্বর।
- পাবলিক visibility বন্ধ বা নম্বর খালি থাকলে প্রতিনিধি পোর্টালেও নম্বর গোপন থাকবে—এটাই প্রাথমিক নিরাপদ default; প্রয়োজনে আলাদা representative-only visibility পরে নির্ধারণ করা যাবে।

## ৫. নিরাপত্তা ও পরীক্ষা

- Admin authentication ও `portal_admins` authorization server-side-এ যাচাই।
- সাধারণ authenticated representative যেন API দিয়ে নম্বর পরিবর্তন করতে না পারে।
- XSS এড়াতে নম্বর DOM-এ `textContent` দিয়ে বসাতে হবে।
- নম্বরের format validation এবং empty-value handling পরীক্ষা।
- Public site, representative dashboard ও admin panel—তিনটি আলাদা browser flow পরীক্ষা।
- নম্বর update করার পর reload ছাড়াই UI refresh বা পরবর্তী page load-এ নতুন নম্বর আসে কি না পরীক্ষা।
- বিদ্যমান WhatsApp URL ও preset message commit-পূর্ব/পরবর্তী তুলনা করে নিশ্চিত করতে হবে যে সেগুলো অপরিবর্তিত।

## ৬. গ্রহণযোগ্যতার শর্ত

1. প্রথম অবস্থায় অফিস নম্বর খালি; কোথাও ভুয়া নম্বর দেখা যায় না।
2. অ্যাডমিন নম্বর যোগ ও প্রকাশ করলে public site এবং representative account—দুই জায়গায় দেখা যায়।
3. অ্যাডমিন নম্বর পরিবর্তন করলে নতুন নম্বর দুই জায়গায় দেখা যায়; code edit/deploy লাগে না।
4. অ্যাডমিন visibility বন্ধ করলে নম্বর দুই জায়গা থেকেই অদৃশ্য হয়।
5. বর্তমান WhatsApp নম্বর, link এবং preset message আগের মতোই কাজ করে।
6. অননুমোদিত ব্যবহারকারী API দিয়ে নম্বর পড়া/পরিবর্তনের সীমা অতিক্রম করতে পারে না।

## ৭. কাজের ক্রম

1. বর্তমান Production schema ও admin API pattern পর্যালোচনা।
2. আলাদা migration ও server-side API তৈরি।
3. Admin settings UI তৈরি।
4. Public website ও representative dashboard-এ read-only display যুক্ত।
5. Static checks, API authorization tests, preview browser tests।
6. সব পরীক্ষা পাস এবং মালিকের স্পষ্ট অনুমোদনের পরেই merge/deploy ও migration।
