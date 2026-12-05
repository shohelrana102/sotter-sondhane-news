# Release audit — 2026-12-05

## Scope
- Source checkpoint: qa-checkpoint/portal-review-2026-12-05
- Isolated working branch: staging/portal-release-candidate-2026-12-05
- Production branch: main (not modified)
- Open feature PR: #2, Add Journalist Protection Desk and YouTube Live (not merged)

## Verified source findings
1. QA_NOTES.md explicitly marks the checkpoint as NOT production-ready and lists release gates.
2. package.json currently has no scripts, build command, or test command. A successful production build/test cannot be claimed from this repository configuration.
3. reporter.html line 21 contains a literal escaped newline in the stylesheet link: href="dashboard-design.css">\n</head>. Correct the markup and verify browser parsing.
4. reporter-dashboard.html and admin.html both reference dashboard-design.css; confirm the file is present in the final branch and all stylesheet paths resolve.
5. Homepage and app.js contain WhatsApp links. The visible label hides the number, but the contact action should use the user's approved preset Bengali message and must be checked before release.
6. Admin Live TV currently accepts Facebook Page and YouTube public video URLs. It does not implement camera capture or simultaneous multi-destination streaming. Do not advertise multistream until a provider/broadcaster integration is tested.
7. The QA notes flag duplicate country options in the representative application form. Remove duplicates and verify both citizenship and current-country selectors.
8. Required representative news categories are present in reporter-dashboard.html and validated in functions/api/reporter-portal.js.
9. The live-video API and SQL migration exist in the QA checkpoint; database schema, RLS, RPC, and migration behavior still require read-only schema review and controlled integration tests.
10. Journalist Protection Desk changes are in open PR #2, not in main. Review API authorization, RLS migration, and privacy wording before merge.

## Release gates (must pass before production)
- Repair malformed HTML and duplicate form options.
- Confirm every linked HTML/CSS/JS/API file exists and paths resolve.
- Add reproducible lint/syntax/build/test scripts and run them in CI.
- Test public reading, admin login, representative login, news submission, image upload, approval, publication, duplicate blocking, account suspension/revocation, and mobile layouts.
- Review Supabase schema, policies, triggers, and SQL migrations read-only before any database changes.
- Test safety-desk authorization and privacy boundaries.
- Verify the real live workflow and all destinations; distinguish embedding existing public video from originating/multistreaming a live feed.
- Verify Cloudflare deployment settings and secrets without exposing secret values.
- Merge/deploy only after all gates pass and after explicit production approval.

## Safety
No production files, database objects, secrets, or Cloudflare production settings were changed during this audit.
