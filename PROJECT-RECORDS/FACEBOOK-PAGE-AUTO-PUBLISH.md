# Facebook Page auto-publication

## Current implementation in this branch
- The admin news moderation button now calls the server-side `/api/admin-update-news-status` endpoint instead of updating the news table directly from the browser.
- The endpoint verifies the Supabase session and admin membership, then changes only a pending story to approved or rejected.
- Rejected and pending stories are never sent to Facebook.
- After an admin explicitly approves a story and the portal status becomes approved, the endpoint atomically claims a one-time Facebook publication record and attempts a Page photo post containing the story title, body, image, and canonical portal article link (`/news/{id}`).
- If Facebook publication fails, the portal story remains published and the failure is recorded. If the result cannot be recorded after Facebook accepts the post, the endpoint warns not to retry until the Page is checked; this prevents accidental duplicate posts.

## Files
- `functions/_shared/facebook-page-publisher.js`: server-only Meta Graph API helper.
- `functions/api/admin-update-news-status.js`: admin-only moderation and Facebook publication endpoint.
- `migrations/20261208_facebook_news_publications.sql`: database table and atomic claim function.
- `admin.js`: admin moderation button uses the server endpoint.

## Isolated TEST setup status
- The migration `facebook_news_publications_test` has been applied to the isolated Test Supabase project only.
- The atomic claim was exercised in a rolled-back test transaction: first claim succeeded, duplicate claim was blocked, failed claim could be retried, and published claim could not be retried.
- Table and RPC privileges were checked: only `service_role` can read/execute; `anon` and `authenticated` are denied.
- No test rows remain. Production has not been changed.

Configure the following as Cloudflare Pages server-side environment variables/secrets for a Preview environment:
- `FACEBOOK_PAGE_ID`
- `FACEBOOK_PAGE_ACCESS_TOKEN` (minimum Meta Page publishing permissions; never expose to browser code)
- `META_GRAPH_API_VERSION` (a currently supported version such as `vXX.X`)
- `PORTAL_PUBLIC_BASE_URL` (the exact HTTPS base URL for the Preview deployment)

The Page owner must authorize the Meta app and Page publishing permissions. Never provide a Facebook password. No Facebook post is sent until the Page connection is configured.

## Safety rules
- Only an authenticated administrator may approve/reject a pending story.
- Only an explicit transition from pending to approved can initiate Facebook publication.
- Rejected stories and stories still pending are never posted.
- The unique `news_id` primary key plus atomic claim function prevents parallel duplicate sends. A failed attempt may be claimed again; a `publishing` or `published` record is not claimed again automatically.
- If Facebook accepted a post but saving its ID failed, check the Page manually before any retry.
- Page tokens remain server-side and are never returned to the browser or written into the repository.
- This feature is not active on Production; no Production migration, secret, deploy, or Page post has been performed.

## Remaining validation
- Apply migration to Test project only and verify service-role RPC/table permissions.
- Run static CI on this feature branch.
- Run admin approval/rejection tests with real Test Supabase Auth users.
- Verify Meta Page permissions and photo publishing against a controlled test Page.
- An admin-visible failed-post list and retry action now exist in code; they still need authenticated browser/runtime testing.
- Run Cloudflare Preview browser smoke tests before any Production decision.
