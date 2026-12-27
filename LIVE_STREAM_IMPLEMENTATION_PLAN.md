# Live Streaming Implementation Plan

Project: সত্যের সন্ধানে সব সময়
Branch: design/newsroom-refresh-2026-12-08
Status: implementation specification only — not production-ready

## Existing implementation found
- `functions/api/live-sessions.js` accepts public-list GET and authenticated session actions.
- Representatives currently submit an already-live YouTube or Facebook URL; the API does not start a phone camera stream.
- One active session per representative is enforced by the existing database constraint (verified in QA notes).
- A representative may end only their own session; the API checks the authenticated user against `started_by`.
- Admin can change the global representative-live permission, an individual representative's live permission, feature a session, and hide/show a session.
- Ended sessions remain visible for up to 24 hours; original Facebook/YouTube platform copies are not deleted.
- The public homepage currently loads `/api/live-sessions` and displays the sessions.

## Owner-approved product rules
1. A representative can start and end only their own live session.
2. Representatives and public visitors can watch other representatives' active public streams.
3. Only an admin can pause, resume, or permanently delete any representative's session.
4. An admin action on one session must not affect another session.
5. Admin actions must be audit logged with actor, timestamp, session, action, and reason where supplied.
6. Permanent deletion requires an explicit confirmation in the admin UI and a server-side confirmation flag.
7. A paused session can be resumed only by an admin.
8. Multiple representatives may stream concurrently; each session has an isolated owner/session identity.
9. Representatives must accept the live broadcast policy before starting.
10. Any temporary portal-side recording/cache must expire and be deleted within 24 hours. Durable archives remain on Facebook/YouTube subject to their own settings and policies.

## Important technical boundary
The current feature is link registration and embedding only. It does not capture the phone camera, create an ingest stream, relay to multiple destinations, or guarantee concurrent broadcast capacity. Do not label it as camera-originated multistreaming until a real ingest/relay provider or self-hosted media pipeline has been selected, integrated, load-tested, and verified with real Facebook/YouTube accounts.

The production design must use a provider adapter so the portal can later connect to a supported WebRTC/RTMP ingest and relay service without coupling authorization rules to that vendor. Provider credentials and stream keys must remain server-side and must never be returned to public clients.

## Required data model additions (migration draft must be reviewed against the actual live schema before execution)
- Add a per-session lifecycle state capable of representing live, paused, ended, and deleted/retired states without conflating pause with end.
- Store pause/resume timestamps and actor IDs.
- Store provider ingest/playback references as private server-side fields; expose only safe playback URLs/tokens to authorized viewers.
- Add a policy-accepted timestamp and policy version to each session.
- Keep owner identity immutable after creation.
- Preserve per-representative active-session uniqueness, adjusted so paused sessions continue to reserve that representative's single active slot.
- Keep an audit log for start, end, pause, resume, delete, permission changes, failed unauthorized attempts, and provider errors.

## API authorization requirements
- Authenticate with Supabase Auth and derive the actor from the verified access token only.
- Resolve admin status from the existing server-verified admin RPC; never trust client role/user metadata.
- Representative start: require active representative profile, individual live permission, global permission, and policy acceptance.
- Representative end: require session owner match and an active/paused session owned by that representative.
- Admin pause/resume/delete: require server-verified admin status; never permit representative actions for these operations.
- Admin pause/resume/delete must target one session ID and use conditional updates to avoid races.
- Deletion must be a soft-retirement state plus immediate removal from public listings; physical cleanup of provider/temp assets must be attempted and audited. Do not delete the audit trail.
- Public session listing must omit owner IDs, provider secrets, ingest URLs, and internal authorization data.
- Fail closed if settings, authorization, or audit-critical state cannot be verified.

## UI requirements
- Representative portal: clear “লাইভ শুরু করুন” flow, camera/microphone permission handling, preview, connection state, end-own-live control, policy acceptance, and read-only cards for all other public live sessions.
- Admin panel: per-session pause, resume, permanently delete (with confirmation), plus audit history and per-session status. Global start permission remains separate from per-session moderation.
- Homepage: one featured primary player and remaining active sessions as smaller cards; player selection must not transfer control to the viewer.
- Provide accessible connection/error states and mobile-first controls.

