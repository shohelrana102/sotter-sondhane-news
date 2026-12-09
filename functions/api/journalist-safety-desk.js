const reply = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
});
const clean = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";

async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map(x => x.toString(16).padStart(2, "0")).join("");
}

export async function onRequest({ request, env }) {
  if (!["GET", "POST", "PATCH"].includes(request.method)) return reply({ error: "অনুরোধ গ্রহণযোগ্য নয়।" }, 405);
  const url = env.SUPABASE_URL, service = env.SUPABASE_SERVICE_ROLE_KEY, anon = env.SUPABASE_ANON_KEY;
  if (!url || !service || !anon) return reply({ error: "সার্ভারের সেটিংস পাওয়া যায়নি।" }, 503);
  const serviceHeaders = { apikey: service, Authorization: "Bearer " + service, "Content-Type": "application/json" };

  const adminUser = async () => {
    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return null;
    const u = await fetch(url + "/auth/v1/user", { headers: { apikey: anon, Authorization: auth } });
    if (!u.ok) return null;
    const user = await u.json();
    const check = await fetch(url + "/rest/v1/rpc/is_portal_admin", {
      method: "POST", headers: { apikey: anon, Authorization: auth, "Content-Type": "application/json" }, body: "{}"
    });
    if (!check.ok || (await check.json()) !== true) return null;
    return user;
  };

  try {
    if (request.method === "POST") {
      const input = await request.json();
      const category = clean(input.category, 30);
      const urgency = clean(input.urgency, 20) || "normal";
      const summary = clean(input.incident_summary, 5000);
      const location = clean(input.incident_location, 300);
      const occurred = clean(input.occurred_at, 40);
      const name = clean(input.contact_name, 100);
      const email = clean(input.contact_email, 254).toLowerCase();
      const phone = clean(input.contact_phone, 30);
      const preference = clean(input.contact_preference, 20) || "email";
      const consent = input.consent_to_contact === true;
      if (!["threat", "harassment", "legal", "digital_security", "other"].includes(category)) return reply({ error: "সঠিক সহায়তার ধরন নির্বাচন করুন।" }, 400);
      if (!["normal", "urgent", "immediate"].includes(urgency)) return reply({ error: "সঠিক জরুরিতা নির্বাচন করুন।" }, 400);
      if (summary.length < 30 || summary.length > 5000) return reply({ error: "ঘটনার বিবরণ ৩০ থেকে ৫০০০ অক্ষরের মধ্যে লিখুন।" }, 400);
      if (!["email", "phone", "none"].includes(preference)) return reply({ error: "যোগাযোগের পদ্ধতি সঠিক নয়।" }, 400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply({ error: "ইমেইল ঠিকানা সঠিক নয়।" }, 400);
      if (consent && preference === "email" && !email) return reply({ error: "ইমেইলে যোগাযোগ চাইলে ইমেইল দিন।" }, 400);
      if (consent && preference === "phone" && !phone) return reply({ error: "ফোনে যোগাযোগ চাইলে নম্বর দিন।" }, 400);
      let occurredAt = null;
      if (occurred) { const parsed = new Date(occurred); if (Number.isNaN(parsed.getTime())) return reply({ error: "ঘটনার তারিখ সঠিক নয়।" }, 400); occurredAt = parsed.toISOString(); }

      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const ipDigest = await digest(ip + ":" + (env.SAFETY_RATE_LIMIT_SALT || env.PORTAL_ENVIRONMENT || "portal"));
      const limit = await fetch(url + "/rest/v1/rpc/consume_safety_intake_limit", {
        method: "POST", headers: serviceHeaders, body: JSON.stringify({ p_ip_digest: ipDigest })
      });
      if (!limit.ok) return reply({ error: "নিরাপদে আবেদন গ্রহণ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।" }, 503);
      if ((await limit.json()) !== true) return reply({ error: "এই সংযোগ থেকে সাময়িকভাবে অনেক আবেদন এসেছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।" }, 429);

      const reference = "SSD-" + new Date().toISOString().slice(0, 10).replaceAll("-", "") + "-" + crypto.randomUUID().slice(0, 8).toUpperCase();
      const inserted = await fetch(url + "/rest/v1/journalist_safety_reports", {
        method: "POST", headers: { ...serviceHeaders, Prefer: "return=representation" },
        body: JSON.stringify({
          reference_code: reference, category, urgency, incident_summary: summary,
          incident_location: location, occurred_at: occurredAt, contact_name: name,
          contact_email: email, contact_phone: phone, contact_preference: preference,
          consent_to_contact: consent
        })
      });
      if (!inserted.ok) return reply({ error: "আবেদন সংরক্ষণ করা যায়নি। পরে আবার চেষ্টা করুন।" }, 503);
      return reply({ ok: true, reference_code: reference, message: "আপনার তথ্য গ্রহণ করা হয়েছে। রেফারেন্স নম্বরটি সংরক্ষণ করুন।" }, 201);
    }

    const admin = await adminUser();
    if (!admin) return reply({ error: "এই তথ্য শুধু অনুমোদিত অ্যাডমিন দেখতে পারবেন।" }, 403);

    if (request.method === "GET") {
      const q = new URL(request.url).searchParams;
      const status = q.get("status");
      let path = "/rest/v1/journalist_safety_reports?select=id,reference_code,category,urgency,incident_summary,incident_location,occurred_at,contact_name,contact_email,contact_phone,contact_preference,consent_to_contact,status,admin_notes,created_at,updated_at&order=created_at.desc&limit=100";
      if (["new", "reviewing", "referred", "resolved", "closed"].includes(status)) path += "&status=eq." + status;
      const result = await fetch(url + path, { headers: serviceHeaders });
      if (!result.ok) return reply({ error: "নিরাপত্তা ডেস্কের তালিকা পাওয়া যায়নি।" }, 503);
      return reply({ ok: true, reports: await result.json() });
    }

    const input = await request.json();
    const id = clean(input.id, 60);
    const status = clean(input.status, 20);
    const notes = clean(input.admin_notes, 3000);
    if (!/^[0-9a-f-]{36}$/i.test(id) || !["new", "reviewing", "referred", "resolved", "closed"].includes(status)) return reply({ error: "রেকর্ড বা অবস্থা সঠিক নয়।" }, 400);
    const update = await fetch(url + "/rest/v1/journalist_safety_reports?id=eq." + encodeURIComponent(id), {
      method: "PATCH", headers: { ...serviceHeaders, Prefer: "return=representation" },
      body: JSON.stringify({ status, admin_notes: notes, assigned_to: admin.id, updated_at: new Date().toISOString() })
    });
    if (!update.ok) return reply({ error: "রেকর্ড আপডেট হয়নি।" }, 503);
    const rows = await update.json();
    if (!rows.length) return reply({ error: "রেকর্ডটি পাওয়া যায়নি।" }, 404);
    return reply({ ok: true, report: rows[0] });
  } catch {
    return reply({ error: "সার্ভারে সমস্যা হয়েছে। সংবেদনশীল তথ্য আবার পাঠানোর আগে রেফারেন্স নম্বর যাচাই করুন।" }, 500);
  }
}
