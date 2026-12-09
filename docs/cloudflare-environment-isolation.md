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

## Preview environment variables

Set these separately under Cloudflare Pages > Settings > Environment variables > Preview:

- `PORTAL_ENVIRONMENT=test`
- `SUPABASE_URL=https://hycxeszjdaavtnoetinv.supabase.co`
- `SUPABASE_ANON_KEY`: the Test project's publishable/anon key
- `SUPABASE_SERVICE_ROLE_KEY`: the Test project's service-role secret

Never put a service-role key in `config.js`, HTML, client JavaScript, GitHub source, or any
browser-visible setting. Enter it only in Cloudflare's encrypted server-side environment variables.

After changing environment variables, trigger a fresh Pages deployment. Verify the Preview API
returns a safe 503 until its Test environment is configured, then verify it authenticates only
against the Test project. Verify Production remains configured for the Production project.

Do not run migrations or create test users in Production as part of Preview QA.
