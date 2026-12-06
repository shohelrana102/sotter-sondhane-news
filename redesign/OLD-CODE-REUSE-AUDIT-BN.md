# নতুন নিউজ পোর্টাল: পুরোনো কোড বাছাই ও পুনর্ব্যবহারের নিয়ম

তারিখ: ২০২৬-১২-০৭
শাখা: prototype/newsroom-ui-dec-2026

## ব্যবহারকারীর চূড়ান্ত নির্দেশনা

বর্তমান পোর্টালটি আগের নিউজ পোর্টালের সাধারণ রিডিজাইন নয়; পরিকল্পনা, তথ্য-স্থাপত্য, পাঠক-অভিজ্ঞতা ও ফিচারে উল্লেখযোগ্য পার্থক্য থাকবে। তাই পুরোনো ওয়েবসাইটের ডিজাইন/পেজ কাঠামো কপি করে নতুন সাইট বানানো যাবে না। পুরোনো কোড থেকে কেবল নতুন পরিকল্পনায় প্রয়োজনীয়, যাচাই করা কার্যকরী লজিক ও নিরাপদ ব্যাকএন্ড অংশ নেওয়া হবে। অপ্রয়োজনীয় পুরোনো UI/ফিচার নতুন সাইটে রাখা হবে না।

## পুরোনো কোডের নিরাপদ ব্যাকআপ

মূল `main` branch অপরিবর্তিত থাকবে। পুরোনো ফাইলের সম্পূর্ণ snapshot রাখা আছে:
`experimental/backup-main-2026-12-06/`

এই backup-টি ইতিহাস/রোলব্যাকের জন্য সংরক্ষিত থাকবে; audit শেষ না হওয়া পর্যন্ত কোনো backup file মুছবে না।

## প্রাথমিক বাছাই

### নতুন সাইটে যাচাই করে পুনর্ব্যবহারযোগ্য হতে পারে
- Supabase client/config pattern: `config.js` (শুধু public anon config; কোনো secret নয়)।
- Authentication/session এবং role verification-এর server-side pattern।
- `functions/api/`-এর application submission, reporter approval/management, public profile, admin publish এবং representative news submission-এর API logic।
- Supabase schema ও migrations: কেবল নতুন data model-এর সঙ্গে মিলিয়ে প্রয়োজনীয় table/column/constraint/RLS logic আলাদা করে নেওয়া হবে।
- Image upload validation/storage logic, duplicate-news protection এবং admin approval workflow—নতুন requirements ও security review পাস করলে।

### নতুন সাইটে সরাসরি কপি করা হবে না
- পুরোনো `index.html`, `style.css`, `app.js`-এর দৃশ্যমান layout/design।
- পুরোনো `admin.html`, `reporter.html`, `reporter-dashboard.html`, `reporter-profile.html`-এর page layout।
- পুরোনো navigation, visual components, wording ও legacy UI flow।
- নতুন পরিকল্পনায় নেই এমন পুরোনো ফিচার বা অপ্রয়োজনীয় route।

### কেবল প্রয়োজন হলে বিবেচনা
- `login.html`, `reset-password.html`: নতুন admin/representative experience-এর authentication flow-এর সঙ্গে মিলিয়ে।
- `server.js`, `package.json`: Cloudflare Pages Functions ও বর্তমান deployment architecture-এর সঙ্গে সামঞ্জস্য থাকলেই।
- SQL files: database schema, RLS, trigger, RPC ও production data impact যাচাই ছাড়া প্রয়োগ নয়।

## গুরুত্বপূর্ণ নিরাপত্তা ও পরিবর্তন-নীতি

1. পুরোনো কোডকে trusted ধরে নেওয়া যাবে না; প্রতিটি reusable অংশ security review ও test পাস করবে।
2. browser থেকে পাঠানো author/name/role-কে বিশ্বাস নয়; authenticated user ID থেকে server-side profile যাচাই করতে হবে।
3. Supabase service-role key, token, password বা অন্য secret কখনো client-side বা public GitHub-এ যাবে না।
4. কোনো migration/RLS/schema change production Supabase-এ চালানোর আগে আলাদা পরিকল্পনা ও অনুমোদন নিতে হবে।
5. পুরোনো main branch ও backup অক্ষত থাকবে; নতুন architecture আলাদা prototype branch-এ তৈরি হবে।
6. অপ্রয়োজনীয় prototype file সরানোর আগে dependency/reference পরীক্ষা করতে হবে। backup থেকে কোনো ফাইল delete করা হবে না।
7. নতুন পোর্টালের প্রয়োজনীয়তা পূরণ না করলে পুরোনো feature বাদ যাবে—শুধু পুরোনোতে ছিল বলে রাখা হবে না।

## পরবর্তী কাজের ক্রম

1. পুরোনো API ও schema ফাইল একে একে audit করা।
2. নতুন পোর্টালের feature list-এর সঙ্গে মিলিয়ে reuse / rewrite / discard তালিকা চূড়ান্ত করা।
3. reusable backend logic নতুন architecture-এ port করা; পুরোনো UI বাদ দিয়ে নতুন newsroom UI তৈরি করা।
4. representative/admin/public flows-এর automated ও browser tests।
5. security, RLS, upload, approval, bilingual UI এবং live video integration পরীক্ষা।
6. সব পরীক্ষা শেষ হলে তবেই merge/deploy বিবেচনা।

## বর্তমান অবস্থা

এটি বাছাইয়ের নীতিমালা ও audit checklist। এখনো কোনো পুরোনো source backup delete করা হয়নি, production code পরিবর্তন বা deployment করা হয়নি।
