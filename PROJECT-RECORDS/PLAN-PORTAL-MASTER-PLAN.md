# সত্যের সন্ধানে সব সময় — Master Portal Plan

**Repository:** shohelrana102/sotter-sondhane-news  
**Status:** Planning/specification saved on integration branch. This document records agreed requirements; it does not claim that every feature is implemented or deployed.

## 1. Core identity and editorial direction
- Portal name: **সত্যের সন্ধানে সব সময়**.
- Slogan/brand line: **সত্যের সন্ধানে সব সময়**; preferred editorial tagline: **সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা**.
- Use a polished, modern, international-standard newsroom design with a distinctive identity and a microphone/newsroom-inspired logo concept.
- Editorial purpose: independent, fact-focused public-interest journalism, including the voices of vulnerable people and people facing injustice.
- Do not make unsupported claims, publish allegations as established facts, or sacrifice verification for speed.

## 2. Public reader website and bilingual experience
- Build a polished public homepage and article-reading experience, responsive on mobile and desktop.
- Bangladesh visitors should see Bangla by default; international visitors can switch to English.
- Bangla and English versions must retain the same visual identity and information architecture; language changes should change language, not redesign the site.
- Provide clear navigation for Home, Latest News, journalist/representative applications, About, and other agreed sections.
- Include clear news categories, latest-news presentation, article pages, share controls, and a dedicated Live / Live TV area.
- Prepare pages and article metadata for search-engine discovery (semantic titles, descriptions, canonical URLs, structured news/article data, sitemap and robots configuration where appropriate). Do not promise Google indexing or ranking.
- Public reading remains open; account access is required for authorized representative submission tools.

## 3. Admin and representative portals
- Redesign the admin dashboard and representative portal to match the public site's professional visual system.
- Preserve existing working authentication, accounts, submissions, approval workflows, Supabase storage, database constraints, and security protections.
- Admin tools should make pending items, published items, representative status, applications, live broadcasts, and moderation actions easy to review.
- All sensitive permissions and destructive actions must be enforced server-side, not merely hidden in the browser.

## 4. Representative recruitment and access
- Application page title: **সাংবাদিক / প্রতিনিধি নিয়োগ আবেদন**.
- Use the role term **প্রতিনিধি**, not “রিপোর্টার”, for role labels and portal permissions.
- Required role options exactly:
  1. উপজেলা প্রতিনিধি
  2. জেলা প্রতিনিধি
  3. বিভাগীয় প্রতিনিধি
  4. বিশেষ প্রতিনিধি
  5. প্রবাসী প্রতিনিধি
  6. জাতীয় প্রতিনিধি
  7. আন্তর্জাতিক প্রতিনিধি
- Application fields previously agreed as mandatory include citizenship, expatriate status, current country of residence, and the location/area where the applicant will collect news. Keep all agreed application fields mandatory.
- No unrestricted self-registration for representative access. New accounts are created/invited or enabled through admin-controlled approval.
- Admin can review applications, approve or reject them, suspend/revoke representative permissions, and delete accounts/applications where appropriate.
- Representative contact email to display in the journalist account: sottersondhanesobsomoy121@gmail.com.

## 5. Written news workflow and categories
- Representative-submitted written news must always enter **Pending**.
- A written article must not become public until an authorized admin has reviewed and explicitly approved it.
- Admin can approve/publish, reject, or delete fake, misleading, duplicate, or otherwise unacceptable submissions.
- Live-broadcast permission is separate from written-news submission and publication permission.
- Preserve duplicate-news protections, including protections against near-identical submissions, and preserve existing safeguards.
- Agreed news categories include: খেলাধুলার খবর, রাজনৈতিক খবর, আন্তর্জাতিক খবর, সড়ক দুর্ঘটনা, আত্মহত্যা, জনদুর্ভোগ, সারাদেশে, গল্প, কবিতা, আইন-কানুন, সোশ্যাল মিডিয়া, অর্থনীতি.
- Support an optional/appropriate live-video reference or related live coverage without bypassing written-news approval.

## 6. Live broadcasting requirements
- Follow the complete, corrected requirements in **PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md**.
- An active authorized representative can start a live from the representative portal without pre-approval from admin.
- Target simultaneous delivery to the official Facebook Page, official YouTube channel, and the public website player. A single-platform embed must not be described as true multistreaming.
- Admin can monitor and moderate active broadcasts, stop a live, remove its portal display, and independently disable a representative's live permission.
- Multiple representatives may broadcast concurrently.
- Ended live embeds remain on the portal for 24 hours from the actual end time, then expire from the portal only. Do not delete Facebook/YouTube originals or unrelated portal articles/media.
- Use secure server-side credentials or a trusted streaming provider. Never expose stream keys or platform secrets in client-side code or public repository files.

