const PRODUCTION_HOST = "sotter-sondhane-news.pages.dev";

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Static pages remain available. Guard API requests only.
  if (!url.pathname.startsWith("/api/")) {
    return context.next();
  }

  const isProductionHost = url.hostname === PRODUCTION_HOST;
  const expectedEnvironment = isProductionHost ? "production" : "test";

  // Cloudflare must define PORTAL_ENVIRONMENT separately for Production and Preview.
  // Fail closed: never allow Preview API calls unless Preview is explicitly marked test.
  if (env.PORTAL_ENVIRONMENT !== expectedEnvironment) {
    return new Response(JSON.stringify({
      error: isProductionHost
        ? "Production API environment marker mismatch. Requests are blocked for safety."
        : "Preview API is safely disabled until Cloudflare Preview variables are configured for the isolated Test Supabase project."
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
