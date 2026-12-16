# QA Notes — Clean Release Candidate

Project: সত্যের সন্ধানে সব সময়  
Branch: `release-candidate/2026-12-07-clean`  
Base: `main` snapshot, assembled as a clean release candidate  
Production branch: `main` (not modified)

## Fixes included in this candidate
- Corrected malformed escaped-newline markup in representative application and profile pages; fixed the same issue in the login page.
- Aligned admin and representative news-category values with the exact server-side allowlists.
- Enforced the same category allowlist in the admin publish API, not only in the browser form.
- Updated the WhatsApp contact action to use the owner-approved Bengali preset message without displaying the phone number in page text.
- Removed hardcoded Production Supabase URL fallbacks from server functions. Preview and production must receive their own `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and server-only service key through environment configuration.
- Added an admin-only future investment panel with official provider links; it contains no payment form and performs no automatic upgrade.
- Hardened `is_portal_admin()` as SECURITY INVOKER with a policy allowing an authenticated user to read only their own admin-membership row.
- Changed the duplicate-news trigger function to SECURITY INVOKER and revoked direct execution from client roles.
- Added a repeatable static QA script and GitHub Actions validation workflow. The workflow does not deploy anything.

## Tests completed

### Source and static checks
- JavaScript source and inline HTML scripts were syntax-checked.
- Representative role values and required category values were checked against the forms and server APIs.
- Duplicate select values and malformed escaped-newline markup were checked.
- Local CSS/JS asset references were checked; deployment-provided `config.js` is intentionally not committed and remains a preview verification item.
- Server-side functions were checked for hardcoded Production Supabase URL fallbacks.
- The admin investment panel was checked to be inside the authenticated, hidden dashboard section.

### Test Supabase project only
- Applied test fixtures and the relevant release-candidate schema changes to the separate test project.
- Verified the admin-role function is SECURITY INVOKER; anon cannot execute it, authenticated can.
- Verified the duplicate trigger is SECURITY INVOKER and cannot be directly executed by anon/authenticated.
- Verified public news RLS exposes an approved test row but not a pending test row.
- Verified two different representatives can have active live sessions simultaneously.
- Verified the unique index blocks a second active session for the same representative.
- Verified an ended session is excluded after its 24-hour expiry.
- Verified exact duplicate news is retained as pending with the copy-review flag; a previously rejected item does not block a new submission.
- Removed all temporary QA news/live/audit rows after testing.

### Mocked API scenarios
- Representative live start when allowed: PASS.
- Global representative-live pause blocks representative start: PASS.
- Admin can start while representative live is paused: PASS.
- Missing global settings fail closed: PASS.
- Audit-log failure is reported as a warning without falsely reporting that the live session failed: PASS.
- Representative cannot stop another representative's live: PASS.
- Admin can stop another representative's live: PASS.
- Public live response omits internal owner ID/role fields: PASS.

## Remaining BLOCKED items
- Real Supabase Auth login and role tests with actual test Auth users.
- Cloudflare Pages preview deployment and browser smoke tests.
- Android/mobile browser camera and microphone tests.
- Real remote viewer tests and Facebook/YouTube embed validation.
- Direct camera-originated portal streaming and automatic multistreaming to social platforms. Current live-session implementation displays already-started public Facebook/YouTube links only.
- Verify that `config.js` is correctly supplied in the Cloudflare preview and that each environment has the correct Supabase URL/keys.

## Release decision
**NOT APPROVED FOR PRODUCTION YET.** The candidate is suitable for continued isolated preview testing. Do not merge to `main`, deploy to the production Pages branch, or apply migrations to the production Supabase project until the remaining blocked tests pass and the owner gives separate explicit approval.


## CI follow-up — 2026-12-07
- First GitHub Actions run found one additional hardcoded Production Supabase URL in `functions/api/public-reporter-profile.js`.
- Removed that fallback; the endpoint now requires its deployment-specific `SUPABASE_URL` environment variable.
- Second GitHub Actions run #20: **PASS** — static validation completed successfully; 16 JavaScript files and 11 HTML files checked.
- Supabase Test project issues: zero warning-or-critical findings. Informational RLS-without-policy notices remain for server-only tables by design; anon/authenticated have no direct access to those tables.


## Product-scope requirements still not implemented
- The requested 8-hour auto-publish fallback is not present. Current representative submissions remain pending until an admin explicitly approves them; this is safer than automatic publication but does not yet meet the requested fallback. Sensitive categories must always require explicit admin approval if this feature is implemented.
- Journalist Protection Desk is not included in this candidate; its separate feature branch/PR has not been integrated here.
- The Bengali public pages do not yet have the requested English language switch/content variant.
- Direct camera-originated portal streaming and automatic Facebook/YouTube multistream are not implemented; current Live TV displays existing public platform live links.
