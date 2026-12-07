import { publishApprovedNewsPhotoToFacebook } from "../_shared/facebook-page-publisher.js";

export async function onRequest({ request, env }) {
  const requestOrigin = new URL(request.url).origin;
  const suppliedOrigin = request.headers.get("Origin");
  if (suppliedOrigin && suppliedOrigin !== requestOrigin) return new Response(JSON.stringify({ error: "অনুরোধের উৎস অনুমোদিত নয়।" }), { status: 403, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  const origin = requestOrigin;
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin"
  };
  const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
  if (request.method === "OPTIONS") return new Response(null, { headers });
  if (request.method !== "POST") return reply({ error: "শুধু POST অনুরোধ গ্রহণযোগ্য।" }, 405);

  try {
    const supabaseUrl = env.SUPABASE_URL;
    const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !serviceKey || !anonKey) return reply({ error: "সার্ভারের Supabase সেটিংস পাওয়া যায়নি।" }, 500);

    const authorization = request.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "অ্যাডমিন লগইন প্রয়োজন।" }, 401);
    const userResponse = await fetch(supabaseUrl + "/auth/v1/user", { headers: { apikey: anonKey, Authorization: authorization } });
    if (!userResponse.ok) return reply({ error: "লগইন যাচাই করা যায়নি।" }, 401);
    const user = await userResponse.json();
    const adminResponse = await fetch(supabaseUrl + "/rest/v1/portal_admins?user_id=eq." + encodeURIComponent(user.id) + "&select=user_id", {
      headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey }
    });
    if (!adminResponse.ok) return reply({ error: "অ্যাডমিন অনুমতি যাচাই করা যায়নি।" }, 500);
    if (!(await adminResponse.json()).length) return reply({ error: "শুধু অ্যাডমিন সংবাদ অনুমোদন করতে পারবেন।" }, 403);

    const input = await request.json();
    const newsId = String(input.id || "");
    const nextStatus = input.status;
    if (!/^\d+$/.test(newsId) || !["approved", "rejected"].includes(nextStatus)) {
      return reply({ error: "সংবাদ আইডি অথবা অবস্থা সঠিক নয়।" }, 400);
    }
    const dbHeaders = { apikey: serviceKey, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json" };
    const newsResponse = await fetch(supabaseUrl + "/rest/v1/news?id=eq." + encodeURIComponent(newsId) + "&select=id,title,body,author,image_url,status,copy_review_required", { headers: dbHeaders });
    if (!newsResponse.ok) return reply({ error: "সংবাদের তথ্য যাচাই করা যায়নি।" }, 500);
    const newsRows = await newsResponse.json();
    const news = newsRows[0];
    if (!news) return reply({ error: "সংবাদটি পাওয়া যায়নি।" }, 404);
    if (news.status !== "pending") return reply({ error: "সংবাদটি আর অপেক্ষমাণ অবস্থায় নেই। তালিকা রিফ্রেশ করুন।" }, 409);

    const updateResponse = await fetch(supabaseUrl + "/rest/v1/news?id=eq." + encodeURIComponent(newsId) + "&status=eq.pending", {
      method: "PATCH",
      headers: { ...dbHeaders, Prefer: "return=representation" },
      body: JSON.stringify({ status: nextStatus })
    });
    if (!updateResponse.ok) return reply({ error: "সংবাদের অবস্থা পরিবর্তন করা যায়নি।" }, 500);
    const updatedRows = await updateResponse.json();
    if (!updatedRows.length) return reply({ error: "অন্য একটি অনুরোধে সংবাদটি ইতিমধ্যে নিষ্পত্তি হয়েছে।" }, 409);
    if (nextStatus === "rejected") return reply({ ok: true, message: "সংবাদ বাতিল করা হয়েছে। Facebook-এ কিছু প্রকাশ করা হয়নি।" });

    // Portal publication is complete. Facebook is a separate, retryable side effect.
    const claimResponse = await fetch(supabaseUrl + "/rest/v1/rpc/claim_facebook_news_publication", {
      method: "POST", headers: dbHeaders, body: JSON.stringify({ p_news_id: Number(newsId) })
    });
    if (!claimResponse.ok) {
      return reply({ ok: true, facebook_status: "not_configured", message: "ওয়েবসাইটে সংবাদ প্রকাশিত হয়েছে; Facebook সংযোগের ডেটাবেস মাইগ্রেশন এখনো প্রয়োগ করা হয়নি।" });
    }
    const claimed = await claimResponse.json();
    if (claimed !== true) return reply({ ok: true, facebook_status: "already_claimed", message: "ওয়েবসাইটে সংবাদ প্রকাশিত হয়েছে। Facebook পোস্ট আগে থেকেই প্রকাশিত বা প্রক্রিয়াধীন; পুনরায় পাঠানো হয়নি।" });

    try {
      const baseUrl = env.PORTAL_PUBLIC_BASE_URL;
      if (!baseUrl || !/^https:\/\//i.test(baseUrl)) throw new Error("PORTAL_PUBLIC_BASE_URL server setting is missing or invalid.");
      const articleUrl = new URL("/news/" + encodeURIComponent(newsId), baseUrl).toString();
      const result = await publishApprovedNewsPhotoToFacebook({
        env,
        news: {
          id: news.id, title: news.title, details: news.body, imageUrl: news.image_url,
          articleUrl, status: "published", adminApproved: true
        }
      });
      const complete = await fetch(supabaseUrl + "/rest/v1/facebook_news_publications?news_id=eq." + encodeURIComponent(newsId), {
        method: "PATCH", headers: { ...dbHeaders, Prefer: "return=minimal" },
        body: JSON.stringify({ status: "published", facebook_post_id: result.facebookPostId, published_at: result.publishedAt, last_error: "" })
      });
      if (!complete.ok) return reply({ ok: true, facebook_status: "reconciliation_required", message: "ওয়েবসাইটে সংবাদ প্রকাশিত এবং Facebook-এ পোস্ট পাঠানো হয়েছে; পোস্টের রেকর্ড সংরক্ষণে সমস্যা হয়েছে। পুনরায় পোস্ট করবেন না—আগে Page যাচাই করুন।" });
      return reply({ ok: true, facebook_status: "published", message: "ওয়েবসাইটে সংবাদ প্রকাশিত হয়েছে এবং Facebook Page-এও পোস্ট হয়েছে।" });
    } catch (facebookError) {
      const safeMessage = String(facebookError && facebookError.message || "Facebook প্রকাশ ব্যর্থ হয়েছে।").slice(0, 500);
      await fetch(supabaseUrl + "/rest/v1/facebook_news_publications?news_id=eq." + encodeURIComponent(newsId), {
        method: "PATCH", headers: { ...dbHeaders, Prefer: "return=minimal" },
        body: JSON.stringify({ status: "failed", last_error: safeMessage })
      });
      return reply({ ok: true, facebook_status: "failed", message: "ওয়েবসাইটে সংবাদ প্রকাশিত হয়েছে, কিন্তু Facebook পোস্ট হয়নি। Facebook Page সংযোগ ও সার্ভার সেটিংস যাচাই প্রয়োজন; নিরাপদ পুনঃপ্রচারের বাটন এখনো যুক্ত করা হয়নি।" });
    }
  } catch (error) {
    return reply({ error: "সার্ভারে সমস্যা হয়েছে।" }, 500);
  }
}
