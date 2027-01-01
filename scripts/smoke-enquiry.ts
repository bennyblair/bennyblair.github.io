import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium, type Page } from "playwright";

const root = process.cwd();
const dist = path.join(root, "dist");
const output = path.join(root, "output/playwright");
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
const posts: URLSearchParams[] = [];
let responseStatus = 200;
let blockedExternal = 0;
const mime: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2", ".mp4": "video/mp4" };

// Serve only local built assets through interception. No request reaches Netlify, analytics or another external server.
await context.route("**/*", async (route) => {
  const url = new URL(route.request().url());
  if (!["enquiry-check.invalid", "localhost"].includes(url.hostname)) {
    blockedExternal += 1;
    await route.abort();
    return;
  }
  if (route.request().method() === "POST") {
    posts.push(new URLSearchParams(route.request().postData() || ""));
    await route.fulfill({
      status: responseStatus,
      contentType: "text/plain; charset=utf-8",
      body: responseStatus === 200 ? "Accepted in isolated test" : "Test failure",
    });
    return;
  }
  const relative = decodeURIComponent(url.pathname).slice(1);
  const candidate = path.resolve(dist, relative);
  if (!candidate.startsWith(dist + path.sep) && candidate !== dist) { await route.abort(); return; }
  const asset = path.extname(relative) ? candidate : path.join(dist, "index.html");
  try {
    await route.fulfill({ status: 200, contentType: mime[path.extname(asset)] || "application/octet-stream", body: await fs.readFile(asset) });
  } catch { await route.fulfill({ status: 404, body: "Missing test asset" }); }
});

const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (error) => errors.push(error.message));
const leadCount = async (tab: Page) => tab.evaluate(() => (window.dataLayer || []).filter((item) => Array.from(item as ArrayLike<unknown>)[1] === "generate_lead").length);
const snapshot = async (name: string) => {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((offset) => window.scrollTo(0, offset), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(output, name + ".png"), fullPage: true, style: ".homepage-page > section { content-visibility: visible !important; }" });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), name + " overflows mobile viewport");
};
const contactDetails = async (formName: string) => {
  await page.getByRole("button", { name: "Continue to contact details" }).click();
  await page.locator("#" + formName + "-name").fill("Isolated Test");
  await page.locator("#" + formName + "-email").fill("test@example.invalid");
};
const submit = () =>
  page.getByRole("button", { name: "Submit business finance enquiry" }).click({ noWaitAfter: true });
