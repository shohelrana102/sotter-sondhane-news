/**
 * Server-only helper for publishing an already-published portal story to a
 * Facebook Page. Never import this from browser/client code.
 *
 * The admin publish handler must authenticate and authorize the admin, publish
 * the story on the portal, atomically claim a one-time Facebook publication,
 * call this helper, then persist the returned Facebook post ID.
 *
 * Required server-side environment variables:
 * FACEBOOK_PAGE_ID, FACEBOOK_PAGE_ACCESS_TOKEN, META_GRAPH_API_VERSION
 */
const MAX_CAPTION_LENGTH = 60000;

function requiredString(value, name) {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing or invalid " + name);
  return value.trim();
}

function safeHttpsUrl(value, name) {
  const raw = requiredString(value, name);
  let parsed;
  try { parsed = new URL(raw); } catch { throw new Error("Invalid " + name); }
  if (parsed.protocol !== "https:") throw new Error(name + " must use HTTPS");
  return parsed.toString();
}

function buildCaption(news) {
  const title = requiredString(news.title, "news.title");
  const details = requiredString(news.details, "news.details");
  const articleUrl = safeHttpsUrl(news.articleUrl, "news.articleUrl");
  const caption = title + "\n\n" + details + "\n\nবিস্তারিত পড়ুন: " + articleUrl;
  if (caption.length > MAX_CAPTION_LENGTH) throw new Error("Facebook caption is too long; provide a shorter approved summary.");
  return caption;
}

/**
 * Publishes one approved story photo + caption to the configured Facebook Page.
 * The caller MUST implement a database-backed atomic idempotency claim.
 */
export async function publishApprovedNewsPhotoToFacebook({ env, news }) {
  if (!news || news.status !== "published" || news.adminApproved !== true) {
    throw new Error("Facebook publication is allowed only after explicit admin approval and portal publication.");
  }
  const pageId = requiredString(env && env.FACEBOOK_PAGE_ID, "FACEBOOK_PAGE_ID");
  const pageToken = requiredString(env && env.FACEBOOK_PAGE_ACCESS_TOKEN, "FACEBOOK_PAGE_ACCESS_TOKEN");
  const graphVersion = requiredString(env && env.META_GRAPH_API_VERSION, "META_GRAPH_API_VERSION");
  if (!/^v\\d+\\.\\d+$/.test(graphVersion)) throw new Error("META_GRAPH_API_VERSION must look like vXX.X");
  const imageUrl = safeHttpsUrl(news.imageUrl, "news.imageUrl");
  const caption = buildCaption(news);
  const endpoint = "https://graph.facebook.com/" + graphVersion + "/" + encodeURIComponent(pageId) + "/photos";
  const body = new URLSearchParams({ url: imageUrl, caption, published: "true", access_token: pageToken });
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body,
  });
  let payload;
  try { payload = await response.json(); }
  catch { throw new Error("Facebook returned an unreadable response (HTTP " + response.status + ")."); }
  if (!response.ok || (payload && payload.error) || !payload || !payload.id) {
    const message = payload && payload.error && typeof payload.error.message === "string"
      ? payload.error.message.slice(0, 500)
      : "HTTP " + response.status;
    throw new Error("Facebook Page publication failed: " + message);
  }
  return { facebookPostId: String(payload.id), publishedAt: new Date().toISOString() };
}