## 7. Journalist Protection Desk
- Plan a Journalist Protection Desk on the public homepage, in the representative portal, and in the admin review area.
- It should support safety/legal concern reporting and a responsible admin review workflow.
- Explain privacy limits honestly. Do not promise absolute anonymity, guaranteed confidentiality, legal protection, or guaranteed outcomes.
- Restrict access to sensitive reports and avoid exposing reporter identities or sensitive details publicly.

## 8. Official social links and identity
- Facebook profile: https://www.facebook.com/profile.php?id=61596431916430
- Official Facebook Page: https://www.facebook.com/profile.php?id=61596725588111
- YouTube channel ID: UCs1PzF4f_CL2UGub-b8YksA
- YouTube channel: https://www.youtube.com/channel/UCs1PzF4f_CL2UGub-b8YksA
- Display recognizable, unobtrusive social links/icons in the footer and suitable responsive locations; do not overcrowd the masthead.
- Prepare the official Facebook Page identity so approved representatives can try to select the portal as their employer in Facebook Work and Education. Facebook controls whether the Page appears in its selector; do not guarantee availability and never collect personal Facebook passwords.

## 9. Existing project and technical preservation
- Existing stack includes GitHub, Cloudflare Pages, and Supabase.
- Existing Supabase project URL: https://juitlxjvqzmuzumlphos.supabase.co. Never expose service-role keys or other secrets in source code.
- Existing public storage bucket: news-images. Preserve working image upload and access behavior.
- Preserve current admin login, representative login, representative submissions, admin approval/publishing, share links, required news image behavior, duplicate protection, and account-management controls.
- Do not replace or weaken existing database policies, RLS, or server-side authorization just to make a UI feature work.
- Keep new work on a non-production integration/staging branch until reviewed.

## 10. Release discipline and implementation checklist
- This master plan and the live/social specification are saved as planning documents, not proof of implementation.
- Before release, inspect the actual repository and current production state; do not assume old branches or previews are deployed.
- Implement in small, reviewable steps and test on staging.
- Test mobile and desktop, Bangla and English, admin and representative roles, image upload, written-news Pending/approval, duplicate protection, and all moderation permissions.
- For live broadcasting, test authorized Facebook/YouTube destinations, simultaneous delivery, concurrent representatives, platform failure states, admin stop controls, and the 24-hour portal-only expiry.
- Do not merge to the production branch, apply Supabase migrations, change production settings, or deploy without the owner's explicit approval.
- Never commit API tokens, passwords, OAuth secrets, Supabase service-role keys, or stream keys.

## 11. Current implementation status
- This file is a requirements and continuity record.
- The corrected live/social specification is in **PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md**.
- Features must be verified against the current code before being described as implemented. In particular, representative self-start, simultaneous Facebook + YouTube multistreaming, multiple concurrent live sessions, and full live moderation remain implementation work unless subsequently coded and tested.


## 12. Additional owner clarification — full admin control of live video

The admin panel must include a dedicated Live Control Center that can oversee and operate the complete live system. It must list all concurrent sessions and show representative, title, start time, duration, session state, portal visibility, and actual Facebook/YouTube/website destination status. Authorized admins must be able to monitor sessions, stop/end any live, hide or restore its portal display, manage featured/order display, inspect errors and event history, globally pause/re-enable representative live starts, and independently enable/disable each representative's live permission. These controls must not change written-news permissions. All controls and permission checks must be enforced server-side and recorded in an audit log with actor and timestamps. Ending a live starts the 24-hour portal-only retention timer from its actual end time; it must not delete external platform recordings or unrelated content. The dashboard is for oversight and moderation, not prior approval of each representative's live. See section 9 of PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md for the detailed acceptance requirements.



## 13. Additional owner clarification — who can stop a live

The representative who started a live can stop only their own session. An authorized admin can stop any representative's session from the admin panel. No other representative may stop, end, pause, or take control of someone else's live. Enforce this on the server using the authenticated account ID matched against the session's immutable owner/started_by ID; do not rely on browser UI restrictions. Admin override must use a separate privileged server-side authorization check. Log the actor, role, session, and timestamp. Test owner-stop, admin-stop-any, and representative-cannot-stop-another-representative cases, including direct API attempts. Detailed acceptance rules are in section 10 of PLAN-LIVE-AND-SOCIAL-REQUIREMENTS.md.

