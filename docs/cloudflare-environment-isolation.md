# Cloudflare Pages environment isolation

The browser config selects the production Supabase project only on the exact canonical host
`sotter-sondhane-news.pages.dev`. All preview and unknown hosts select the isolated Test project.

The API middleware fails closed unless the Cloudflare Pages environment has the matching
`PORTAL_ENVIRONMENT` marker. This prevents preview APIs from accidentally using Production.

## Production environment variables

Set these under Cloudflare Pages > Settings > Environment variables > Production:

- `PORTAL_ENVIRONMENT=production`
- `SUPABASE_URL=https://juitlxjvqzmuzumlphos.supabase.co`
- `SUPABASE_ANON_KEY`: the Production publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY`: the Production service-role secret
- `AUTO_PUBLISH_CRON_SECRET`: a random secret of at least 32 characters; store the same value in GitHub Actions Secrets under the exact name `AUTO_PUBLISH_CRON_SECRET`

## Preview environment variables

Set these separately under Cloudflare Pages > Settings > Environment variables > Preview:

- `PORTAL_ENVIRONMENT=test`
- `SUPABASE_URL=https://hycxeszjdaavtnoetinv.supabase.co`
- `SUPABASE_ANON_KEY`: the Test project's publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY`: the Test project's service-role secret
- `SAFETY_RATE_LIMIT_SALT`: optional random salt used when hashing the client IP for rate limiting; do not use personal data

Never put a service-role key in `config.js`, HTML, client JavaScript, GitHub source, or any
browser-visible setting. Enter it only in Cloudflare's encrypted server-side environment variables.

After changing environment variables, trigger a fresh Pages deployment. Verify the Preview API
returns a safe 503 until its Test environment is configured, then verify it authenticates only
against the Test project. Verify Production remains configured for the Production project.

Do not run migrations or create test users in Production as part of Preview QA.


## Auto-publish scheduler

The GitHub Actions workflow `.github/workflows/auto-publish.yml` runs every 15 minutes on the default branch. It is inactive until `AUTO_PUBLISH_CRON_SECRET` is configured in both:
- Cloudflare Pages Production encrypted environment variables.
- GitHub repository Settings > Secrets and variables > Actions > New repository secret.

Use the same randomly generated value in both places (at least 32 characters). Do not paste it into chat or source code. Redeploy Pages after changing Cloudflare variables. The scheduler is still safe while the database switch is OFF. The database setting defaults to disabled, and the first-release allowlist only includes `গল্প` and `কবিতা`; all news categories remain subject to explicit editor approval.

## Release safety

The design branch is not production-ready until the Preview variables are entered, the API environment guard is verified in Preview, real test accounts are created in the isolated Test project, and mobile/desktop browser flows are manually exercised. Do not merge this branch or enable auto-publish before those checks.
