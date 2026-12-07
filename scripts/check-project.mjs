import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const errors = [];
const warnings = [];
const requiredRoles = [
  "উপজেলা প্রতিনিধি", "জেলা প্রতিনিধি", "বিভাগীয় প্রতিনিধি",
  "বিশেষ প্রতিনিধি", "প্রবাসী প্রতিনিধি", "জাতীয় প্রতিনিধি", "আন্তর্জাতিক প্রতিনিধি"
];
const requiredCategories = [
  "খেলাধুলার খবর", "রাজনৈতিক খবর", "আন্তর্জাতিক খবর", "সড়ক দুর্ঘটনা",
  "আত্মহত্যা", "জনদুর্ভোগ", "সারাদেশে", "গল্প", "কবিতা", "আইন-কানুন",
  "সোশ্যাল মিডিয়া", "অর্থনীতি"
];
const expectedWhatsApp = "আসসালামু আলাইকুম, আমি পোর্টালের একজন সাংবাদিক। আপনার সঙ্গে যোগাযোগ করতে চাই।";

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", ".wrangler"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}
function read(file) { return fs.readFileSync(path.join(root, file), "utf8"); }
function fail(message) { errors.push(message); }
function checkSyntax(file, source) {
  const tmp = path.join(os.tmpdir(), "portal-check-" + process.pid + "-" + Math.random().toString(36).slice(2) + ".mjs");
  try {
    fs.writeFileSync(tmp, source, "utf8");
    const result = spawnSync(process.execPath, ["--check", tmp], { encoding: "utf8" });
    if (result.status !== 0) fail("JavaScript syntax: " + file + "\n" + (result.stderr || result.stdout));
  } finally {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

const all = walk(root).map(f => path.relative(root, f).replaceAll(path.sep, "/"));
const jsFiles = all.filter(f => f.endsWith(".js") || f.endsWith(".mjs"));
for (const file of jsFiles) checkSyntax(file, read(file));

const htmlFiles = all.filter(f => f.endsWith(".html"));
for (const file of htmlFiles) {
  const html = read(file);
  if (/\\n\s*<\/(?:head|body)>/i.test(html)) fail(file + ": literal escaped newline before closing head/body");
  const selects = [...html.matchAll(/<select\b[^>]*>[\s\S]*?<\/select>/gi)];
  for (let i = 0; i < selects.length; i++) {
    const options = [...selects[i][0].matchAll(/<option\b[^>]*value=["']([^"']*)["'][^>]*>/gi)].map(m => m[1]);
    const nonempty = options.filter(Boolean);
    if (new Set(nonempty).size !== nonempty.length) fail(file + ": duplicate option value in select #" + (i + 1));
  }
  const refs = [
    ...[...html.matchAll(/<link\b[^>]*href=["']([^"'#]+)["'][^>]*>/gi)].map(m => m[1]),
    ...[...html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi)].map(m => m[1])
  ];
  for (const ref of refs) {
    if (/^(?:https?:|\/\/|data:|mailto:|tel:|javascript:)/i.test(ref) || ref.startsWith("#") || ref.startsWith("/api/")) continue;
    const clean = decodeURIComponent(ref.split("?")[0].split("#")[0]).replace(/^\/+/, "");
    if (!clean || clean.endsWith("/")) continue;
    if (clean === "config.js" && !fs.existsSync(path.join(root, clean))) {
      warnings.push(file + ": config.js is deployment-provided and is not committed; verify it in the Cloudflare preview.");
      continue;
    }
    if (!fs.existsSync(path.join(root, clean))) fail(file + ": missing local asset " + ref);
  }
  for (const match of html.matchAll(/<script\b(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/application\/ld\+json/i.test(match[1])) continue;
    const source = match[2].trim();
    if (source) checkSyntax(file + " inline script", source);
  }
}

const reporter = read("reporter.html");
for (const role of requiredRoles) if (!reporter.includes('value="' + role + '"')) fail("Missing representative role: " + role);
const dashboard = read("reporter-dashboard.html");
const reporterApi = read("functions/api/reporter-portal.js");
const adminHtml = read("admin.html");
const adminApi = read("functions/api/admin-publish-news.js");
const categoryConfig = read("news-categories.js");
const serverCategories = read("functions/_shared/news-categories.js");
for (const category of requiredCategories) {
  if (!categoryConfig.includes(category)) fail("Missing legacy category in shared browser taxonomy: " + category);
  if (!serverCategories.includes(category)) fail("Missing legacy category in server taxonomy: " + category);
}
if (!dashboard.includes("populateNewsCategorySelect")) fail("Representative category selector is not connected to shared taxonomy.");
if (!adminHtml.includes("news-categories.js") || !adminHtml.includes("adminCategory")) fail("Admin category selector is not connected to shared taxonomy.");
if (!adminApi.includes("NEWS_CATEGORY_VALUES.includes(category)")) fail("Admin API must validate categories against the shared server allowlist.");
if (!reporterApi.includes("NEWS_CATEGORY_VALUES.includes(category)")) fail("Representative API must validate categories against the shared server allowlist.");
if (!read("index.html").includes("newsCategoryFilter")) fail("Public homepage is missing the category filter.");
if (!read("app.js").includes("activeNewsCategory")) fail("Public news category filter is not wired to news cards.");
const app = read("app.js");
if (!app.includes(expectedWhatsApp)) fail("WhatsApp contact message does not match the approved preset.");
const index = read("index.html");
const links = [...index.matchAll(/https:\/\/wa\.me\/[^"'\s]+/g)].map(m => m[0]);
if (links.length < 2) fail("Expected homepage and footer WhatsApp links.");
for (const link of links) {
  try {
    const url = new URL(link);
    if (url.searchParams.get("text") !== expectedWhatsApp) fail("Homepage WhatsApp link has incorrect/missing preset message.");
  } catch { fail("Invalid WhatsApp URL: " + link); }
}
if (!fs.existsSync(path.join(root, "dashboard-design.css"))) fail("Missing dashboard-design.css");

const serverFiles = all.filter(f => f.startsWith("functions/") && f.endsWith(".js"));
for (const file of serverFiles) {
  if (read(file).includes("https://juitlxjvqzmuzumlphos.supabase.co")) fail(file + ": hardcoded production Supabase URL; use deployment environment variables only.");
}
const schema = read("supabase-schema.sql");
if (!/function public\.is_portal_admin\(\)[\s\S]*?security invoker/i.test(schema)) fail("is_portal_admin must use SECURITY INVOKER.");
const duplicateMigration = read("migrations/20261207_news_source_and_copy_review.sql");
if (!/function public\.reject_duplicate_news\(\)[\s\S]*?security invoker/i.test(duplicateMigration)) fail("Duplicate trigger must use SECURITY INVOKER.");

const facebookApi = read("functions/api/admin-update-news-status.js");
const facebookHelper = read("functions/_shared/facebook-page-publisher.js");
const facebookMigration = read("migrations/20261208_facebook_news_publications.sql");
const facebookRetryApi = read("functions/api/admin-facebook-publications.js");
const adminScript = read("admin.js");
if (!adminScript.includes("/api/admin-update-news-status")) fail("Admin moderation must use the server-side status endpoint.");
if (!facebookApi.includes('nextStatus === "rejected"')) fail("Rejected news must be excluded from Facebook publication.");
if (!facebookApi.includes("claim_facebook_news_publication")) fail("Facebook publication must use the atomic duplicate-prevention claim.");
if (!facebookApi.includes('"/news/"')) fail("Facebook caption must link to the canonical portal article.");
if (!facebookHelper.includes("FACEBOOK_PAGE_ACCESS_TOKEN")) fail("Facebook Page token must be read from server environment only.");
if (!facebookHelper.includes("news.adminApproved !== true")) fail("Facebook helper must require explicit admin approval.");
if (!facebookMigration.includes("news_id bigint PRIMARY KEY")) fail("Facebook publication tracking must enforce one row per news item.");
if (!facebookRetryApi.includes('publication.status !== "failed"')) fail("Facebook retry must be limited to failed publications.");
if (!facebookRetryApi.includes('news.status !== "approved"')) fail("Facebook retry must require an approved portal story.");
if (!facebookRetryApi.includes("claim_facebook_news_publication")) fail("Facebook retry must use the atomic claim RPC.");
if (!adminScript.includes("/api/admin-facebook-publications")) fail("Admin UI must use the server-side Facebook retry API.");
if (!adminScript.includes("Facebook-এ পুনরায় প্রকাশ")) fail("Admin UI is missing the Facebook retry action.");

if (warnings.length) for (const warning of [...new Set(warnings)]) console.log("WARN: " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL: " + error);
  console.error("\nRelease candidate validation failed with " + errors.length + " error(s).");
  process.exit(1);
}
console.log("Release candidate static validation passed.");
console.log("Checked " + jsFiles.length + " JavaScript files and " + htmlFiles.length + " HTML files.");
console.log("This does not replace Supabase Auth tests, Cloudflare preview/browser tests, or real camera/live-provider tests.");