const waitForEnquiryPost = () =>
  page.waitForResponse((response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/");

try {
  await page.goto("https://enquiry-check.invalid/services/refinancing-solutions?utm_source=chatgpt.com&utm_medium=referral&utm_campaign=ai-assist&email=private@example.invalid");
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.locator('a[href="/contact?purpose=refinance"]').first().click();
  await page.getByRole("heading", { level: 1, name: "Discuss Your Business Finance Transaction" }).waitFor();
  assert.equal(await page.locator("#contact-purpose").inputValue(), "refinance");
  await page.locator("#contact-amount").fill("$500,000");
  await page.locator("#contact-timing").fill("30 September");
  await snapshot("contact-mobile-transaction");
  await contactDetails("contact");
  await page.getByText("Add property and repayment details (optional)", { exact: true }).click();
  await page.locator("#contact-security-type").selectOption("residential");
  await page.locator("#contact-security-location").fill("Private suburb");
  await page.locator("#contact-security-value").fill("$1,200,000");
  await page.locator("#contact-existing-debt").fill("$300,000");
  await page.locator("#contact-repayment").fill("Private repayment information");
  await page.locator("#contact-message").fill("Private message");
  await snapshot("contact-mobile-details");

  responseStatus = 500;
  const failedPost = waitForEnquiryPost();
  await submit();
  assert.equal((await failedPost).status(), 500);
  await page.getByRole("alert").filter({ hasText: "could not be submitted" }).waitFor();
  assert.equal(await leadCount(page), 0);
  assert.equal(await page.locator("#contact-name").inputValue(), "Isolated Test");
  responseStatus = 200;
  const acceptedPost = waitForEnquiryPost();
  await submit();
  assert.equal((await acceptedPost).status(), 200);
  await page.getByRole("status").filter({ hasText: "Your enquiry has been submitted" }).waitFor();
  assert.equal(await leadCount(page), 1);
  assert.equal(posts.length, 2);
  assert.equal(posts[1].get("form-name"), "contact");
  assert.equal(posts[1].get("transactionPurpose"), "refinance");
  assert.equal(posts[1].get("loanAmount"), "$500,000");
  assert.equal(posts[1].get("securityType"), "residential");
  assert.equal(posts[1].get("landingPath"), "/services/refinancing-solutions");
  assert.equal(posts[1].get("landingCategory"), "refinancing");
  assert.equal(posts[1].get("aiSource"), "chatgpt");
  assert.equal(posts[1].get("aiLandingPath"), "/services/refinancing-solutions");
  assert.equal(posts[1].get("aiDetectionMethod"), "campaign");
  assert.equal(posts[1].get("aiAttributionScope"), "session");
  const enquiryId = posts[1].get("enquiryId") || "";
  assert.match(enquiryId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  assert.notEqual(posts[0].get("enquiryId"), enquiryId);
  assert.equal(posts[1].get("trafficChannel"), "ai");
  assert.equal(posts[1].get("utm_source"), "chatgpt.com");
  assert.equal(posts[1].get("utm_medium"), "referral");
  assert.equal(posts[1].get("utm_campaign"), "ai-assist");
  const acceptedAiLead = await page.evaluate(() => (window.dataLayer || []).map((item) => Array.from(item as ArrayLike<unknown>)).find((item) => item[1] === "generate_lead")?.[2]);
  assert.equal((acceptedAiLead as { ai_source: string }).ai_source, "chatgpt");
  assert.equal((acceptedAiLead as { enquiry_id: string }).enquiry_id, enquiryId);
  assert.equal((acceptedAiLead as { traffic_channel: string }).traffic_channel, "ai");
  assert.equal((acceptedAiLead as { utm_source: string }).utm_source, "chatgpt.com");
  assert.equal((acceptedAiLead as { utm_medium: string }).utm_medium, "referral");
  assert.equal((acceptedAiLead as { utm_campaign: string }).utm_campaign, "ai-assist");
  const analytics = await page.evaluate(() => JSON.stringify(window.dataLayer));
  assert.doesNotMatch(analytics, /private@example|test@example|Isolated Test|500,000|Private suburb|1,200,000|300,000|Private repayment|Private message/);
  await snapshot("contact-mobile-success");

  // Autofill of the hidden bot-field must show a call fallback, not a silent drop.
  await page.goto("https://enquiry-check.invalid/contact");
  await page.locator('form[name="contact"][data-enquiry-ready="true"]').waitFor();
  await page.locator("#contact-purpose").selectOption("purchase");
  await contactDetails("contact");
  const leadsBeforeHoneypot = await leadCount(page);
  const postsBeforeHoneypot = posts.length;
  await page.locator("form.transaction-enquiry input[name='bot-field']").evaluate((input: HTMLInputElement) => {
    input.value = "browser-autofill";
  });
  assert.equal(await page.locator("form.transaction-enquiry input[name='bot-field']").inputValue(), "browser-autofill");
  await submit();
  await page.locator("form.transaction-enquiry [role='alert']").filter({ hasText: "0485 952 651" }).waitFor();
  await page.locator("form.transaction-enquiry [role='alert']").filter({ hasText: "directly" }).waitFor();
  assert.equal(posts.length, postsBeforeHoneypot);
  assert.equal(await leadCount(page), leadsBeforeHoneypot);
  assert.ok(await page.locator('a.nav-mobile-call[href="tel:+61485952651"]').isVisible());
  assert.match(await page.locator("a.nav-mobile-call").innerText(), /0485 952 651/);

  // Homepage has the same four journeys and a separate Netlify form name.
  // Isolated harness serves dist/index.html immediately, so an h1 wait can pass
  // before Homepage hydrates. Wait for the form's ready flag, as service pages do.
  await page.goto("https://enquiry-check.invalid/");
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.locator('form[name="homepage-contact"][data-enquiry-ready="true"]').waitFor();
  assert.equal(await page.locator("[data-analytics-event=transaction_journey_select]").count(), 4);
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
  await snapshot("homepage-mobile");
  await page.locator(".homepage-page > section:first-child").screenshot({ path: path.join(output, "homepage-mobile-hero.png") });
  await page.locator("#homepage-contact-purpose").selectOption("equity_release");
  await contactDetails("homepage-contact");
  await page.locator(".home-contact-card").screenshot({ path: path.join(output, "homepage-mobile-contact-details.png") });
  const homepagePost = waitForEnquiryPost();
  await submit();
  assert.equal((await homepagePost).status(), 200);
  await page.getByRole("status").filter({ hasText: "Your enquiry has been submitted" }).waitFor();
  assert.equal(posts.at(-1)?.get("form-name"), "homepage-contact");
  assert.equal(posts.at(-1)?.get("transactionPurpose"), "equity_release");
  assert.equal(posts.at(-1)?.get("trafficChannel"), "ai");
  assert.equal(posts.at(-1)?.get("utm_source"), "chatgpt.com");
  assert.notEqual(posts.at(-1)?.get("enquiryId"), enquiryId);
  assert.equal(await leadCount(page), 1);

  // A subsequent visit can be AI-assisted without being labelled a new AI referral.
  await page.evaluate(() => sessionStorage.clear());
  await page.goto("https://enquiry-check.invalid/contact");
  await page.locator("#contact-purpose").selectOption("refinance");
  assert.equal(await page.locator('main input[name="aiAttributionScope"]').inputValue(), "return_visit");
  assert.equal(await page.locator('main input[name="aiSource"]').inputValue(), "chatgpt");
  assert.equal(await page.evaluate(() => (window.dataLayer || []).filter((item) => Array.from(item as ArrayLike<unknown>)[1] === "ai_referral_landing").length), 0);

  // Analytics failures must not encourage duplicate submissions after server acceptance.
  await page.goto("https://enquiry-check.invalid/contact");
  await page.locator("#contact-purpose").selectOption("bridge");
  await contactDetails("contact");
  await page.evaluate(() => { window.gtag = () => { throw new Error("Analytics unavailable in test"); }; });
  await submit();
  await page.getByRole("status").filter({ hasText: "Your enquiry has been submitted" }).waitFor();

  await page.goto("https://enquiry-check.invalid/resources/insights");
  await page.getByRole("heading", { level: 1, name: "Commercial Lending Market Insights" }).waitFor();
  const leadsBeforeNewsletter = await leadCount(page);
  await page.locator("#newsletter-email").fill("news@example.invalid");
  responseStatus = 500;
  const failedNewsletter = waitForEnquiryPost();
  await page.getByRole("button", { name: "Subscribe" }).click();
  assert.equal((await failedNewsletter).status(), 500);
  await page.getByRole("alert").filter({ hasText: "could not be submitted" }).waitFor();
  assert.equal(await leadCount(page), leadsBeforeNewsletter);
  responseStatus = 200;
  const acceptedNewsletter = waitForEnquiryPost();
  await page.getByRole("button", { name: "Subscribe" }).click();
  assert.equal((await acceptedNewsletter).status(), 200);
  await page.getByRole("status").filter({ hasText: "Thanks, we have received your email" }).waitFor();
  assert.equal(posts.at(-1)?.get("form-name"), "newsletter");
  assert.equal(posts.at(-1)?.get("email"), "news@example.invalid");
  assert.equal(posts.at(-1)?.get("sourcePath"), "/resources/insights");
  assert.equal(await leadCount(page), leadsBeforeNewsletter);
  const analyticsAfterNewsletter = await page.evaluate(() => JSON.stringify(window.dataLayer));
  assert.doesNotMatch(analyticsAfterNewsletter, /news@example\.invalid/);

  // Production-built code on localhost must still avoid simulated leads and network submissions.
  const preview = await context.newPage();
  await preview.goto("http://localhost/contact");
  await preview.locator("#contact-purpose").selectOption("purchase");
  await preview.getByRole("button", { name: "Continue to contact details" }).click();
  await preview.locator("#contact-name").fill("Preview Test");
  await preview.locator("#contact-email").fill("preview@example.invalid");
  const before = posts.length;
  await preview.getByRole("button", { name: "Submit business finance enquiry" }).click();
  await preview.getByRole("status").filter({ hasText: "Preview only" }).waitFor();
  assert.equal(posts.length, before);
  assert.equal(await leadCount(preview), 0);

  for (const service of ["commercial-property-finance", "refinancing-solutions", "bridging-finance", "first-second-mortgages"]) {
    await page.goto("https://enquiry-check.invalid/services/" + service);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.locator('form[data-callback-enquiry="true"]').waitFor();
    assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1, service);
    assert.ok((await page.locator("main").innerText()).includes("residential or commercial"), service);
    assert.equal(await page.locator('form[data-callback-enquiry="true"]').count(), 1, service);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), service + " overflows");
  }

  const moneyPages = [
    { slug: "bridging-finance", purpose: "bridge" },
    { slug: "private-lending", purpose: "private_lending" },
    { slug: "commercial-property-finance", purpose: "purchase" },
    { slug: "first-second-mortgages", purpose: "equity_release" },
  ] as const;
  for (const { slug, purpose } of moneyPages) {
    await page.goto("https://enquiry-check.invalid/services/" + slug);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.locator('#enquire form[name="contact"][data-enquiry-ready="true"]').waitFor();
    assert.equal(await page.locator('#enquire form[name="contact"]').count(), 1, slug);
    assert.equal(await page.locator("#contact-purpose").inputValue(), purpose, slug);
    if (slug === "bridging-finance") {
      await page.locator("#enquire").screenshot({ path: path.join(output, "bridging-enquire-mobile.png") });
    }
    await contactDetails("contact");
    const acceptedService = waitForEnquiryPost();
    await submit();
    assert.equal((await acceptedService).status(), 200, slug);
    assert.equal(posts.at(-1)?.get("form-name"), "contact", slug);
    assert.equal(posts.at(-1)?.get("transactionPurpose"), purpose, slug);
    assert.equal(posts.at(-1)?.get("enquiryPath"), "/services/" + slug, slug);
    const serviceEnquiryId = posts.at(-1)?.get("enquiryId") || "";
    assert.match(serviceEnquiryId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, slug);
    assert.equal(await leadCount(page), 1, slug);
    const serviceLead = await page.evaluate(() => (window.dataLayer || []).map((item) => Array.from(item as ArrayLike<unknown>)).find((item) => item[1] === "generate_lead")?.[2]) as { enquiry_path: string };
    assert.equal(serviceLead.enquiry_path, "/services/" + slug, slug);
    const serviceAnalytics = await page.evaluate(() => JSON.stringify(window.dataLayer));
    assert.doesNotMatch(serviceAnalytics, /test@example|Isolated Test/, slug);
  }

  await page.goto("https://enquiry-check.invalid/services/commercial-property-finance");
  await page.locator('form[data-callback-enquiry="true"][data-enquiry-ready="true"]').waitFor();
  await page.locator("#callback-purpose").selectOption("purchase");
  await page.locator("#callback-timing").selectOption("Urgent");
  await page.locator("#callback-phone").fill("0400000000");
  const postsBeforeCallbackBot = posts.length;
  const leadsBeforeCallbackBot = await leadCount(page);
  await page.locator("form[data-callback-enquiry='true'] input[name='bot-field']").evaluate((input: HTMLInputElement) => {
    input.value = "browser-autofill";
  });
  await page.getByRole("button", { name: "Request a callback" }).click();
  await page.locator("form[data-callback-enquiry='true'] [role='alert']").filter({ hasText: "0485 952 651" }).waitFor();
  assert.equal(posts.length, postsBeforeCallbackBot);
  assert.equal(await leadCount(page), leadsBeforeCallbackBot);
  await page.locator("form[data-callback-enquiry='true'] input[name='bot-field']").evaluate((input: HTMLInputElement) => {
    input.value = "";
  });
  await page.locator("#callback-email").fill("callback@example.invalid");
  const callbackPost = waitForEnquiryPost();
  await page.getByRole("button", { name: "Request a callback" }).click();
  assert.equal((await callbackPost).status(), 200);
  await page.getByRole("status").filter({ hasText: "Your enquiry has been submitted" }).waitFor();
  assert.equal(posts.at(-1)?.get("form-name"), "contact");
  assert.equal(posts.at(-1)?.get("transactionPurpose"), "purchase");
  assert.equal(posts.at(-1)?.get("timing"), "Urgent");
  assert.equal(await leadCount(page), leadsBeforeCallbackBot + 1);
  const callbackAnalytics = await page.evaluate(() => JSON.stringify(window.dataLayer));
  assert.doesNotMatch(callbackAnalytics, /callback@example|0400000000/);

  for (const route of [
    "/services/private-lending/cities/melbourne",
    "/services/asset-backed-lending",
    "/resources/guides/low-doc-business-finance",
  ]) {
    await page.goto("https://enquiry-check.invalid" + route);
    await page.locator('form[data-callback-enquiry="true"]').waitFor();
    assert.equal(await page.locator('form[data-callback-enquiry="true"]').count(), 1, route);
    assert.equal(await page.locator('form[data-callback-enquiry="true"] input[name="form-name"]').inputValue(), "contact", route);
  }

  await page.goto("https://enquiry-check.invalid/services/bridging-finance?purpose=refinance");
  await page.locator('#enquire form[name="contact"][data-enquiry-ready="true"]').waitFor();
  assert.equal(await page.locator("#contact-purpose").inputValue(), "refinance");

  const previewPosts = posts.length;
  await preview.goto("http://localhost/services/private-lending");
  await preview.locator('#enquire form[name="contact"][data-enquiry-ready="true"]').waitFor();
  await preview.getByRole("button", { name: "Continue to contact details" }).click();
  await preview.locator("#contact-name").fill("Preview Test");
  await preview.locator("#contact-email").fill("preview@example.invalid");
  await preview.getByRole("button", { name: "Submit business finance enquiry" }).click();
  await preview.getByRole("status").filter({ hasText: "Preview only" }).waitFor();
  assert.equal(posts.length, previewPosts);
  assert.equal(await leadCount(preview), 0);

  await page.goto("https://enquiry-check.invalid/resources/guides/what-is-bridging-finance");
  // Isolated harness serves dist/index.html (the homepage) for HTML routes, so a
  // generic h1 wait can pass before the guide hydrates. Wait for the CTA itself.
  await page.locator(".article-side-cta a[href='/contact?purpose=bridge']").waitFor();
  await page.getByRole("heading", { level: 1, name: /bridging finance/i }).waitFor();
  assert.ok(await page.locator(".article-side-cta a[href='/contact?purpose=bridge']").count());
  assert.ok(await page.locator(".article-closing-cta a[href='/contact?purpose=bridge']").count());
  assert.ok(await page.locator('main a[href="tel:+61485952651"]').count());
  assert.ok(await page.locator('main a[href="mailto:enquiry@emetcapital.com.au"]').count());
  await page.locator(".article-closing-cta").screenshot({ path: path.join(output, "guide-cta-mobile.png") });
  await page.evaluate(() => {
    delete window.gtag;
    window.gtag = function (...args) { window.dataLayer.push(args); };
    const nativeSetTimeout = window.setTimeout.bind(window);
    window.setTimeout = function (handler, timeout, ...args) {
      if (timeout === 700) return 0;
      return nativeSetTimeout(handler, timeout, ...args);
    };
  });
  await page.locator('main a[href="tel:+61485952651"]').first().click({ noWaitAfter: true });
  const phoneClicks = await page.evaluate(() => (window.dataLayer || []).filter((item) => Array.from(item as ArrayLike<unknown>)[1] === "phone_click").length);
  assert.equal(phoneClicks, 1);
  assert.equal(await leadCount(page), 0);
  await page.locator(".article-side-cta a[href='/contact?purpose=bridge']").click();
  await page.locator("#contact-purpose").waitFor();
  assert.equal(await page.locator("#contact-purpose").inputValue(), "bridge");

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("https://enquiry-check.invalid/");
  await page.getByRole("heading", { level: 1 }).waitFor();
  assert.equal(await page.locator("a.nav-mobile-call").isVisible(), false);
  await snapshot("homepage-desktop");
  await page.locator(".homepage-page > section:first-child").screenshot({ path: path.join(output, "homepage-desktop-hero.png") });
  assert.equal(await page.locator(".homepage-page > section:first-child video").count(), 0);
  assert.equal(await page.locator(".home-contact-form").count(), 1);
  assert.equal(await page.locator("#how-it-works.home-process").count(), 1);
  await page.locator(".home-contact-card").screenshot({ path: path.join(output, "homepage-desktop-contact-transaction.png") });
  await page.goto("https://enquiry-check.invalid/services/bridging-finance");
  await page.locator('#enquire form[name="contact"][data-enquiry-ready="true"]').waitFor();
  await page.locator("#enquire").screenshot({ path: path.join(output, "bridging-enquire-desktop.png") });
  await page.goto("https://enquiry-check.invalid/resources/guides/what-is-bridging-finance");
  await page.locator(".article-closing-cta a[href='/contact?purpose=bridge']").waitFor();
  await page.locator(".article-closing-cta").screenshot({ path: path.join(output, "guide-cta-desktop.png") });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ status: "pass", interceptedPosts: posts.length, realExternalRequests: 0, externalRequestsBlocked: blockedExternal, screenshots: output, checks: ["mobile and desktop", "four journeys", "service-purpose prefill", "failed submission retains data and emits no lead", "honeypot shows call fallback and emits no lead", "accepted contact/home forms emit one lead", "shared enquiryId on Netlify body and generate_lead", "first-touch trafficChannel and utm fields", "private fields excluded from analytics", "landing category retained", "newsletter posts to Netlify without generate_lead", "localhost preview does not send or count", "four service pages", "embedded service contact forms", "callback form on core services and selected landings", "callback honeypot fallback and accepted contact post", "mobile header call button", "url purpose wins over initialPurpose", "localhost service preview does not send or count", "guide enquiry CTA purpose and phone_click"] }, null, 2));
} finally {
  await browser.close();
}
