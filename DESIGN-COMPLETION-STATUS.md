# Design completion checkpoint — 2026-12-05

Working branch: `design/complete-newsroom-suite-2026-12-05`
Base: `design/premium-newsroom-2026-12-05`

This branch is isolated from `main` and production. No deployment, merge, Supabase migration, or production setting has been changed.

## Design direction to preserve
- One consistent premium newsroom visual identity across the public reader, representative portal, and admin dashboard.
- The same layout and visual design for Bangladesh and international visitors; only the interface language changes (Bengali / English).
- Responsive desktop and mobile layouts.
- Portal identity: “সত্যের সন্ধানে সব সময়”; slogan: “সত্য প্রকাশে নির্ভীক, জনতার পাশে সর্বদা”.
- Microphone identity mark, deep newsroom green, restrained gold accent, clear typography, editorial hierarchy, accessible contrast and spacing.
- Preserve all existing authentication, representative applications, approval workflows, publishing, image upload, social sharing, and Supabase integrations.

## Audit findings at branch creation
- The public homepage already has a newer newsroom-style layout in `index.html`.
- The shared `style.css` contains older/general styles plus newer homepage-scoped styles; it needs consolidation and responsive review.
- `admin.html` still contains substantial inline legacy styling and a reference to `dashboard-design.css`; its full design and stylesheet availability need verification.
- `reporter-dashboard.html` still contains substantial inline legacy styling and also references `dashboard-design.css`; its full design and stylesheet availability need verification.
- The representative application, login, password-reset, and profile pages also need a consistent visual audit.
- The public homepage includes a Live TV placeholder/integration surface; do not imply a live broadcast is operational unless its source is configured and verified.

## Completion checklist
- [ ] Consolidate shared design tokens and typography without changing application logic.
- [ ] Finish public homepage, article/reader pages, navigation, category views, and news cards.
- [ ] Finish representative application, login, dashboard, profile, news submission, and status views.
- [ ] Finish admin login, dashboard, review queues, representative management, publishing form, and live-video controls.
- [ ] Verify the same design language on mobile and desktop.
- [ ] Verify Bengali and English layouts without translating or losing submitted story content.
- [ ] Check accessibility basics: keyboard focus, labels, contrast, touch targets, and reduced-motion behavior.
- [ ] Run HTML/CSS/JS checks and regression checks for existing features.
- [ ] Review all changes before requesting approval for merge or production deployment.

## Safety rules
- Never edit or deploy directly to `main` as part of this design task.
- Do not change Supabase schema, credentials, Cloudflare settings, or production data for visual-only work.
- Keep changes in this branch until the user explicitly approves the next step.
