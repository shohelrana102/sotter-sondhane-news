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


## 9. Expanded requirement — complete admin-panel control of live video

The owner's additional clarification: **the admin panel must provide complete operational and moderation control over the live-video system.** This section expands the admin-control requirements above and must be treated as mandatory.

- Provide a dedicated **Live Control Center** in the admin panel, not merely a status label or a single stop button.
- Show every live session in one dashboard, including concurrent sessions, with representative/account, title/topic, session ID, start time, elapsed duration, current state, portal player visibility, and each destination's actual connection/status (Facebook, YouTube, website player).
- For each session, authorized admin controls must include: view/monitor where supported; stop/end the broadcast; hide/remove or restore its display on the portal; inspect destination errors/status; and review its event history.
- Provide global controls to pause/disable new representative live starts, re-enable them, and independently manage live permission for an individual representative. These controls must not silently change that representative's written-news permissions.
- Allow admin to choose which active/ended live sessions are featured or ordered in the public Live / Live TV area, without altering the underlying platform recordings.
- Admin must be able to remove an expired/unavailable/broken portal embed from public display, while preserving Facebook/YouTube originals and unrelated articles/media. Any restore action must respect the 24-hour portal-retention rule unless the owner later explicitly changes it.
- Admin may end a representative's live at any time. Record the actual end timestamp and start the 24-hour portal expiry from that timestamp.
- Include an auditable activity log: who started the session, which representative account was used, who changed visibility/featured status or permissions, who stopped it, timestamps, and platform errors/results where available.
- All admin actions, global pause switches, representative permission changes, and session state transitions must be validated and enforced server-side with role checks. Browser-only controls are insufficient.
- Use confirmation for disruptive actions (ending a live, disabling a representative, global pause); display clear success/failure feedback based on the server's actual result.
- If a platform's API/provider does not expose a control or status, label that limitation honestly. Do not pretend the admin can delete or stop an external platform recording when only portal embedding is controlled.
- The admin dashboard is an oversight/control center, **not a pre-approval gate**: an authorized representative's live may start without prior admin approval, subject to account permission and global live availability.

## 10. Session stop permissions — owner clarification (mandatory)

- The representative who starts a live session is allowed to stop/end **that same session** from their own representative portal.
- An authorized admin is also allowed to stop/end **any** representative's live session from the admin Live Control Center.
- A different representative must **never** be allowed to stop, end, pause, or take control of another representative's session.
- Enforce session ownership on the server: the authenticated representative may stop only a session whose immutable `started_by` / owner account ID matches their own account ID. Do not trust a session ID supplied by the browser without checking ownership.
- Admin override is a separate privileged server-side permission. A representative must not gain admin stop rights by changing client-side requests or UI state.
- Apply the same ownership boundary to any representative-facing session controls (such as pause/resume, if supported): only the session owner may control their own session; admins may moderate any session. If pause/resume is not supported by the streaming provider, do not display a fake control.
- Record whether a session was stopped by its owner or by an admin, including actor ID, role, session ID, and timestamp. Unauthorized attempts must be rejected and logged where appropriate.
- Test explicitly: owner can stop own live; admin can stop any live; representative A cannot stop representative B's live, including by directly calling the API with B's session ID.

## 11. Free-first launch and cost policy — owner clarification (mandatory)

The owner wants the portal to launch and operate initially without paid subscriptions or paid streaming services. The portal may explore revenue later, but no paid service, subscription, paid relay, or recurring infrastructure upgrade may be enabled without the owner's explicit approval.

- Prefer free tools and platform-native features for the initial test and launch, including OBS Studio where a computer-based workflow is practical, and a YouTube live embed on the public website where technically and policy-appropriate.
- Facebook Live and YouTube Live platform features may be available without a platform subscription, but eligibility, account restrictions, feature access, bandwidth, mobile/data usage, and platform policies still apply. Do not promise eligibility based only on follower count.
- Investigate whether a free, locally run OBS multistream method can reliably send one broadcast to the official Facebook Page and YouTube channel at the same time. This may require a computer, suitable upload bandwidth, setup by the broadcaster, and platform-specific authorization. Do not assume that a free hosted cloud relay exists.
- A website YouTube embed can make the YouTube broadcast watchable on the portal without a separate paid video-hosting service, but it is not an independent third streaming destination. Explain this accurately: the portal player is displaying the YouTube stream.
- Do not claim that browser-based one-click broadcasting by many remote representatives to Facebook + YouTube + portal, with multiple concurrent sessions and centralized relay, can be delivered free unless the chosen architecture is verified and its limits/costs are documented.
- If the full requested experience requires a paid relay, managed streaming provider, additional server compute/bandwidth, or paid API tier, keep that capability disabled and present the cost/benefit to the owner for a decision. Never activate a trial that converts to a paid plan without explicit consent.
- Separate unavoidable user internet/data charges from service subscriptions and hosting charges. Do not describe all streaming as cost-free when the broadcaster's connectivity may incur charges.
- Stage the free-first implementation transparently: (1) validate the free OBS + platform workflow with authorized test accounts; (2) embed the eligible YouTube live stream on the portal and show truthful destination status; (3) only later consider automated hosted multistreaming if the owner approves a budget.
- Maintain the same security rules in the free phase: never place stream keys, OAuth tokens, or private credentials in public code or ask users to disclose their Facebook/Google passwords.


## 12. New owner requirements — concurrent representative live details (2026-12-07)

- Multiple authorized representatives must be able to start and run live sessions simultaneously. One representative's active session must never block another representative from starting a separate session.
- Admin may also start an independent session while representatives are live.
- Each session must have mandatory fields validated on the server before it can start:
  - live headline/title;
  - live origin/location (where the representative is broadcasting from);
  - short description/summary of the subject being covered.
- A blank or invalid required field must prevent session creation. Store the values with that session and show them in public live cards and the admin Live Control Center.
- Retain the existing ownership rule: the representative can end only their own session; an admin can end any session. Sessions are independent, and ending one must not affect other representatives' sessions.
- The session model/API must support multiple concurrent rows with unique session IDs; a single fixed row such as `id=1` is not acceptable.
- The existing live-video implementation is still single-session/admin-only. Do not present the new concurrent workflow as implemented until the database migration, server-side role/ownership API, representative UI, admin controls, and concurrency tests are complete.