## 24-hour media retention
- Do not save raw camera recordings to the portal's permanent news-image bucket.
- If provider or relay generates temporary files, enforce server-side expiry and scheduled deletion within 24 hours; log cleanup failures and retry.
- Platform archives on Facebook/YouTube are external and are not controlled by portal deletion.

## Required validation before release
- Automated authorization tests: representative A cannot stop, pause, resume, or delete representative B's session; representative A can end only A's own session.
- Admin can pause/resume/delete one session without affecting concurrent sessions.
- Paused sessions remain reserved and are not shown as actively live to the public.
- Public API never leaks owner IDs, provider secrets, ingest URLs, or admin audit details.
- Race/concurrency tests for simultaneous starts, pause/end, resume/delete, and multiple owners.
- Policy acceptance is required and versioned.
- 24-hour cleanup test with failure/retry behavior.
- Real Auth role tests, real Android camera/microphone tests, remote viewer tests, provider integration tests, and capacity/load tests.
- Preview/browser smoke tests must pass before production review.

## Release guardrail
This branch is isolated. Do not merge to main, deploy production, apply migrations to production Supabase, or activate any paid streaming provider without separate explicit owner approval. The current release candidate remains NOT APPROVED FOR PRODUCTION.


## Implementation progress — 2026-12-08
Implemented on the isolated design branch:
- Added `migrations/20261208_live_moderation_lifecycle.sql` with live/paused/ended/deleted lifecycle, pause/resume/retirement actor timestamps, and policy acceptance metadata. Paused sessions keep `is_live=true` so the existing one-active-session-per-owner index reserves the owner's slot.
- Extended `functions/api/live-sessions.js` with admin-only pause, resume, and soft-retirement actions; server-side DELETE confirmation; lifecycle state in the response; public listing excludes paused/deleted sessions; start requires the current policy version and explicit acceptance.
- Added admin dashboard controls for pausing, resuming, ending and permanently retiring one session at a time. Existing global and representative permission controls remain.
- Added representative policy consent before submitting an existing platform Live URL.
- Added static validation assertions for server-side admin gate, representative ownership check, deletion confirmation, policy acceptance, UI controls, and migration fields.
- Fixed a pre-existing malformed string concatenation in `admin.js` that prevented JavaScript parsing.

## Verification result
- GitHub Actions static-validation run #55 for commit `a1f22bc05ef847cdacea275a506f8259db368be7`: **PASS**.
- This is a source/static check only. It does not prove the SQL migration executes on the actual test database, does not prove real Supabase Auth/RPC behavior, and does not validate concurrent runtime requests or browser rendering.

## Still not implemented / not release-ready
- Phone camera/microphone capture and a real WebRTC/RTMP ingest pipeline.
- Relay/multistream to Facebook and YouTube; no provider selected or credentials configured.
- Scheduled cleanup for any provider-side temporary media; current portal records retain ended sessions for 24 hours, and soft-deleted sessions are hidden immediately. External platform archives remain outside portal control.
- Test-Supabase migration execution and real multi-user authorization tests.
- Android device camera/microphone, real remote viewer, Facebook/YouTube embed, and load/concurrency tests.
- Cloudflare preview browser smoke test.

Release remains **NOT APPROVED FOR PRODUCTION**. Do not apply this migration to production, merge to main, deploy production, or enable paid provider services without separate explicit owner approval.


## Representative dashboard design progress — 2026-12-08
- Extended dashboard-design.css with a dedicated representative workspace layer while preserving existing HTML IDs, form names, and JavaScript handlers.
- Added a clearer representative profile card, role/status styling, profile-photo/logout action layout, distinct live panel, responsive two-column live/news forms on wide screens, stacked single-column forms on mobile, and card grids for the representative's live sessions and submitted news.
- Added visible keyboard-focus treatment; reduced-motion-aware behavior already present in the shared stylesheet is retained.
- No authentication, news submission, image upload, live-session API, or authorization logic was intentionally changed for this design pass.
- Source checks: stylesheet braces balanced; dashboard links the stylesheet; representative-specific selectors, live/news form layout, mobile breakpoint, and focus styles are present.
- Not yet verified: rendered browser screenshots, real Android/iOS viewport behavior, accessibility audit, or end-to-end form/auth flows. The repository workflow was not triggered for this CSS-only commit, so this is not a GitHub Actions PASS.
