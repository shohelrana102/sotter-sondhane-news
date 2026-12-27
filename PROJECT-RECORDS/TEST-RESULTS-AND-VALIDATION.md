# TEST-RESULTS-AND-VALIDATION

প্রকল্প: সত্যের সন্ধানে সব সময়
শাখা: integration/modern-safety-live

এই ফাইলটি কেবল বাস্তবে চালানো পরীক্ষা, ফলাফল, ত্রুটি ও পুনরায় পরীক্ষার নথি। পরীক্ষা না চালিয়ে PASS লেখা যাবে না।

## পরীক্ষার রেকর্ডের নিয়ম
প্রতিটি পরীক্ষায় লিখতে হবে:
- তারিখ ও সময়
- সংশ্লিষ্ট commit SHA
- পরীক্ষার পরিবেশ (local / preview / staging)
- পরীক্ষার ধাপ
- প্রত্যাশিত ফল
- প্রকৃত ফল
- PASS / FAIL / BLOCKED
- ত্রুটি থাকলে সংশোধনের commit এবং পুনরায় পরীক্ষার ফল

## লাইভ ব্যবস্থার আবশ্যিক নিরাপত্তা পরীক্ষা
- প্রতিনিধি A নিজের লাইভ শুরু ও বন্ধ করতে পারে।
- প্রতিনিধি A, প্রতিনিধি B-এর লাইভ বন্ধ করতে পারে না (সরাসরি API request-সহ)।
- অ্যাডমিন যেকোনো প্রতিনিধির লাইভ বন্ধ করতে পারে।
- লিখিত সংবাদ অ্যাডমিন অনুমোদন ছাড়া প্রকাশিত হয় না।
- একাধিক concurrent live session আলাদা করে সংরক্ষিত ও দেখানো হয়।
- লাইভ শেষের ২৪ ঘণ্টা পর শুধু portal player সরানো হয়; Facebook/YouTube recording অক্ষত থাকে।
- destination status বাস্তব provider response-এর সঙ্গে মেলে।
- unauthorized request সার্ভার থেকে 401/403 পায় এবং audit log হয়।

## বর্তমান ফলাফল
এখনো এই নথিতে কোনো লাইভ-ব্যবস্থার PASS দাবি করা হয়নি। কোড ও পরিবেশ প্রস্তুত হলে প্রতিটি পরীক্ষা চালিয়ে এখানে ফল যুক্ত করতে হবে।


## 2026-12-07 — Integration branch code review (static review only)

Environment: GitHub source inspection on `integration/modern-safety-live`. No production deployment, no Supabase migration execution, and no live API runtime test were performed.

| Review item | Static review result | Runtime status |
|---|---|---|
| Representative application sends required news collection area | Form → API payload → server validation/insert → approval/profile → admin list and representative profile fields are connected in source | BLOCKED — DB migration is only a draft and has not been applied |
| Article route ID validation | Corrected to accept positive 64-bit numeric IDs, matching `news.id bigint identity` | BLOCKED — route not executed against preview/database |
| Sitemap ID validation | Corrected to include numeric news IDs | BLOCKED — sitemap not generated in a running Pages environment |
| Live session end transition | End action now filters to active row and rejects already-ended sessions | BLOCKED — no authenticated admin API test |
| Live session expiry display | Ended row with missing/invalid expiry no longer remains public indefinitely | BLOCKED — no browser/API runtime test |
| Single live slot overwrite | New start now refuses to overwrite an active single-session row | BLOCKED — concurrent request race/runtime behavior not tested |
| SQL migration formatting | Literal backslash-n separators replaced with actual SQL line breaks | BLOCKED — SQL was not executed |

### Outstanding review findings
- The current live implementation remains admin-only and single-session. It does not yet meet representative self-start, multiple concurrent sessions, full Live Control Center, owner-only stop permissions, audit log, or simultaneous Facebook + YouTube multistream requirements.
- The new collection-area migration must be reviewed and explicitly approved before applying to Supabase.
- No functional PASS is recorded in this review. Run the runtime/security tests in a preview/staging environment after the required migration is approved and applied.


### Executed local check
- Test: positive 64-bit numeric news ID validator (the same regex and BigInt boundary used by the article route and sitemap).
- Environment: local Node.js runtime in the working container.
- Cases: `1`, `987654321`, maximum signed 64-bit ID, `0`, negative value, decimal value, value above signed 64-bit maximum, and 20-digit value.
- Result: **PASS — 8/8 cases matched expected results.**
- Scope limitation: this validates the ID predicate only; Cloudflare route execution, Supabase lookup, and sitemap integration remain BLOCKED pending preview testing.


## 2026-12-07 — New source/copy-review implementation (static review)

- Representative form now captures news country, source name, optional source URL, and paste/drop detection.
- Server-side representative API requires a source name for non-Bangladesh news, validates HTTPS source URLs, checks for exact or high-overlap matches against the latest portal submissions, and keeps flagged items in `pending`.
- Admin pending-news cards display a red special-review warning and source/country metadata.
- Public article page displays source attribution.
- Draft migration `migrations/20261207_news_source_and_copy_review.sql` adds database fields and changes the duplicate trigger to mark exact duplicates pending instead of silently rejecting them.
- **BLOCKED:** the migration has not been applied to Supabase; preview/runtime tests and direct API bypass tests have not been run.
- Limitation: paste/drop detection is a signal, not proof of plagiarism. Server-side similarity currently compares against recent portal news only; it does not crawl or compare every external website. Admin must verify source and originality before publication.
- Concurrent representative live requirements have been recorded but are not yet implemented; current live API/database remains single-session.


