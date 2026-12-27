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
for (const category of requiredCategories) {
  if (!dashboard.includes('value="' + category + '"')) fail("Missing representative category: " + category);
  if (!reporterApi.includes('"' + category + '"')) fail("Missing server-validated representative category: " + category);
  if (!adminHtml.includes('value="' + category + '"')) fail("Missing admin category: " + category);
  if (!adminApi.includes('"' + category + '"')) fail("Missing server-validated admin category: " + category);
}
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
const liveApi = read("functions/api/live-sessions.js");
const liveAdmin = read("admin.js");
const liveReporter = read("reporter-dashboard.html");
const liveMigration = read("migrations/20261208_live_moderation_lifecycle.sql");
for (const action of ['"pause"', '"resume"', '"delete"']) {
  if (!liveApi.includes("input.action===" + action)) fail("Live API missing admin lifecycle action " + action + ".");
}
if (!liveApi.includes('if(!admin)return reply({error:"এই নিয়ন্ত্রণ শুধু অ্যাডমিনের জন্য।"},403);')) fail("Live moderation actions must be admin-only.");
if (!liveApi.includes('session.started_by!==user.id')) fail("Representative ownership check missing for ending a live.");
if (!liveApi.includes('input.confirm_delete!=="DELETE"')) fail("Server-side permanent-delete confirmation missing.");
if (!liveApi.includes('input.policy_accepted!==true')) fail("Server-side live policy acceptance check missing.");
if (!liveAdmin.includes('action:"pause"') || !liveAdmin.includes('action:"resume"') || !liveAdmin.includes('action:"delete"')) fail("Admin UI is missing one or more live moderation controls.");
if (!liveReporter.includes('name="policy_accepted"') || !liveReporter.includes('payload.policy_version="live-policy-2026-12-08"')) fail("Representative live policy consent UI/version missing.");
if (!liveMigration.includes("lifecycle_state") || !liveMigration.includes("paused_by") || !liveMigration.includes("policy_accepted_at")) fail("Live moderation migration is incomplete.");



const safetyPage = read("journalist-protection.html");
const safetyAdminPage = read("safety-desk-admin.html");
const safetyApi = read("functions/api/journalist-safety-desk.js");
const safetyMigration = read("migrations/20261210_safety_bilingual_autopublish.sql");
const safetyRateLimitMigration = read("migrations/20261210_safety_intake_rate_limit.sql");
const autoPublishApi = read("functions/api/auto-publish.js");
const autoPublishWorkflow = read(".github/workflows/auto-publish.yml");
const bilingualDetail = read("functions/news/[id].js");
const readerHtml = read("index.html");
const articleHtml = read("news.html");
const articleClient = read("news.js");
if (!safetyPage.includes("/api/journalist-safety-desk") || !safetyPage.includes("সম্পূর্ণ বেনামি")) fail("Public Journalist Protection Desk form/privacy disclosure missing.");
if (!safetyApi.includes("consume_safety_intake_limit") || !safetyApi.includes("is_portal_admin") || !safetyApi.includes("journalist_safety_reports")) fail("Safety Desk API must rate-limit public intake and require verified admin access for review.");
if (!safetyMigration.includes("journalist_safety_reports") || !safetyMigration.includes("revoke all on public.journalist_safety_reports from anon, authenticated")) fail("Safety Desk data table must be protected from direct client access.");
if (!safetyRateLimitMigration.includes("security definer") || !safetyRateLimitMigration.includes("request_count")) fail("Safety Desk atomic rate-limit migration is incomplete.");
if (!safetyAdminPage.includes("Authorization") || !safetyAdminPage.includes("/api/journalist-safety-desk")) fail("Admin Safety Desk review page must use authenticated server API.");
if (!index.includes("journalist-protection.html") || !adminHtml.includes("safety-desk-admin.html") || !dashboard.includes("journalist-protection.html")) fail("Public, representative and admin entry points for Safety Desk are missing.");
if (!schema.includes("title_en") && !read("migrations/20261210_safety_bilingual_autopublish.sql").includes("title_en")) fail("Bilingual article fields migration is missing.");
if (!app.includes("title_en") || !app.includes('get("lang") === "en"')) fail("Homepage bilingual article rendering/language switch is missing.");
if (!bilingualDetail.includes("title_en") || !bilingualDetail.includes("body_en")) fail("Article detail route must support English fields.");
if (!readerHtml.includes('data-language="bn"') || !readerHtml.includes('data-language="en"') || !app.includes('localStorage.setItem("portal-language", language)')) fail("Reader site must provide persistent Bangla and English controls.");
if (!readerHtml.includes('data-language="bn" class="header-link">বাংলা</button>') || !readerHtml.includes('data-language="en" class="header-link">English</button>')) fail("Public language switch labels must read বাংলা and English.");
if (readerHtml.includes('href="reporter.html"')) fail("Public reader homepage must not expose the representative application link.");
if (!articleHtml.includes('data-language="bn"') || !articleHtml.includes('data-language="en"') || !articleClient.includes("English translation unavailable")) fail("Article detail page must provide both languages and an explicit missing-translation state.");
if (!bilingualDetail.includes('href="${canonical}?lang=bn"') || !bilingualDetail.includes('href="${canonical}?lang=en"') || !bilingualDetail.includes("missingEnglish")) fail("Server-rendered article pages must expose both language choices and disclose missing English translations.");
if (!reporterApi.includes("title_en") || !adminApi.includes("title_en")) fail("Representative/admin publishing APIs must persist English translation fields.");
if (!dashboard.includes('name="title_en"') || !adminHtml.includes('name="title_en"')) fail("Representative/admin bilingual input fields are missing.");
if (!safetyMigration.includes("enabled boolean not null default false")) fail("Auto-publish must be disabled by default.");
if (!autoPublishApi.includes("AUTO_PUBLISH_CRON_SECRET") || !autoPublishApi.includes("is_portal_admin") || !autoPublishApi.includes("auto_publish_eligible_news")) fail("Auto-publish API must require a cron secret or verified admin.");
if (autoPublishWorkflow.includes("*/15 * * * *") || !autoPublishWorkflow.includes("workflow_dispatch") || !autoPublishWorkflow.includes("AUTO_PUBLISH_API_URL")) fail("Auto-publish must remain manually gated until environment verification; scheduled production calls are not allowed.");
if (!safetyMigration.includes("in ('গল্প','কবিতা')") || !read("migrations/20261210_autopublish_conservative_allowlist.sql").includes("in ('গল্প','কবিতা')")) fail("Every auto-publish migration must preserve the low-risk গল্প/কবিতা-only allowlist, regardless of migration order.");

if (warnings.length) for (const warning of [...new Set(warnings)]) console.log("WARN: " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL: " + error);
  console.error("\nRelease candidate validation failed with " + errors.length + " error(s).");
  process.exit(1);
}
console.log("Release candidate static validation passed.");
console.log("Checked " + jsFiles.length + " JavaScript files and " + htmlFiles.length + " HTML files.");
console.log("This does not replace Supabase Auth tests, Cloudflare preview/browser tests, or real camera/live-provider tests.");
