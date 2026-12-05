# Bengali-English implementation checkpoint

Branch: `feature/bilingual-public-reader-2026-12-05`

This branch is based on the saved public-reader branch `reader-site/independent-public-reader-2026-12-05` and keeps all work separate from production.

## Implemented in this checkpoint
- Public reader language toggle persists the selected language in browser storage.
- Homepage navigation, labels, filters, hero text, Live TV text, promise section, footer, document title, and search description have Bengali and English variants.
- Public news cards and article pages read `title_en` and `body_en` when English is selected.
- Missing English translations display an English notice; Bengali text is not silently substituted.
- Article pages reuse the selected language.
- Representative news form collects both Bengali and English headline/body.
- Representative API validates and stores both language versions and checks duplicates in both languages.
- Admin publish form collects both versions; admin publish API stores both.
- Admin review cards show both versions.
- Additive SQL migration: `supabase/migrations/20261205_add_english_news_fields.sql`.
- Public reader has a legacy-query fallback so Bengali reading continues before the SQL migration is applied.

## Still required before release
- Add full language switching/localization to the representative application form, representative dashboard, login/password recovery, and admin dashboard (including dynamic messages and controls).
- Review all news approval/edit/update paths and ensure both translations remain attached to the same news row.
- Verify category labels consistently across homepage, forms, admin, and public cards.
- Run syntax, API, desktop/mobile, Bengali/English, and existing-auth/image/duplicate regression tests.
- Apply the SQL migration only after the user explicitly approves it.
- Do not merge or deploy to production without explicit user approval.
