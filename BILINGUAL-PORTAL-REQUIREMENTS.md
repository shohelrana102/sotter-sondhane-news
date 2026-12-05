# Full Bengali–English Portal: Saved Implementation Requirements

Status: implementation checkpoint only. This document records the approved product requirements; it does not claim that bilingual functionality has already been coded or deployed.

## Product decision
The public news portal must keep the same design, layout, images, and navigation structure for Bangladeshi and international visitors. A visible বাংলা / English language switch changes the entire interface, not just individual articles. Save the selected language in localStorage and restore it on the next visit. Set the document language and direction correctly (Bangla and English are both left-to-right).

## Public website
- Bengali mode: all navigation, section headings, category names, buttons, notices, metadata labels, footer, search, empty/loading/error states, and article text are Bengali.
- English mode: all of those interface elements are English.
- Translate all category labels, including Latest News, International News, Sports, Politics, Road Accidents, Public Suffering, National News, Stories, Poetry, Law & Justice, Social Media, and Economy.
- Each article stores separate Bengali and English title and full body fields. Switching language displays the matching version of the same article; it must not create duplicate article cards.
- Do not silently show Bengali article content in English mode. If an English translation is missing, show a clear English notice that the English version is not yet available (and the equivalent Bengali notice in Bengali mode).
- Translate share labels, author/byline labels, date formatting, search placeholder/results, pagination/read-more controls, and all public footer/contact labels.
- Persist language choice across page navigation and reloads.

## News submission and editorial workflow
- Admin and representative submission forms must collect Bengali title/body and English title/body for the same article.
- Keep existing image requirement, video link support, category selection, duplicate protection, approval/rejection, and account permissions intact.
- Admin review cards must show both language versions clearly before approval.
- The public site must publish both language versions together after one approval.
- Add database migration(s) for English title/body and any translated category field without deleting or renaming existing columns. Existing Bengali-only records remain valid and show the missing-translation notice in English mode.
- Update every relevant API/RPC path (admin publishing, representative submission, approval, and public news retrieval) consistently. Never assume a client-only language toggle translates article content.

## Whole-site interface coverage
Provide the language switch and translations for:
- public homepage and article listings/details;
- representative application form, validation, status messages, and confirmation;
- representative login/dashboard, profile, news submission, and submitted-news status;
- admin login, dashboard, application review, news review/publish, and account-management controls;
- password reset and public representative profile pages.

## Safety and compatibility requirements
- Work on a separate feature branch and open a pull request; do not merge or deploy automatically.
- Preserve the current working Supabase authentication, storage, RLS, RPC/API contracts, representative role options, required application fields, image validation, and duplicate-news safeguards.
- Do not expose phone numbers that are intended to remain hidden.
- Test both languages on mobile and desktop, including empty/error/loading states, form validation, existing Bengali-only articles, and new bilingual submissions.
- Verify deployment/build checks before any merge. Apply required SQL migration to Supabase only after explicit review and user approval.

## User-approved behavior
A reader selecting English sees the complete website in English. A reader selecting বাংলা sees the complete website in Bengali. The site design remains the same in both languages.
