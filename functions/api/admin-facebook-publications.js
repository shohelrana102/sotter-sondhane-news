import { publishApprovedNewsPhotoToFacebook } from "../_shared/facebook-page-publisher.js";

export async function onRequest({ request, env }) {
  const requestOrigin = new URL(request.url).origin;
  const suppliedOrigin = request.headers.get("Origin");
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", "Access-Control-Allow-Origin": requestOrigin, "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", Vary: "Origin" };
  const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
  if (suppliedOrigin && suppliedOrigin !== requestOrigin) return reply({ error: "অনুরোধের উৎস অনুমোদিত নয়।" }, 403);
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (!["GET", "POST"].includes(request.method)) return reply({ error: "শুধু GET ও POST গ্রহণযোগ্য।" }, 405);

  try {
    const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceKey, SUPABASE_ANON_KEY: anonKey } = env;
    if (!url || !serviceKey || !anonKey) return reply({ error: "সার্ভারের Supabase সেটিংস পাওয়া যায়নি।" }, 500);
    const authorization = request.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "অ্যাডমিন লগইন প্রয়োজন।" }, 401);
    const userResponse = await fetch(url + "/auth/v1/user", { headers: { apikey: anonKey, Authorization: authorization } });
    if (!userResponse.ok) return reply({ error: "লগইন যাচাই করা যায়নি।" }, 401);
    const user = await userResponse.json();
    const dbHeaders = { apikey: serviceKey, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json" };
    const adminResponse = await fetch(url + "/rest/v1/portal_admins?user_id=eq." + encodeURIComponent(user.id) + "&select=user_id", { headers: dbHeaders });
    if (!adminResponse.ok) return reply({ error: "অ্যাডমিন অনুমতি যাচাই করা যায়নি।" }, 500);
    if (!(await adminResponse.json()).length) return reply({ error: "শুধু অ্যাডমিন এই কাজ করতে পারবেন।" }, 403);

    if (request.method === "GET") {
      const rowsResponse = await fetch(url + "/rest/v1/facebook_news_publications?status=eq.failed&select=news_id,status,attempts,last_error,updated_at&order=updated_at.desc", { headers: dbHeaders });
      if (!rowsResponse.ok) return reply({ error: "ব্যর্থ Facebook পোস্টের তালিকা পাওয়া যায়নি।" }, 500);
      const rows = await rowsResponse.json();
      if (!rows.length) return reply({ items: [] });
      const ids = rows.map(row => row.news_id).filter(id => Number.isSafeInteger(Number(id)));
      const newsResponse = await fetch(url + "/rest/v1/news?id=in.(" + ids.map(encodeURIComponent).join(",") + ")&select=id,title,status", { headers: dbHeaders });
      if (!newsResponse.ok) return reply({ error: "সংবাদের তথ্য পাওয়া যায়নি।" }, 500);
      const newsById = new Map((await newsResponse.json()).map(item => [String(item.id), item]));
      return reply({ items: rows.map(row => ({ ...row, news: newsById.get(String(row.news_id)) || null })) });
    }

    const input = await request.json();
    const newsId = String(input.id || "");
    if (!/^[0-9]+$/.test(newsId)) return reply({ error: "সংবাদ আইডি সঠিক নয়।" }, 400);
    const publicationResponse = await fetch(url + "/rest/v1/facebook_news_publications?news_id=eq." + encodeURIComponent(newsId) + "&select=news_id,status", { headers: dbHeaders });
    if (!publicationResponse.ok) return reply({ error: "প্রকাশনার অবস্থা যাচাই করা যায়নি।" }, 500);
    const publication = (await publicationResponse.json())[0];
    if (!publication || publication.status !== "failed") return reply({ error: "শুধু ব্যর্থ Facebook পোস্ট পুনরায় পাঠানো যাবে।" }, 409);

    const newsResponse = await fetch(url + "/rest/v1/news?id=eq." + encodeURIComponent(newsId) + "&select=id,title,body,image_url,status", { headers: dbHeaders });
    if (!newsResponse.ok) return reply({ error: "সংবাদের তথ্য পাওয়া যায়নি।" }, 500);
    const news = (await newsResponse.json())[0];
    if (!news || news.status !== "approved") return reply({ error: "ওয়েবসাইটে অনুমোদিত নয় এমন সংবাদ Facebook-এ পাঠানো যাবে না।" }, 409);

    const claimResponse = await fetch(url + "/rest/v1/rpc/claim_facebook_news_publication", { method: "POST", headers: dbHeaders, body: JSON.stringify({ p_news_id: Number(newsId) }) });
    if (!claimResponse.ok) return reply({ error: "পুনঃপ্রচারের অনুমতি নেওয়া যায়নি।" }, 500);
    if (await claimResponse.json() !== true) return reply({ error: "অন্য একটি অনুরোধে পোস্টটি ইতিমধ্যে প্রক্রিয়াধীন বা প্রকাশিত হয়েছে।" }, 409);

    try {
      const baseUrl = env.PORTAL_PUBLIC_BASE_URL;
      if (!baseUrl || !baseUrl.startsWith("https://")) throw new Error("PORTAL_PUBLIC_BASE_URL server setting is missing or invalid.");
      const articleUrl = new URL("/news/" + encodeURIComponent(newsId), baseUrl).toString();
      const result = await publishApprovedNewsPhotoToFacebook({ env, news: { id: news.id, title: news.title, details: news.body, imageUrl: news.image_url, articleUrl, status: "published", adminApproved: true } });
      const saved = await fetch(url + "/rest/v1/facebook_news_publications?news_id=eq." + encodeURIComponent(newsId), { method: "PATCH", headers: { ...dbHeaders, Prefer: "return=minimal" }, body: JSON.stringify({ status: "published", facebook_post_id: result.facebookPostId, published_at: result.publishedAt, last_error: "" }) });
      if (!saved.ok) return reply({ ok: true, facebook_status: "reconciliation_required", message: "Facebook-এ পোস্ট হয়েছে, কিন্তু রেকর্ড সংরক্ষণ হয়নি। Page যাচাই না করে আবার পোস্ট করবেন না।" });
      return reply({ ok: true, facebook_status: "published", message: "Facebook Page-এ সংবাদটি পুনরায় প্রকাশ হয়েছে।" });
    } catch (error) {
      const message = String(error && error.message || "Facebook প্রকাশ ব্যর্থ হয়েছে।").slice(0, 500);
      await fetch(url + "/rest/v1/facebook_news_publications?news_id=eq." + encodeURIComponent(newsId), { method: "PATCH", headers: { ...dbHeaders, Prefer: "return=minimal" }, body: JSON.stringify({ status: "failed", last_error: message }) });
      return reply({ error: "পুনঃপ্রকাশ ব্যর্থ হয়েছে: " + message }, 502);
    }
  } catch {
    return reply({ error: "সার্ভারে সমস্যা হয়েছে।" }, 500);
  }
}
