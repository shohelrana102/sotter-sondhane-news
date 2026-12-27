# Release Audit — 2026-12-07

## Release candidate
- Repository: `shohelrana102/sotter-sondhane-news`
- Candidate branch: `release-candidate/2026-12-07-clean`
- Base branch: `main`
- Production branch: `main` — unchanged
- Supabase environment used for schema checks: separate test project only
- Production Supabase project: untouched
- Cloudflare production deployment: not performed

## Source corrections
1. Fixed malformed HTML line endings in representative application, representative profile, and login pages.
2. Aligned admin form and server-side category validation with the required 12-category list.
3. Applied the owner-approved WhatsApp preset to the homepage links and floating contact link.
4. Removed hardcoded Production Supabase URL fallbacks from server-side functions so previews cannot silently fall back to Production.
5. Added graceful missing-configuration handling to login and password-reset pages.
6. Added admin-only future investment planning panel; official links only, no payment actions.
7. Hardened admin membership RPC and duplicate-news trigger to SECURITY INVOKER with least-privilege grants.
8. Added repeatable static validation and a GitHub Actions QA workflow with no deploy step.

## Validation results
- Source syntax checks: PASS for reviewed JavaScript files and inline HTML scripts.
- Form/category/role/WhatsApp consistency checks: PASS after corrections.
- Test database live-session concurrency and unique-owner constraint: PASS.
- Test database public approved-news RLS: PASS.
- Test database duplicate-news trigger and rejected-item exemption: PASS.
- Test database admin-role function privilege checks: PASS.
- Mocked live API permission scenarios: 7/7 PASS.
- Temporary QA rows: removed; test news, live-session, and audit tables have no remaining QA rows.

## Outstanding release gates
- The GitHub Actions run must complete successfully for this clean branch.
- Confirm Cloudflare preview configuration, including deployment-provided `config.js` and environment-specific Supabase variables.
- Perform real Supabase Auth integration tests.
- Perform Cloudflare Preview browser tests on desktop and Android.
- Test actual Facebook/YouTube embeds.
- Test real camera/microphone capture and remote viewers before claiming portal-originated live streaming. This feature is not complete in this candidate.
- Review the final migration order against the real Production schema, then obtain explicit owner approval before any Production migration.

## Decision
**HOLD — NOT PRODUCTION READY.** This is a clean, isolated release candidate for further QA, not an instruction to publish. No merge, Production migration, or deployment has been performed.


## CI follow-up
- Initial CI caught a remaining Production Supabase URL fallback in `functions/api/public-reporter-profile.js`; corrected it.
- GitHub Actions run #20 completed successfully: 16 JavaScript files and 11 HTML files passed the static project validator.
- Test Supabase security/performance/health checks: no warning or critical findings. Informational RLS-no-policy findings relate to server-only tables with client access revoked.


## Product-scope requirements still not implemented
- The requested 8-hour auto-publish fallback is not present. Current representative submissions remain pending until an admin explicitly approves them; this is safer than automatic publication but does not yet meet the requested fallback. Sensitive categories must always require explicit admin approval if this feature is implemented.
- Journalist Protection Desk is not included in this candidate; its separate feature branch/PR has not been integrated here.
- The Bengali public pages do not yet have the requested English language switch/content variant.
- Direct camera-originated portal streaming and automatic Facebook/YouTube multistream are not implemented; current Live TV displays existing public platform live links.
