# Live video and social links — approved project requirements

Project: **সত্যের সন্ধানে সব সময়**

This file records the user's approved requirements for the public reader website and the future journalist/admin workflows. It is a development checkpoint, not a statement that the feature is already deployed to production.

## Live broadcast on the public website

- The public website should display a real live broadcast in its dedicated Live TV area.
- Support public YouTube Live URLs and Facebook Live video URLs that can be embedded by their respective platforms.
- A journalist may broadcast through Facebook or YouTube; the public website displays the same stream using the platform's official embed/player.
- Starting, changing, and ending the portal's featured stream must remain under authorized admin control. Journalists must never submit or expose private stream keys; only public video/watch URLs may be used.
- When a broadcast ends, keep its portal embed visible for 24 hours measured from the recorded end time.
- After that 24-hour period, automatically hide/remove the embed and live item from the public website. Do not delete the original video from Facebook or YouTube.
- The expired item must not occupy the Live TV viewing area; show the normal no-live placeholder instead.
- Do not remove ordinary published news articles, article images, or unrelated content as part of live expiry.
- If the source platform removes or restricts the video, show a safe unavailable state rather than a broken player.
- Admin must be able to stop or replace a featured stream.

## Official social destinations

- Facebook profile: https://www.facebook.com/profile.php?id=61596431916430
- Facebook Page: https://www.facebook.com/profile.php?id=61596725588111
- YouTube channel ID: UCs1PzF4f_CL2UGub-b8YksA
- YouTube channel URL: https://www.youtube.com/channel/UCs1PzF4f_CL2UGub-b8YksA

Show unobtrusive, recognizable social icons/links in the public website footer (and other suitable responsive locations only if they do not clutter the masthead). Open external destinations safely in a new tab. Use the official profile, page, and channel links above.

## Facebook workplace / employer discoverability for representatives

- Prepare the official Facebook Page and website organization identity so approved representatives can try to select **সত্যের সন্ধানে সব সময়** in Facebook profile > Work and Education / Employment.
- This depends on Facebook's own page indexing and eligibility; do not promise that the organization will always appear in Facebook's selector.
- Do not collect representatives' Facebook passwords or attempt to change their profiles automatically. Provide simple instructions after the official Page is properly configured.

## Localization and design

- Keep the public reader design consistent for Bangla and English visitors; change the interface/content language, not the overall visual identity.
- Keep Live TV, social links, and controls responsive and accessible on phones and desktop.
- Preserve the existing public reading experience, admin authentication, representative accounts/submissions, approval flow, storage, and database protections.

## Release and safety rules

- Keep this work on a non-production integration/staging branch until the user reviews and explicitly approves it.
- Do not apply Supabase SQL migrations, merge to production, or deploy without explicit user approval.
- Verify the 24-hour expiry behavior with a test stream and a controlled test clock before release.
- Never expose Supabase service-role credentials, Facebook credentials, YouTube stream keys, or other secrets in browser code or public repository files.
