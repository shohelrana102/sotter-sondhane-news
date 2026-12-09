const PRODUCTION_HOST = "sotter-sondhane-news.pages.dev";
const PRODUCTION_SUPABASE = "https://juitlxjvqzmuzumlphos.supabase.co";
const TEST_SUPABASE = "https://hycxeszjdaavtnoetinv.supabase.co";

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Static pages remain available. Guard API requests only.
  if (!url.pathname.startsWith("/api/")) {
    return context.next();
  }

  const isProductionHost = url.hostname === PRODUCTION_HOST;
  const expectedSupabase = isProductionHost ? PRODUCTION_SUPABASE : TEST_SUPABASE;

  // Fail closed: never let a preview deployment call production data.
  if (env.SUPABASE_URL !== expectedSupabase) {
    return new Response(JSON.stringify({
      error: isProductionHost
        ? "Production API configuration mismatch. Requests are blocked for safety."
        : "Preview API is safely disabled until Cloudflare Preview environment variables point to the isolated Test Supabase project."
    }), {
      status: 503,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }

  return context.next();
}
