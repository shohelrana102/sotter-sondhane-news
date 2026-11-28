export async function onRequest({ request, env }) {
  const reply = (data, status = 200) => new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Pragma": "no-cache" }
  });
  if (!["GET", "POST"].includes(request.method)) return reply({ error: "অনুরোধ গ্রহণযোগ্য নয়।" }, 405);
  try {
    const url = env.SUPABASE_URL;
    const service = env.SUPABASE_SERVICE_ROLE_KEY;
    const anon = env.SUPABASE_ANON_KEY;
    if (!url || !service || !anon) return reply({ error: "সার্ভারের Supabase সেটিংস পাওয়া যায়নি।" }, 503);
    const headers = { apikey: service, Authorization: "Bearer " + service, "Content-Type": "application/json" };

    if (request.method === "GET") {
      const result = await fetch(url + "/rest/v1/portal_live_stream?id=eq.1&select=id,title,video_id,is_live,updated_at", { headers });
      if (!result.ok) return reply({ error: "লাইভ তথ্য লোড করা যায়নি।" }, 500);
      const rows = await result.json();
      const live = rows[0] || { is_live: false, title: "", video_id: "" };
      // প্রকাশের ২৪ ঘণ্টা পর পোর্টালের লাইভ প্রদর্শন স্বয়ংক্রিয়ভাবে বন্ধ হবে।
      // YouTube-এর মূল ভিডিওতে কোনো পরিবর্তন বা মুছে ফেলার অনুরোধ করা হয় না।
      const publishedAt = Date.parse(live.updated_at || "");
      const expired = live.is_live === true &&
        Number.isFinite(publishedAt) &&
        Date.now() - publishedAt >= 24 * 60 * 60 * 1000;
      if (expired) {
        live.is_live = false;
        await fetch(url + "/rest/v1/portal_live_stream?id=eq.1", {
          method: "PATCH",
          headers: { ...headers, Prefer: "return=minimal" },
          body: JSON.stringify({ is_live: false })
        });
      }
      return reply({ ok: true, live });
    }

    const authorization = request.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return reply({ error: "অ্যাডমিন হিসেবে লগইন করুন।" }, 401);
    const userRes = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: authorization } });
    if (!userRes.ok) return reply({ error: "লগইন যাচাই হয়নি। আবার লগইন করুন।" }, 401);
    const roleRes = await fetch(url + "/rest/v1/rpc/is_portal_admin", {
      method: "POST",
      headers: { apikey: anon, Authorization: authorization, "Content-Type": "application/json" },
      body: "{}"
    });
    if (!roleRes.ok || await roleRes.json() !== true) return reply({ error: "শুধু অনুমোদিত অ্যাডমিন লাইভ সম্প্রচার নিয়ন্ত্রণ করতে পারবেন।" }, 403);

    const input = await request.json();
    const title = typeof input.title === "string" ? input.title.trim().slice(0, 160) : "";
    const urlValue = typeof input.youtube_url === "string" ? input.youtube_url.trim() : "";
    const isLive = input.is_live === true;
    let videoId = "";
    try {
      const parsed = new URL(urlValue);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host)) {
        if (parsed.pathname === "/watch") videoId = parsed.searchParams.get("v") || "";
        else if (/^\/(live|embed|shorts)\//.test(parsed.pathname)) videoId = parsed.pathname.split("/")[2] || "";
      } else if (host === "youtu.be") videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } catch {}
    if (isLive && (!title || !/^[A-Za-z0-9_-]{11}$/.test(videoId))) {
      return reply({ error: "লাইভ চালু করতে শিরোনাম ও সঠিক YouTube Live লিংক দিন।" }, 400);
    }
    const payload = { id: 1, title, video_id: isLive ? videoId : "", is_live: isLive, updated_at: new Date().toISOString() };
    const saved = await fetch(url + "/rest/v1/portal_live_stream?on_conflict=id", {
      method: "POST", headers: { ...headers, Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify(payload)
    });
    if (!saved.ok) return reply({ error: "লাইভ সেটিংস সংরক্ষণ হয়নি। live-video.sql migration চালানো হয়েছে কি না যাচাই করুন।" }, 500);
    return reply({ ok: true, message: isLive ? "লাইভ সম্প্রচার পোর্টালে প্রকাশ করা হয়েছে।" : "লাইভ সম্প্রচার বন্ধ করা হয়েছে।" });
  } catch {
    return reply({ error: "সার্ভারে সমস্যা হয়েছে।" }, 500);
  }
}