### Additional static checks — 2026-12-07
- Confirmed source-country/source-name/source-URL fields are present in representative form and server API.
- Confirmed server validation rejects non-Bangladesh submissions without a source name and rejects non-HTTPS source URLs.
- Confirmed paste/drop signals and exact/high-overlap matches are saved as copy-review flags; admin cards render a red warning.
- Confirmed the admin direct-publish API checks the database-returned row and does not falsely report a duplicate diverted to pending as published.
- Confirmed public article source links are restricted to HTTPS.
- These are source inspections only. No Supabase migration or end-to-end preview/browser test has been run; status remains **BLOCKED** until the draft migration is applied with approval and preview tests pass.


## 2026-12-07 — Concurrent live code static validation

- JavaScript syntax compilation with V8 `new Function`: `functions/api/live-sessions.js`, `admin.js`, and inline scripts in `reporter-dashboard.html` and `index.html` parsed successfully.
- Static source checks confirmed independent session table, UUID session IDs, unique active session per owner, required title/origin/description, per-representative permission, global representative-live switch, server-side owner check, admin stop override, 24-hour expiry, audit writes, representative UI, admin controls, and multi-session homepage rendering.
- **Not yet runtime tested:** Supabase migration execution, RLS/service-role behavior, concurrent inserts, authenticated owner/admin API calls, unauthorized representative A stopping representative B, browser rendering, and real Facebook/YouTube embeds.
- Status: source implementation drafted on `integration/modern-safety-live`; deployment and database migration remain blocked pending owner approval.

- Additional static checks: admin Live Control Center includes elapsed duration and Featured toggle; unauthorized cross-owner stop attempts are logged and still return 403 even if audit logging fails.


## 2026-12-07 — Clean release-candidate verification

Branch: `release-candidate/2026-12-07-clean` (created from `main`, no production merge/deploy).

### Test Supabase project — executed
- Added isolated test fixtures for `news` and `registration_requests`; no production schema/data was touched.
- Applied the collection-area, category, news-source/copy-review, admin-role-hardening, and live-session schema changes in the test project.
- Admin-role RPC is SECURITY INVOKER; `anon` cannot execute it and `authenticated` can. The authenticated role can read only its own admin-membership row through RLS.
- Duplicate trigger is SECURITY INVOKER; direct execution is revoked from `anon` and `authenticated`.
- Public news RLS test: an anon role could see the approved test row but not the pending test row.
- Live-session SQL test: two different representative UUIDs could hold active sessions simultaneously; a second active session for the same owner was blocked by the unique partial index.
- Expiry test: an ended session whose portal expiry was in the past was excluded by the public-query predicate.
- Duplicate-news test: exact duplicate was kept pending with `copy_review_required=true`; a previous rejected item did not block a new submission.
- All temporary test news/live/audit rows were deleted after testing.

### Mocked API tests — executed
- Representative start allowed: PASS.
- Global pause blocks representative start: PASS.
- Admin start while representative pause is active: PASS.
- Missing global settings fail closed: PASS.
- Audit-log failure is returned as a warning without misreporting session creation: PASS.
- Representative cannot stop another owner's live: PASS.
- Admin can stop another representative's live: PASS.
- Public response excludes internal owner UUID and role: PASS.

### Static source review — executed
- Reviewed API/UI paths for representative application, news submission, admin publishing, reporter management, live sessions, public article route, and sitemap.
- Corrected malformed HTML line endings, category mismatches, WhatsApp preset mismatch, and hardcoded Production Supabase URL fallbacks.
- Added `npm run check` static validation and a GitHub Actions workflow with no deployment step.
- Note: GitHub Actions execution, Cloudflare Preview, browser/mobile rendering, and actual Supabase Auth users remain unverified at this point.

### Final status
- Source-level and isolated test-database checks: PASS for the scenarios listed above.
- Real Auth, Cloudflare Preview, desktop/Android browser, Facebook/YouTube embed, camera capture, and remote-viewer checks: BLOCKED.
- Direct portal-originated camera streaming and automatic multistream are not implemented; the current live-session UI displays already-started public social-platform live links.
- Production branch, production database, and production deployment remain untouched.
- Decision: HOLD. Not approved for production until remaining gates pass and explicit owner approval is obtained.


### 2026-12-07 — CI and final test-project issue review
- GitHub Actions first run found a remaining hardcoded Production URL in `functions/api/public-reporter-profile.js`; removed it on the clean RC branch.
- GitHub Actions run #20: **PASS**. Static validator checked 16 JavaScript files and 11 HTML files.
- Test project `get_issues`: zero warning and zero critical findings across security/performance/health checks. Five informational RLS-no-policy notices remain for server-only tables (`portal_live_sessions`, `portal_live_settings`, `portal_live_audit`, `portal_reporters`, `registration_requests`); anon/authenticated table access is revoked and server-side service-role access is intentional.
- Test project privilege query: admin RPC is invoker-only; anon cannot execute it; authenticated can. Duplicate trigger is invoker-only and client roles cannot execute it. Live-session table is unreadable by anon/authenticated and readable by service_role.
- No Cloudflare Preview, browser/mobile, real Auth, camera, or remote-viewer test has been performed.


## Product-scope requirements still not implemented
- The requested 8-hour auto-publish fallback is not present. Current representative submissions remain pending until an admin explicitly approves them; this is safer than automatic publication but does not yet meet the requested fallback. Sensitive categories must always require explicit admin approval if this feature is implemented.
- Journalist Protection Desk is not included in this candidate; its separate feature branch/PR has not been integrated here.
- The Bengali public pages do not yet have the requested English language switch/content variant.
- Direct camera-originated portal streaming and automatic Facebook/YouTube multistream are not implemented; current Live TV displays existing public platform live links.
