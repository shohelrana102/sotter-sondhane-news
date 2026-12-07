# Facebook Page auto-publication — implementation foundation

## Intended workflow
1. A representative submits a written story.
2. It remains pending and is not sent to Facebook.
3. An administrator reviews and explicitly approves it.
4. The portal publishes the story and makes its canonical HTTPS article URL available.
5. The server-side admin publish workflow claims a one-time Facebook publication record, then calls publishApprovedNewsPhotoToFacebook.
6. The server stores the returned Facebook post ID and timestamp. If Facebook fails, the portal story stays published and the admin sees a retryable Facebook status.

## What is saved in this branch
- functions/_shared/facebook-page-publisher.js: server-only helper for a Facebook Page photo post. It puts the approved story text in the caption and includes the portal article URL.
- The helper is not a public API route and is not imported by browser code.

## Not yet connected / not active
This is a foundation, not an end-to-end feature. It is not wired into the existing admin approval/publish handler, no database idempotency table/RPC has been added, and no Facebook post has been sent. The exact publish handler and news schema must be verified before integration.

## Required setup later
Configure these as Cloudflare Pages server-side secrets/environment variables (never in HTML, visitor JavaScript, GitHub commits, or chat):
- FACEBOOK_PAGE_ID
- FACEBOOK_PAGE_ACCESS_TOKEN — a Page access token with the minimum Meta permissions approved for publishing to the specific Page.
- META_GRAPH_API_VERSION — a currently supported Graph API version.

The Facebook Page and Meta app must be eligible and the token must have the required Page publishing permissions. The user must authorize this connection. Never ask for or store a Facebook password.

## Required integration safeguards
- Only an authenticated portal administrator can trigger the publication workflow.
- Verify the story is explicitly admin-approved and already published on the portal.
- Use an atomic database claim with a unique constraint on portal news ID so retries or duplicate requests cannot create duplicate Facebook posts.
- Persist the Facebook post ID and status (publishing, published, failed) for audit and safe retry.
- Never auto-publish pending, rejected, sensitive, or unapproved stories.
- Keep portal publication successful even if Facebook is temporarily unavailable; show a clear retry status to admin.
- Do not expose Page tokens in API responses, logs, client bundles, or error messages.
- Use an approved, rights-cleared image URL that Facebook can fetch over HTTPS.
- Test against a Page and Meta app in a controlled environment before enabling production posting.

## Acceptance tests for the later integration
- Pending story: no Facebook request.
- Rejected story: no Facebook request.
- Approved + published story: one photo post with title, approved details, image, and canonical portal URL.
- Duplicate admin click/retry: no duplicate post.
- Facebook API failure: story remains published; admin sees failure and can safely retry.
- Missing/expired token or permission: safe error, no secret disclosure.
