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


## 2026-12-07 — Representative source attribution and copy-review queue
- `reporter-dashboard.html`: adds required news-country field, source name, optional source URL, and paste/drop warning signal.
- `functions/api/reporter-portal.js`: server requires source name for non-Bangladesh news; validates source URL; flags paste/drop events and exact/high-overlap matches against recent portal submissions; flagged submissions remain pending.
- `admin.js`: shows red special-review warning and source metadata in the admin pending queue.
- `news.js` and `functions/news/[id].js`: display source attribution on the public article.
- `supabase-schema.sql` and `duplicate-news-protection.sql`: fresh-schema and trigger definitions updated.
- `migrations/20261207_news_source_and_copy_review.sql`: database migration draft. Not applied.

## Concurrent live — requirements recorded, implementation pending
- Multiple simultaneous representative/admin streams and mandatory live title, broadcast location, and short description have been added to the live requirements document.
- The existing `portal_live_stream` schema and `functions/api/live-video.js` remain single-session/admin-only. Do not use the current endpoint as a multi-representative live system.

- `functions/api/admin-publish-news.js` and `admin.js`: if the database duplicate trigger diverts an admin-submitted duplicate to pending review, the API/UI now report pending review and keep the admin on the pending tab instead of falsely claiming it was published.
- Representative API now requests the inserted row back and respects the database trigger's final `copy_review_required` state, including duplicates beyond the API's recent-news comparison window.


## 2026-12-07 — Concurrent live sessions: database/API/UI draft implemented

- `migrations/20261207_concurrent_live_sessions.sql`: adds independent `portal_live_sessions`, global `portal_live_settings`, audit table, and per-representative `live_enabled` permission. RLS is enabled and client roles are revoked; service-role access is intended only from the server API. The migration is **not applied**.
- `functions/api/live-sessions.js`: adds public multi-session listing and authenticated start/end/admin actions. Enforces active representative status, global pause, individual live permission, required title/origin/description, destination URL validation, owner-only representative stop, admin override, 24-hour public retention, visibility control, and audit records.
- `reporter-dashboard.html`: adds representative live form and own-session stop control; shows available sessions.
- `admin.js`: replaces the legacy single-stream control UI with a multi-session Live Control Center, admin start, stop/hide controls, global representative-live pause, per-representative live permission, and recent audit events.
- `index.html`: reads the new public API and displays multiple concurrent session embeds/cards.
- Legacy `portal_live_stream` table and `/api/live-video` endpoint are preserved and not migrated or deleted.

### Important capability boundary
This implementation registers and displays already-started public Facebook/YouTube live URLs. It does not start a phone camera, generate RTMP credentials, or relay one stream to Facebook and YouTube automatically. A secure encoder/provider integration remains a separate task and must not be claimed as complete.

- Admin Live Control Center also includes elapsed session duration, per-session Featured toggle, and an audit event when a representative attempts to stop another owner's session.


## 2026-12-07 — Release candidate hardening

Branch: `release-candidate/2026-12-07-clean`.

- Fixed HTML escaped-newline markup in `reporter.html`, `reporter-profile.html`, and `login.html`.
- Aligned admin category values with the exact representative/server category allowlist; enforced the same list in `functions/api/admin-publish-news.js`.
- Updated homepage and floating WhatsApp contact actions to the owner-approved preset message.
- Removed hardcoded Production Supabase URL fallbacks from server-side functions; deployment-specific Supabase settings must be provided through environment variables.
- Added missing-configuration guards to login/password-reset pages.
- Preserved the admin-only future investment panel with official provider links and no payment action.
- Added `migrations/20261207_harden_admin_role_check.sql`; `is_portal_admin()` is SECURITY INVOKER and authenticated users can read only their own admin-membership row.
- Changed duplicate-news trigger function to SECURITY INVOKER and revoked direct client-role execution.
- Added `scripts/check-project.mjs`, `npm run check`, and `.github/workflows/qa-validation.yml` for static validation only; workflow does not deploy.
- Added `QA_NOTES.md` and `RELEASE_AUDIT_BN.md` with executed tests and remaining blockers.

No production merge, deployment, or migration was performed.


## 2026-12-07 — Final RC CI correction
- GitHub Actions caught a hardcoded Production URL in `functions/api/public-reporter-profile.js`; removed it so the endpoint uses only environment-specific configuration.
- Clean release candidate CI run #20 passed static validation (16 JavaScript files, 11 HTML files).
- Test Supabase reported no warning/critical findings; informational RLS-no-policy notices are expected for tables intentionally accessed only by server-side service-role APIs.
