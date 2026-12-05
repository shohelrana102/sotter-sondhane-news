# Bengali-English implementation checkpoint

Branch: `feature/bilingual-public-reader-2026-12-05`

Draft PR: https://github.com/shohelrana102/sotter-sondhane-news/pull/7

This branch is stacked on `reader-site/independent-public-reader-2026-12-05` (the public-reader work in PR #5). All work remains isolated from production.

## Implemented in this checkpoint
- Public reader language selection persists across page navigation and reloads.
- Both public-reader implementations (the root homepage/article route and the `reader-site/` reader) render Bengali or English interface labels.
- Homepage navigation, hero copy, category labels, Live TV labels, footer text, and article metadata respond to the selected language.
- Public news cards and article pages read `title_en` and `body_en` from the same news row.
- English mode never silently substitutes Bengali article text; missing translations show a clear English notice.
- The root SEO article route `/news/:id` also renders the selected language and retains Bengali server-rendered SEO content.
- Representative application, representative login/dashboard, admin login/dashboard, password reset, and public representative profile pages have a shared persistent language toggle and a broad Bengali-English UI dictionary.
- Representative news form collects Bengali and English headline/body.
- Representative and admin APIs validate and store both language versions, check exact and near-duplicate stories in both languages, and retain the database-level duplicate trigger for concurrent submissions.
- Admin publishing form collects both versions; the admin publishing API validates and stores them together.
- Admin review and representative submission lists show both language versions.
- Additive SQL migration: `supabase/migrations/20261205_add_english_news_fields.sql`; it adds nullable English columns and updates the database duplicate trigger to check both languages.
- Public read paths retry the legacy query if the English columns do not yet exist, preserving Bengali reading before migration.

## Verification completed
- JavaScript syntax compilation passed for the shared language helper, public reader scripts, admin script, representative/admin API handlers, and SEO article route.
- Inline scripts in the representative application, representative dashboard, login, password reset, and homepage passed syntax compilation.
- GitHub currently reports no workflow runs for the stacked draft PR head; browser-based desktop/mobile testing and live Supabase verification have not yet been performed.

## Still required before release
- Review every admin approval/edit/update path and confirm translations remain attached to the same news row.
- Audit all dynamic messages, remaining page text, country labels, and category labels in both languages.
- Verify desktop/mobile layouts and complete Bengali/English flows with a test news story.
- Run regression tests for existing authentication, invitations, image uploads, permissions, duplicate protection, and publication.
- Apply the SQL migration only after the user explicitly approves it.
- Do not merge or deploy to production without explicit user approval.
