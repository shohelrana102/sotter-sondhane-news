# Live video and social links — corrected approved requirements

Project: **সত্যের সন্ধানে সব সময়**

This is the corrected requirement after the owner's clarification. It supersedes any earlier wording that implied an admin must approve each representative's live broadcast before it can start. It is a development specification, not a claim that the feature is already implemented or deployed.

## 1. Representative-started live broadcasts — no pre-approval

- An active, authorized representative can start a live broadcast from the journalist portal without waiting for admin approval.
- Starting a live must not create a pending-approval queue or require the admin to click Approve.
- The representative should provide a live title/topic and start the stream using the approved, secure broadcast workflow.
- The live should be published/embedded for viewers on the public news-reading website and streamed to the official Facebook Page and official YouTube channel at the same time, subject to each platform's live-streaming eligibility, account authorization, and technical limits.
- The goal is one representative-started broadcast reaching all three destinations: (1) Facebook, (2) YouTube, and (3) the public reader website. Merely showing a link on the website is not sufficient.
- Evaluate a secure multistream/encoder approach or supported platform integrations to achieve simultaneous delivery. Do not falsely label a single-platform embed as simultaneous Facebook + YouTube broadcasting.
- Never expose or ask representatives to paste private stream keys into public pages, news text, or client-side code. Use secure server-side handling or a trusted streaming provider. Do not collect Facebook/Google passwords.
- If simultaneous delivery is temporarily unavailable for a platform, show the actual available destination(s) honestly; do not claim all three are live.

## 2. Admin live control — oversight, not pre-approval

- The admin dashboard must show current live broadcasts, representative identity, title/topic, start time, and destination/connection status where available.
- Admin can monitor all active broadcasts and has global moderation/control tools to stop/end a broadcast, remove its portal display, or disable a representative's live permission when necessary.
- Admin control must not block a representative from starting an otherwise authorized live.
- Record who started/ended a broadcast and relevant timestamps for accountability.
- Protect admin stop/moderation actions with server-side authorization; never rely only on hiding buttons in the browser.
- Design for multiple representatives potentially broadcasting at once; do not assume only one global live stream unless a documented product decision is made later.

## 3. Public website display and 24-hour retention

- The public reader website has a clear Live / Live TV area where viewers can watch the available live broadcast(s) directly while reading news.
- When a broadcast ends, keep its portal player/embed available for 24 hours measured from its recorded end time.
- After 24 hours, automatically hide/remove that ended live item and its embed from the public website. The public live area should no longer be occupied by the expired player.
- Do not delete the original recording from Facebook or YouTube. Those platform recordings remain subject to the representative/channel owner's settings and each platform's policies.
- Do not delete ordinary published written news, article images, or unrelated content when a live embed expires.
- If a source platform removes/restricts a recording or embed, show a safe unavailable state rather than a broken player.
- Admin may end a live early; the 24-hour portal-retention timer starts from the actual recorded end time.

## 4. Written news — admin approval required

- Written news submitted by representatives must always enter **Pending** status.
- It must not appear as a published public article until an authorized admin has reviewed and explicitly approved it.
- Admin reviews the facts/content, then approves and publishes, rejects, or deletes the submission as appropriate.
- Suspected fake, misleading, duplicate, or otherwise unacceptable written news can be rejected/deleted by admin.
- Live-stream permission and written-news approval are separate workflows: permission to start a live does not grant permission to publish a written article.

## 5. Official social destinations

- Facebook profile: https://www.facebook.com/profile.php?id=61596431916430
- Facebook Page: https://www.facebook.com/profile.php?id=61596725588111
- YouTube channel ID: UCs1PzF4f_CL2UGub-b8YksA
- YouTube channel URL: https://www.youtube.com/channel/UCs1PzF4f_CL2UGub-b8YksA

Show recognizable, unobtrusive social icons/links in the public website footer and other suitable responsive locations without cluttering the masthead. Open external destinations safely in a new tab.

## 6. Facebook workplace / employer discoverability

- Prepare the official Facebook Page and website organization identity so approved representatives can try to select **সত্যের সন্ধানে সব সময়** in Facebook profile > Work and Education / Employment.
- Availability in Facebook's employer selector depends on Facebook's indexing and eligibility; do not guarantee it.
- Never collect representative Facebook passwords or attempt to change their personal profiles automatically. Provide simple instructions once the official Page is properly configured.

## 7. Localization, design, and preservation

- Keep the public reader design consistent for Bangla and English visitors; language changes should not alter the overall visual identity.
- Keep live viewing, broadcast controls, social links, and status indicators responsive and accessible on phones and desktop.
- Preserve existing admin authentication, representative accounts, written-news approval flow, storage, and database protections.
- Live permissions should be independently manageable from written-news submission permissions.

## 8. Release and safety rules

- Keep implementation on a non-production integration/staging branch until the owner reviews and explicitly approves it.
- Do not apply Supabase SQL migrations, merge to production, or deploy without explicit approval.
- Test simultaneous delivery to Facebook, YouTube, and the public website with authorized test accounts before release.
- Test multiple concurrent representatives, admin moderation/stop controls, written-news pending approval, and 24-hour post-live expiry.
- Never expose Supabase service-role credentials, Facebook credentials, Google credentials, stream keys, or other secrets in browser code or public repository files.

## Implementation status note

The currently inspected `functions/api/live-video.js` in the integration branch is admin-only for starting/ending a single featured stream. It does **not** yet implement representative self-start, simultaneous multistreaming to both platforms, multiple concurrent broadcasts, or the complete admin moderation view. Those are implementation tasks required by this corrected specification. Do not describe them as completed until coded and tested.
