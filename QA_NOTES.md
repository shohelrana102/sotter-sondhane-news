# QA checkpoint — 2026-12-05

This branch is a preserved working checkpoint of `integration/modern-safety-live`.
It is NOT production-ready and must not be merged or deployed until the checks below pass.

## Confirmed review findings
- Reporter news API enforces the required category list and exact duplicate comparison; SQL trigger normalization and INSERT/UPDATE coverage still require database-schema and trigger inspection before migration.
- Admin Live TV controls currently describe Facebook Page + YouTube links, not the user's intended Facebook personal profile + YouTube + portal workflow.
- Current live-video API stores platform video URLs and publishes embeds; it does not originate or multistream a camera feed. A real multistream provider/broadcaster integration is still required.
- Reporter application country selectors contain duplicate country options (at least in current reviewed markup).
- Reporter form HTML has a suspicious escaped newline in the dashboard stylesheet link; verify exact bytes and browser parsing before changing.
- Homepage Live TV inline script and admin setupLiveControls need end-to-end review.
- Public news form, admin publish API, reporter application API, safety desk API, and SQL migrations need full path review and tests.
- Do not deploy database migrations until existing schema, constraints, policies, and triggers have been inspected.

## User requirements to preserve
- Public reading remains open; only approved/invited representatives can submit news; admin approval before publication.
- Use “প্রতিনিধি” terminology and exact role options from project requirements.
- Required news categories: খেলাধুলার খবর, রাজনৈতিক খবর, আন্তর্জাতিক খবর, সড়ক দুর্ঘটনা, আত্মহত্যা, জনদুর্ভোগ, সারাদেশে, গল্প, কবিতা, আইন-কানুন, সোশ্যাল মিডিয়া, অর্থনীতি.
- Image required for representative submissions, max 5 MB.
- Duplicate protection blocks exact duplicates; fresh reporting and updates remain allowed.
- Live TV target: one source to Facebook personal profile, YouTube channel, and portal; hide portal replay 24 hours after admin ends stream while social originals remain.
- Facebook personal profile is awaiting its 60-day eligibility window; YouTube Live permission is available.
- Journalist Protection Desk must use realistic privacy language; never promise absolute anonymity or guaranteed legal representation.

## Release gates
1. Finish source review and fix issues on this branch only.
2. Run syntax/build checks and targeted API/UI tests.
3. Verify database schema/triggers read-only before any migration.
4. Verify required secrets are configured in Cloudflare/Supabase settings; never put secrets in source or chat.
5. Verify all three live destinations and multistream provider behavior before claiming simultaneous live works.
6. Only merge/deploy to production after all relevant checks pass.