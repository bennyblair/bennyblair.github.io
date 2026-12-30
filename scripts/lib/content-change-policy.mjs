import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const internalRoute = String.raw`(?:https?:\/\/(?:www\.)?emetcapital\.com\.au)?\/(?:resources\/(?:guides|case-studies|insights|tools)|services)\/[a-z0-9][a-z0-9\-/]*(?:[?#][^\s<>'"\)\]]*)?`;

const markdownDestination = new RegExp(String.raw`(\]\(\s*)${internalRoute}(\s*(?:["'][^"']*["'])?\))`, "gi");
const htmlDestination = new RegExp(String.raw`(\bhref\s*=\s*["'])${internalRoute}(["'])`, "gi");
const referenceDestination = new RegExp(
  String.raw`^(\s*\[[^\]]+\]:\s*)${internalRoute}(\s*(?:["'][^"']*["'])?\s*)$`,
  "gim",
);

export function normalizeInternalLinkDestinations(value) {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(markdownDestination, "$1<internal-route>$2")
    .replace(htmlDestination, "$1<internal-route>$2")
    .replace(referenceDestination, "$1<internal-route>$2");
}

export function isInternalLinkOnlyChange(before, after) {
  if (before === after) return false;
  return normalizeInternalLinkDestinations(before) === normalizeInternalLinkDestinations(after);
}

// Finite Wave 1 owner-copy remaps. These stop surviving canonical guides from
// describing a 301 target (or a service page) as a separate comparison article.
export const WAVE1_OWNER_COPY_REPLACEMENTS = Object.freeze([
  [
    "If your funding need starts with a confirmed customer order rather than a full import cycle, compare this guide with [purchase order finance vs trade finance in Australia](/resources/guides/purchase-order-finance-vs-trade-finance-in-australia). That comparison explains when a single-order facility may be more relevant than a broader trade finance line, and it should be read before choosing between purchase order finance, import finance, inventory finance, and invoice finance.",
    "This guide covers import and trade finance facilities for Australian businesses managing supplier payments, shipping, and customer receipts. If you want to discuss facility options, see [Emet Capital's trade finance service page](/services/trade-finance).",
  ],
  [
    "If your funding need starts with a confirmed customer order rather than a full import cycle, compare this guide with [purchase order finance vs trade finance in Australia](/services/trade-finance). That comparison explains when a single-order facility may be more relevant than a broader trade finance line, and it should be read before choosing between purchase order finance, import finance, inventory finance, and invoice finance.",
    "This guide covers import and trade finance facilities for Australian businesses managing supplier payments, shipping, and customer receipts. If you want to discuss facility options, see [Emet Capital's trade finance service page](/services/trade-finance).",
  ],
  [
    "If your funding need starts with a confirmed customer order rather than a full import cycle, this guide covers when a single-order facility may be more relevant than a broader trade finance line. Use that comparison before choosing between purchase order finance, import finance, inventory finance, and invoice finance.",
    "This guide covers import and trade finance facilities for Australian businesses managing supplier payments, shipping, and customer receipts. If you want to discuss facility options, see [Emet Capital's trade finance service page](/services/trade-finance).",
  ],
  [
    "- **[Purchase Order Finance vs Trade Finance](/resources/guides/purchase-order-finance-vs-trade-finance-in-australia)**: compare confirmed-order funding with broader trade-cycle finance.",
    "- **[Trade Finance](/services/trade-finance)**: Emet Capital's trade finance service page for import and export facilities.",
  ],
  [
    "- **[Purchase Order Finance vs Trade Finance](/services/trade-finance)**: compare confirmed-order funding with broader trade-cycle finance.",
    "- **[Trade Finance](/services/trade-finance)**: Emet Capital's trade finance service page for import and export facilities.",
  ],
  [
    "- **[Purchase Order Finance vs Trade Finance](/resources/guides/purchase-order-finance-vs-trade-finance-in-australia)**: compare supplier, import, and confirmed-order funding structures.",
    "- **[Trade Finance](/services/trade-finance)**: the trade finance service page for import and export facilities.",
  ],
  [
    "- **[Purchase Order Finance vs Trade Finance](/services/trade-finance)**: compare supplier, import, and confirmed-order funding structures.",
    "- **[Trade Finance](/services/trade-finance)**: the trade finance service page for import and export facilities.",
  ],
  [
    "- **[Second Mortgage Lender Document Checklist](/resources/guides/second-mortgage-lender-document-checklist-from-broker-files)**: a broker-side view of the documents lenders commonly ask for.\n",
    "",
  ],
  [
    "- **[Second Mortgage Lender Document Checklist](/services/first-second-mortgages)**: a broker-side view of the documents lenders commonly ask for.\n",
    "",
  ],
  [
    "- **[Second Mortgage Lender Document Checklist](/resources/guides/second-mortgage-lender-document-checklist-from-broker-files)**: document detail from broker files.",
    "- **[First and Second Mortgages](/services/first-second-mortgages)**: the first and second mortgages service page.",
  ],
  [
    "- **[Second Mortgage Lender Document Checklist](/services/first-second-mortgages)**: document detail from broker files.",
    "- **[First and Second Mortgages](/services/first-second-mortgages)**: the first and second mortgages service page.",
  ],
  [
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. A [file-level comparison of private lenders](/resources/guides/finding-comparing-private-lenders-loans-2025-guide) covers lender fit, security, timing and exit.",
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. Emet Capital's [private lending service page](/services/private-lending) covers how a brokered file is assessed for lender fit, security, timing and exit.",
  ],
  [
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. A [file-level comparison of private lenders](/services/private-lending) covers lender fit, security, timing and exit.",
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. Emet Capital's [private lending service page](/services/private-lending) covers how a brokered file is assessed for lender fit, security, timing and exit.",
  ],
]);

export function applyWave1OwnerCopy(source) {
  let updated = source;
  for (const [from, to] of WAVE1_OWNER_COPY_REPLACEMENTS) {
    updated = updated.replaceAll(from, to);
  }
  return updated;
}

export function isWave1OwnerCopyChange(before, after) {
  if (before === after) return false;
  const remapped = applyWave1OwnerCopy(before);
  return remapped === after || isInternalLinkOnlyChange(remapped, after);
}

const NOINDEX_TRUE_LINE = /^noindex:\s*true\s*$/;
const INDEXING_REASON_LINE = /^indexingReason:\s*"[^"]+"\s*$/;
const NOINDEX_OR_REASON_KEY = /^(?:noindex|indexingReason)\s*:/;

// Exact mechanical noindex only. Body bytes must be identical. Existing
// frontmatter lines must stay in order. The only added lines are
// `noindex: true` and `indexingReason: "<reason>"`. This does not classify
// canonical, robots, slug, or any other metadata edit.
export function isExactNoindexFrontmatterChange(before, after) {
  if (before === after) return false;
  const previous = splitFrontmatter(before);
  const next = splitFrontmatter(after);
  if (!previous.frontmatter || !next.frontmatter) return false;
  if (previous.body !== next.body) return false;
  const beforeLines = previous.frontmatter.split("\n");
  const afterLines = next.frontmatter.split("\n");
  if (beforeLines.some((line) => NOINDEX_OR_REASON_KEY.test(line))) return false;
  const extra = [];
  let beforeIndex = 0;
  for (const line of afterLines) {
    if (beforeIndex < beforeLines.length && line === beforeLines[beforeIndex]) {
      beforeIndex += 1;
      continue;
    }
    extra.push(line);
  }
  if (beforeIndex !== beforeLines.length || extra.length !== 2) return false;
  const noindexLines = extra.filter((line) => NOINDEX_TRUE_LINE.test(line));
  const reasonLines = extra.filter((line) => INDEXING_REASON_LINE.test(line));
  return noindexLines.length === 1 && reasonLines.length === 1;
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inlinkExemptionsDir = path.join(repoRoot, "data", "inlink-exemptions");

export function sha256Utf8(value) {
  return createHash("sha256").update(String(value), "utf8").digest("hex");
}

function splitFrontmatter(source) {
  const normalised = source.replace(/\r\n?/g, "\n");
  const match = normalised.match(/^---\n[\s\S]*?\n---\n/);
  if (!match) return { frontmatter: "", body: normalised };
  return { frontmatter: match[0], body: normalised.slice(match[0].length) };
}

function normalizeExemptionFile(filePath) {
  return String(filePath || "").replaceAll("\\", "/");
}

function assertExemptionEntry(entry, sourceName, index) {
  const prefix = `${sourceName}[${index}]`;
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    throw new Error(`${prefix} must be an object`);
  }
  for (const key of ["id", "file", "beforeSha256", "afterSha256"]) {
    if (typeof entry[key] !== "string" || !entry[key].trim()) {
      throw new Error(`${prefix} is missing a valid ${key}`);
    }
  }
  if (typeof entry.before !== "string" || typeof entry.after !== "string") {
    throw new Error(`${prefix} before and after must be strings`);
  }
  if (entry.before === entry.after) {
    throw new Error(`${prefix} before and after lines must differ`);
  }
  const file = normalizeExemptionFile(entry.file);
  if (!file || file.startsWith("/") || file.includes("..") || file.includes("\n")) {
    throw new Error(`${prefix} file must be a relative repository path`);
  }
  if (!/^[a-f0-9]{64}$/.test(entry.beforeSha256) || !/^[a-f0-9]{64}$/.test(entry.afterSha256)) {
    throw new Error(`${prefix} sha256 fields must be 64-character hex`);
  }
  if (entry.beforeSha256 !== sha256Utf8(entry.before) || entry.afterSha256 !== sha256Utf8(entry.after)) {
    throw new Error(`${prefix} sha256 does not match the stored line text`);
  }
}

export function loadInlinkExemptionEntries(directory = inlinkExemptionsDir) {
  if (!fs.existsSync(directory)) return [];
  const names = fs.readdirSync(directory).filter((name) => name.endsWith(".json")).sort();
  const entries = [];
  const filesSeen = new Map();
  for (const name of names) {
    const fullPath = path.join(directory, name);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch {
      throw new Error(`inlink exemption ${name} is not valid JSON`);
    }
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.entries)) {
      throw new Error(`inlink exemption ${name} must have an entries array`);
    }
    parsed.entries.forEach((entry, index) => {
      assertExemptionEntry(entry, name, index);
      const file = normalizeExemptionFile(entry.file);
      if (filesSeen.has(file)) {
        throw new Error(`duplicate inlink exemption file key ${file} in ${name} and ${filesSeen.get(file)}`);
      }
      filesSeen.set(file, name);
      entries.push({
        id: entry.id,
        file,
        before: entry.before,
        after: entry.after,
        beforeSha256: entry.beforeSha256,
        afterSha256: entry.afterSha256,
        source: name,
      });
    });
  }
  return entries;
}

const inlinkExemptions = loadInlinkExemptionEntries();

function matchesExemptionEntry(entry, file, beforeLine, afterLine) {
  return (
    entry.file === file
    && entry.before === beforeLine
    && entry.after === afterLine
    && entry.beforeSha256 === sha256Utf8(beforeLine)
    && entry.afterSha256 === sha256Utf8(afterLine)
  );
}

// Exact-match exemption only. Frontmatter bytes must be identical, exactly one
// body line may change, and (file path, before-line, after-line) must equal a
// committed entry in data/inlink-exemptions/*.json, compared by full text and
// SHA-256 of both lines. There is no denylist, service-path allowlist, or
// regex heuristic. Anything else is material.
export function isContextualInternalInlinkChange(before, after, filePath) {
  if (before === after) return false;
  const file = normalizeExemptionFile(filePath);
  if (!file) return false;
  const previous = splitFrontmatter(before);
  const next = splitFrontmatter(after);
  if (previous.frontmatter !== next.frontmatter) return false;
  const beforeLines = previous.body.split("\n");
  const afterLines = next.body.split("\n");
  if (beforeLines.length !== afterLines.length) return false;
  const changed = [];
  for (let index = 0; index < beforeLines.length; index += 1) {
    if (beforeLines[index] === afterLines[index]) continue;
    changed.push({ before: beforeLines[index], after: afterLines[index] });
    if (changed.length > 1) return false;
  }
  if (changed.length !== 1) return false;
  return inlinkExemptions.some((entry) => matchesExemptionEntry(entry, file, changed[0].before, changed[0].after));
}

export const isContextualInternalLinkChange = isContextualInternalInlinkChange;

// Finite, exact copy remaps used when caveat loans were retired as an Emet
// product. Educational caveat guides may remain; these strings only stop the
// firm from selling caveat loans as a current service.
export const RETIRED_CAVEAT_PRODUCT_REPLACEMENTS = Object.freeze([
  [
    'designatedServicePage: "/services/caveat-loans"',
    'designatedServicePage: "/services/first-second-mortgages"',
  ],
  [
    "Emet Capital's [caveat loan service](/services/first-second-mortgages) can help prepare a business-purpose file and compare whether it is ready to take to lenders.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages). Emet Capital can help prepare a business-purpose file and compare whether it is ready to take to lenders.",
  ],
  [
    "Borrowers seeking a transaction assessment can review Emet Capital's [caveat loan service](/services/first-second-mortgages); this guide provides general information, not legal, tax or financial advice.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages). This guide provides general information, not legal, tax or financial advice.",
  ],
  [
    "For the product pathway, see [caveat loans](/services/first-second-mortgages).",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages).",
  ],
  [
    "Use the [caveat loans service](/services/first-second-mortgages) with the notice, amount, deadline, property, current debt and exit evidence. General information only; not financial, legal, insolvency or tax advice.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages). Bring the notice, amount, deadline, property, current debt and exit evidence. General information only; not financial, legal, insolvency or tax advice.",
  ],
  [
    "Emet Capital provides [caveat loan solutions](/services/first-second-mortgages) for businesses requiring fast property-secured funding.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages).",
  ],
  [
    "Emet Capital arranges commercial and business-purpose caveat loans and does not arrange consumer finance.",
    "Emet Capital arranges commercial and business-purpose finance and does not arrange consumer finance.",
  ],
  [
    "On a caveat or other short-term property-secured commercial file, the firm assesses the purpose, title position, property support, required date and exit before approaching specialist lenders that may be able to assess the file.",
    "On a short-term property-secured commercial file, the firm assesses the purpose, title position, property support, required date and exit before approaching specialist lenders that may be able to assess the file.",
  ],
  [
    "For a business-purpose caveat-file discussion, use the [caveat loans service](/services/first-second-mortgages). This is commercial work only; consumer finance is not offered. Emet Capital can assess business-purpose enquiries from across Australia. Actual availability depends on the property jurisdiction, title position, lender coverage and the complete transaction.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages). This is commercial work only; consumer finance is not offered. Emet Capital can assess business-purpose enquiries from across Australia. Actual availability depends on the property jurisdiction, title position, lender coverage and the complete transaction.",
  ],
  [
    "Consider using experienced mortgage brokers specialising in [caveat loans](/services/first-second-mortgages) rather than approaching lenders directly. Specialist brokers know which lenders genuinely deliver speed versus those with more marketing than capability. They can pre-qualify your scenario, submit to appropriate lenders, and chase documentation processing—services that often accelerate settlement versus self-managed applications. Discuss their fee structure upfront—brokers may receive commission from lenders, charge fees directly to clients, or use a combination of both models.",
    "Consider using an experienced commercial mortgage broker rather than approaching lenders directly. Specialist brokers know which lenders genuinely deliver speed versus those with more marketing than capability. They can pre-qualify your scenario, submit to appropriate lenders, and chase documentation processing, services that often accelerate settlement versus self-managed applications. Discuss their fee structure upfront: brokers may receive commission from lenders, charge fees directly to clients, or use a combination of both models. If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages).",
  ],
  [
    "Alternatives include a negotiated settlement extension, [commercial property refinance](/services/refinancing-solutions), [caveat finance](/services/first-second-mortgages), a registered second mortgage, vendor finance or restructuring the transaction.",
    "Alternatives include a negotiated settlement extension, [commercial property refinance](/services/refinancing-solutions), a registered [first or second mortgage](/services/first-second-mortgages), vendor finance or restructuring the transaction.",
  ],
  [
    "- [Caveat Loans](/services/first-second-mortgages) - Fast property-secured funding",
    "- [first and second mortgages page](/services/first-second-mortgages) - Property-secured business funding",
  ],
  [
    'title: "Surry Hills Restaurant Acquisition: $3.2M Caveat Loan Success"',
    'title: "Surry Hills Restaurant Acquisition: $3.2M Short-Term Property-Secured Facility"',
  ],
  [
    'description: "How Emet Capital secured a $3.2M caveat loan in 48 hours for a prime Surry Hills restaurant acquisition in Sydney\'s competitive hospitality market."',
    'description: "An illustrative $3.2 million short-term property-secured facility for a Surry Hills restaurant acquisition, arranged through a commercial finance broker under compressed timing."',
  ],
  [
    'loanType: "Caveat Loan"',
    'loanType: "Short-term property-secured facility"',
  ],
  [
    "# Surry Hills Restaurant Acquisition: $3.2M Caveat Loan Success",
    "# Surry Hills Restaurant Acquisition: $3.2M Short-Term Property-Secured Facility",
  ],
  [
    "# Surry Hills Restaurant Acquisition: $3.2M Short-Term Property-Secured Facility\n\n*Example scenario — illustrative of the commercial finance situations Emet Capital is positioned to support. Not based on a specific client matter.*",
    "# Surry Hills Restaurant Acquisition: $3.2M Short-Term Property-Secured Facility\n\n*Example scenario: illustrative of the commercial finance situations Emet Capital is positioned to support. Not based on a specific client matter.*",
  ],
  [
    "For Emet Capital borrowers, the practical question is simple: can the land tax pressure be resolved with a clean payment plan, refinance, sale proceeds, commercial property loan, caveat-style short-term facility or second mortgage before enforcement makes the file harder?",
    "For a commercial borrower, the practical question is simple: can the land tax pressure be resolved with a clean payment plan, refinance, sale proceeds, commercial property loan or second mortgage before enforcement makes the file harder?",
  ],
  [
    "Emet Capital helps eligible commercial borrowers work out whether land tax arrears are best handled through refinance, second mortgage, caveat-style funding, private lending, sale timing or a negotiated non-loan option.",
    "Emet Capital helps eligible commercial borrowers work out whether land tax arrears are best handled through refinance, a second mortgage, private lending, sale timing or a negotiated non-loan option. If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages).",
  ],
  [
    "Emet Capital helps borrowers compare whether caveat loans, [private lending](/resources/guides/what-is-private-lending-australia), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide) or [commercial refinancing](/services/refinancing-solutions) is the cleaner pathway.",
    "Emet Capital helps borrowers compare [private lending](/resources/guides/what-is-private-lending-australia), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide) or [commercial refinancing](/services/refinancing-solutions). If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages).",
  ],
  [
    "At Emet Capital, we treat caveat pricing as a timing-and-exit question first.",
    "Treat caveat pricing as a timing-and-exit question first.",
  ],
  [
    "At Emet Capital, we see this as a timing and structure question, not just a funding question.",
    "This is a timing and structure question, not just a funding question.",
  ],
  [
    "The goal is not to force every urgent enquiry into a caveat loan.",
    "The goal is not to force every urgent enquiry into one product label.",
  ],
  [
    "Emet Capital helps eligible business borrowers compare commercial property, bridging, caveat, second mortgage, refinance, and private lending pathways.",
    "Emet Capital helps eligible business borrowers compare commercial property, bridging, second mortgage, refinance, and private lending pathways.",
  ],
  [
    "Yes. Emet Capital can help eligible commercial borrowers compare private, non-bank, bridging, caveat, second mortgage, and refinance options after a bank decline, subject to security, purpose, and lender assessment.",
    "Yes. Emet Capital can help eligible commercial borrowers compare private, non-bank, bridging, second mortgage, and refinance options after a bank decline, subject to security, purpose, and lender assessment.",
  ],
  [
    "Emet Capital helps eligible commercial borrowers compare caveat loans, bridging finance, private lending, second mortgages, and property-backed refinance options for settlement pressure.",
    "Emet Capital helps eligible commercial borrowers compare bridging finance, private lending, second mortgages, and property-backed refinance options for settlement pressure.",
  ],
  [
    "That helps identify whether the transaction needs urgent caveat finance or a more stable commercial facility.",
    "That helps identify whether the transaction needs a short-term property-secured facility or a more stable commercial facility.",
  ],
  [
    "Emet Capital helps borrowers compare structure, timing, and risk across caveat lending, [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), and private lending options.",
    "Emet Capital helps borrowers compare structure, timing, and risk across [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), first and second mortgages, and private lending options.",
  ],
  [
    "Emet Capital helps business borrowers compare [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), and [private lending](/resources/guides/what-is-private-lending-australia) when timing is tight.",
    "This guide explains how valuation delays affect caveat files. For market structure, see the [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide). If you need property-secured business funding, Emet Capital can help you compare [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), and [private lending](/resources/guides/what-is-private-lending-australia).",
  ],
  [
    "Emet Capital helps commercial borrowers compare caveat finance with second mortgages, bridging loans, private lending, and refinance options.",
    "Emet Capital helps commercial borrowers compare second mortgages, bridging loans, private lending, and refinance options.",
  ],
  [
    "Emet Capital helps borrowers compare [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [private lending](/resources/guides/what-is-private-lending-australia), and [commercial property finance](/resources/guides/commercial-property-loans-australia-complete-guide) options based on the actual file, not a generic product label.",
    "Borrowers can compare the [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [private lending](/resources/guides/what-is-private-lending-australia), and [commercial property finance](/resources/guides/commercial-property-loans-australia-complete-guide) based on the actual file, not a generic product label.",
  ],
  [
    "Emet Capital helps business borrowers compare whether an [urgent caveat loan](/resources/guides/urgent-caveat-loans), [settlement shortfall finance](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement), bridging finance, a second mortgage, or another private lending structure is more suitable for the file.",
    "This case study compares whether an [urgent caveat loan](/resources/guides/urgent-caveat-loans), [settlement shortfall finance](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement), bridging finance, a second mortgage, or another private lending structure is more suitable for the file.",
  ],
  [
    "Emet Capital helps eligible business borrowers compare second mortgages, refinances, caveat loans, private lending, working capital finance and asset-backed options.",
    "Emet Capital helps eligible business borrowers compare second mortgages, refinances, private lending, working capital finance and asset-backed options.",
  ],
  [
    "Emet Capital helps eligible business borrowers compare second mortgages, full refinance, caveat loans, private lending, working capital facilities and asset-backed options.",
    "Emet Capital helps eligible business borrowers compare second mortgages, full refinance, private lending, working capital facilities and asset-backed options.",
  ],
  [
    "Emet Capital helps borrowers compare second mortgage options against refinancing, caveat loans, bridging finance, private lending, and unsecured business finance.",
    "Emet Capital helps borrowers compare second mortgage options against refinancing, bridging finance, private lending, and unsecured business finance.",
  ],
  [
    "Emet Capital helps borrowers compare short-term caveat loans with [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), and [commercial property refinancing](/services/refinancing-solutions).",
    "This guide explains how short-term caveat loans work in the market. Compare it with the [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), and [commercial property refinancing](/services/refinancing-solutions).",
  ],
  [
    "Emet Capital helps eligible business borrowers compare private lending, commercial property finance, second mortgages, caveat loans, and refinancing options.",
    "Emet Capital helps eligible business borrowers compare private lending, commercial property finance, second mortgages, and refinancing options.",
  ],
  [
    "Emet Capital helps business borrowers prepare second mortgage files and compare second mortgages with refinancing, caveat loans, commercial property finance, and private lending.",
    "Emet Capital helps business borrowers prepare second mortgage files and compare second mortgages with refinancing, commercial property finance, and private lending.",
  ],
  [
    "Emet Capital helps commercial borrowers compare whether a private mortgage loan, second mortgage, caveat loan, commercial refinance, or working-capital structure is the cleaner fit.",
    "Emet Capital helps commercial borrowers compare whether a private mortgage loan, second mortgage, commercial refinance, or working-capital structure is the cleaner fit.",
  ],
  [
    "Emet Capital can help eligible commercial borrowers assess private lending pathways, prepare a lender-ready file, and compare structures across private credit, second mortgages, caveat loans, bridging finance, and commercial property refinance.",
    "Emet Capital can help eligible commercial borrowers assess private lending pathways, prepare a lender-ready file, and compare structures across private credit, second mortgages, bridging finance, and commercial property refinance.",
  ],
  [
    "Emet Capital helps eligible business borrowers compare options from lenders across structures such as private debt, private lending, second mortgages, caveat loans, and commercial refinance.",
    "Emet Capital helps eligible business borrowers compare options from lenders across structures such as private debt, private lending, second mortgages, and commercial refinance.",
  ],
  [
    "Emet Capital helps commercial borrowers package the file, identify the likely lender appetite, compare structures, and understand whether private debt, bank refinance, second mortgage, caveat loan, or another commercial facility is the better fit.",
    "Emet Capital helps commercial borrowers package the file, identify the likely lender appetite, compare structures, and understand whether private debt, bank refinance, second mortgage, or another commercial facility is the better fit.",
  ],
  [
    "Emet Capital helps eligible commercial borrowers diagnose the decline reason, package the file, compare lender pathways, and assess whether private lending, second mortgage finance, caveat finance, bridging finance, or commercial refinancing may be relevant.",
    "Emet Capital helps eligible commercial borrowers diagnose the decline reason, package the file, compare lender pathways, and assess whether private lending, second mortgage finance, bridging finance, or commercial refinancing may be relevant.",
  ],
  [
    "Emet Capital helps commercial borrowers compare second mortgages against the wider funding market. That can include [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), private lending, caveat loans, bridging finance, asset finance, invoice finance, and commercial refinance.",
    "Emet Capital helps commercial borrowers compare second mortgages against the wider funding market. That can include [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), private lending, bridging finance, asset finance, invoice finance, and commercial refinance.",
  ],
  [
    "Emet Capital provides commercial property finance including first and second mortgages, bridging finance, and caveat loans.",
    "Emet Capital is a commercial finance broker that can help eligible borrowers compare first and second mortgages and bridging finance.",
  ],
  [
    "Emet Capital helps eligible business borrowers compare residential-property-backed business finance against second mortgages, private lending, caveat finance, unsecured finance, equipment finance and refinance options.",
    "Emet Capital helps eligible business borrowers compare residential-property-backed business finance against second mortgages, private lending, unsecured finance, equipment finance and refinance options.",
  ],
  [
    "That may mean testing a caveat-loan pathway, a second mortgage pathway, or another private lending structure.",
    "That may mean testing a second mortgage pathway or another private lending structure.",
  ],
  [
    "we can compare whether a bridge, second mortgage, caveat loan, private mortgage facility, or longer-term commercial property loan is the cleaner option.",
    "we can compare whether a bridge, second mortgage, private mortgage facility, or longer-term commercial property loan is the cleaner option.",
  ],
  [
    "The goal is to identify whether a bridge, refinance, second mortgage, caveat loan, or standard commercial loan is the most practical fit for the transaction.",
    "The goal is to identify whether a bridge, refinance, second mortgage, or standard commercial loan is the most practical fit for the transaction.",
  ],
  [
    "Emet Capital helps Australian business owners compare urgent business lender options against [private lending](/resources/guides/what-is-private-lending-australia), [business finance](/resources/guides/working-capital-loans-for-smes), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), and [caveat loans](/resources/guides/caveat-loans-australia-complete-guide).",
    "Emet Capital helps Australian business owners compare urgent business lender options against [private lending](/resources/guides/what-is-private-lending-australia), [business finance](/resources/guides/working-capital-loans-for-smes), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), [second mortgages](/resources/guides/second-mortgages-for-business-guide), and [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide).",
  ],
  [
    "It helps commercial borrowers identify whether the shortfall is a refinance issue, bridging issue, caveat issue, second mortgage issue or negotiation issue.",
    "It helps commercial borrowers identify whether the shortfall is a refinance issue, bridging issue, second mortgage issue or negotiation issue.",
  ],
  [
    "Emet Capital helps eligible business borrowers identify the documents lenders are likely to need, package the file around purpose and exit, and compare second mortgage options against refinancing, caveat loans, commercial property finance, and private lending.",
    "Emet Capital helps eligible business borrowers identify the documents lenders are likely to need, package the file around purpose and exit, and compare second mortgage options against refinancing, commercial property finance, and private lending.",
  ],
  [
    "then compare whether a [caveat loan](/resources/guides/caveat-loans-australia-complete-guide), [second mortgage](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), or refinance pathway was the cleaner structure.",
    "then compare whether a [second mortgage](/resources/guides/second-mortgages-for-business-guide), [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), or refinance pathway was the cleaner structure.",
  ],
  [
    "Sometimes it is a [second mortgage](/resources/guides/second-mortgages-for-business-guide), [caveat loan](/resources/guides/caveat-loans-australia-complete-guide), bridging facility, invoice finance, asset finance, or a reworked bank submission.",
    "Sometimes it is a [second mortgage](/resources/guides/second-mortgages-for-business-guide), bridging facility, invoice finance, asset finance, or a reworked bank submission.",
  ],
  [
    "Emet Capital helps borrowers compare private lending mortgages with [bank lending](/resources/guides/private-lending-vs-bank-lending-which-is-better), commercial property loans, second mortgages, caveat loans, and refinance options.",
    "Emet Capital helps borrowers compare private lending mortgages with [bank lending](/resources/guides/private-lending-vs-bank-lending-which-is-better), commercial property loans, second mortgages, and refinance options.",
  ],
  [
    "Emet Capital helps borrowers compare [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), [private lending](/resources/guides/what-is-private-lending-australia), and [caveat loans](/resources/guides/caveat-loans-australia-complete-guide) when timing is tight.",
    "Emet Capital helps borrowers compare [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), and [private lending](/resources/guides/what-is-private-lending-australia) when timing is tight.",
  ],
  [
    "Emet Capital helps borrowers compare [first and second mortgage options](/services/first-second-mortgages), [commercial property refinancing](/services/refinancing-solutions), [private lending](/resources/guides/what-is-private-lending-australia), and [caveat loans](/resources/guides/caveat-loans-australia-complete-guide) when consent becomes a roadblock.",
    "Emet Capital helps borrowers compare [first and second mortgage options](/services/first-second-mortgages), [commercial property refinancing](/services/refinancing-solutions), and [private lending](/resources/guides/what-is-private-lending-australia) when consent becomes a roadblock.",
  ],
  [
    "It is not for consumer borrowing or personal-purpose lending. Emet Capital works with eligible business borrowers, property investors, and developers. If your funding need is specifically property-backed, also compare [second mortgages for business](/resources/guides/second-mortgages-for-business-guide), [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), and [commercial property refinancing](/services/refinancing-solutions).",
    "It is not for consumer borrowing or personal-purpose lending. Emet Capital works with eligible business borrowers, property investors, and developers. If your funding need is specifically property-backed, also compare [second mortgages for business](/resources/guides/second-mortgages-for-business-guide) and [commercial property refinancing](/services/refinancing-solutions).",
  ],
  [
    "It is not written for consumer borrowing. Emet Capital works with eligible business borrowers, property investors, and developers. If your need is specifically property-backed, compare [second mortgages for business](/resources/guides/second-mortgages-for-business-guide), [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), and [commercial property refinancing](/services/refinancing-solutions).",
    "It is not written for consumer borrowing. Emet Capital works with eligible business borrowers, property investors, and developers. If your need is specifically property-backed, compare [second mortgages for business](/resources/guides/second-mortgages-for-business-guide) and [commercial property refinancing](/services/refinancing-solutions).",
  ],
  [
    "Ready to explore quick caveat loan options for your urgent funding needs? Engage with experienced finance brokers specialising in caveat lending who can match you with lenders genuinely capable of delivering speed, prepare your application comprehensively to eliminate common delays, and provide realistic timeline expectations based on your specific circumstances and property characteristics.",
    "If you need property-secured business funding, see our [first and second mortgages page](/services/first-second-mortgages). An experienced commercial finance broker can help match you with lenders that may be able to assess the file, prepare the application, and give realistic timeline expectations based on the property and documents.",
  ],
  [
    'At Emet Capital, we look at caveat-related issues from a commercial lending perspective. The real question is not just “what is a caveatable interest?” It is “does a real property-linked interest exist, and what does that mean for funding, settlement, refinance, or enforcement?”',
    'From a commercial lending perspective, the real question is not just “what is a caveatable interest?” It is “does a real property-linked interest exist, and what does that mean for funding, settlement, refinance, or enforcement?”',
  ],
  [
    "When the deadline is tight, a specialist broker can help compare a bridge against [private lending](/resources/guides/what-is-private-lending-australia), [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), or [commercial refinance](/services/refinancing-solutions) before the borrower commits to one pathway.",
    "When the deadline is tight, a specialist broker can help compare a bridge against [private lending](/resources/guides/what-is-private-lending-australia) or [commercial refinance](/services/refinancing-solutions) before the borrower commits to one pathway.",
  ],
  [
    "For property-backed files, a broker may compare [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), [second mortgages without refinancing](/resources/guides/second-mortgage-without-refinancing-your-first-mortgage-in-australia), and [bridge lending for commercial property](/resources/guides/bridge-lending-australia-commercial-property).",
    "For property-backed files, a broker may compare [second mortgages without refinancing](/resources/guides/second-mortgage-without-refinancing-your-first-mortgage-in-australia) and [bridge lending for commercial property](/resources/guides/bridge-lending-australia-commercial-property).",
  ],
  [
    "In that case, a broker may compare a bridge facility with a [second mortgage without refinancing](/resources/guides/second-mortgage-without-refinancing-your-first-mortgage-in-australia) or a [caveat loan](/resources/guides/caveat-loans-australia-complete-guide), depending on the security and urgency.",
    "In that case, a broker may compare a bridge facility with a [second mortgage without refinancing](/resources/guides/second-mortgage-without-refinancing-your-first-mortgage-in-australia), depending on the security and urgency.",
  ],
  [
    "For context, compare this guide with Emet Capital's main [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide), the guide to [short-term caveat loans](/resources/guides/short-term-caveat-loans-australia), and the broader [private lending Australia guide](/resources/guides/what-is-private-lending-australia). This article is general information only and not financial advice.",
    "For context, compare this guide with the [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide), the guide to [short-term caveat loans](/resources/guides/short-term-caveat-loans-australia), and the broader [private lending Australia guide](/resources/guides/what-is-private-lending-australia). This article is general information only and not financial advice.",
  ],
  [
    "This guide gives business borrowers a decision framework for comparing a delayed second mortgage with a caveat finance fallback. It is written from Emet Capital's position as a broker connecting borrowers with lenders.",
    "This guide gives business borrowers a decision framework for comparing a delayed second mortgage with other short-term property-secured structures. Emet Capital is a commercial finance broker connecting borrowers with lenders.",
  ],
  [
    "Where a caveat loan is not the cleanest structure, we compare adjacent options such as [private mortgage lending](/resources/guides/private-mortgage-lending-commercial-borrowers), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), [asset-backed lending](/resources/guides/asset-backed-lending-and-asset-finance), or business finance alternatives.",
    "Where a short-term property-secured facility is not the cleanest structure, adjacent options include [private mortgage lending](/resources/guides/private-mortgage-lending-commercial-borrowers), [commercial property loans](/resources/guides/commercial-property-loans-australia-complete-guide), [asset-backed lending](/resources/guides/asset-backed-lending-and-asset-finance), or business finance alternatives.",
  ],
  [
    "Emet Capital starts with four questions: what is the urgent business purpose, what property security supports it, what evidence confirms the value, and how does the loan end? If those answers are strong, lender matching becomes faster and more realistic.",
    "A broker typically starts with four questions: what is the urgent business purpose, what property security supports it, what evidence confirms the value, and how does the loan end? If those answers are strong, lender matching becomes faster and more realistic.",
  ],
  [
    "This guide is part of our **Caveat Loans** series. For a complete overview, see our [Complete Caveat Loans Guide](/resources/guides/caveat-loans-australia-complete-guide).",
    "This guide is part of the **Caveat Loans** series. For a complete overview, see the [Complete Caveat Loans Guide](/resources/guides/caveat-loans-australia-complete-guide).",
  ],
  [
    "We usually start with four questions: what deadline is being solved, what property supports the facility, what is the exact repayment event, and what happens if the exit is late? If those answers are clear, a short-term caveat loan may be worth comparing.",
    "We usually start with four questions: what deadline is being solved, what property supports the facility, what is the exact repayment event, and what happens if the exit is late? If those answers are clear, a second mortgage, bridging finance, or private lending facility may be worth comparing.",
  ],
  [
    "A good broker also tests alternatives. Sometimes the better structure is a [second mortgage](/resources/guides/second-mortgages-for-business-guide), [private lending](/resources/guides/what-is-private-lending-australia), asset-backed facility, or negotiated extension rather than a caveat loan.",
    "A good broker also tests alternatives. Sometimes the better structure is a [second mortgage](/resources/guides/second-mortgages-for-business-guide), [private lending](/resources/guides/what-is-private-lending-australia), asset-backed facility, or negotiated extension.",
  ],
  [
    "If the business has strong receivables, the conversation may move toward invoice finance. If it owns usable equipment or stock, asset-backed lending may be relevant. If the business owns property and the deadline is compressed, a caveat loan, second mortgage, or short-term private lending structure may be considered. If the issue is several debts maturing at once, [business debt consolidation](/resources/guides/business-debt-consolidation-australia) may be part of the discussion.",
    "If the business has strong receivables, the conversation may move toward invoice finance. If it owns usable equipment or stock, asset-backed lending may be relevant. If the business owns property and the deadline is compressed, a second mortgage, bridging finance, or short-term private lending structure may be considered. If the issue is several debts maturing at once, [business debt consolidation](/resources/guides/business-debt-consolidation-australia) may be part of the discussion.",
  ],
  [
    "First, identify whether the second mortgage is still viable. Second, confirm the hard deadline. Third, check whether a caveat fallback is legally and commercially possible. Fourth, compare total cost and exit risk. Fifth, decide whether speed justifies changing the structure.",
    "First, identify whether the second mortgage is still viable. Second, confirm the hard deadline. Third, check whether refinance, a different security property, or private lending is workable. Fourth, compare total cost and exit risk. Fifth, decide whether speed justifies changing the structure.",
  ],
  [
    "The aim is not to force the borrower into the fastest product. The aim is to identify which lender type and security structure best matches the transaction. In some cases, that may be [urgent caveat finance](/resources/guides/urgent-caveat-loans). In others, it may be [second mortgage finance](/services/first-second-mortgages), [bridging finance](/services/bridging-finance), [private lending](/services/private-lending), or [commercial property finance](/services/commercial-property-finance).",
    "The aim is not to force the borrower into the fastest product. The aim is to identify which lender type and security structure best matches the transaction. That may be [second mortgage finance](/services/first-second-mortgages), [bridging finance](/services/bridging-finance), [private lending](/services/private-lending), or [commercial property finance](/services/commercial-property-finance).",
  ],
  [
    "The goal is not to force every urgent file into a caveat loan. Sometimes the better answer is a standard bridge. Sometimes it is a [private lending](/resources/guides/what-is-private-lending-australia) structure, a second mortgage, a vendor extension, or a broader refinance.",
    "The goal is not to force every urgent file into one product label. Sometimes the better answer is a standard bridge. Sometimes it is a [private lending](/resources/guides/what-is-private-lending-australia) structure, a second mortgage, a vendor extension, or a broader refinance.",
  ],
  [
    "A borrower with strong equity and a two-week deadline may suit a caveat-led approach. A borrower with more time and a clean refinance path may be better served by [commercial property refinancing](/services/refinancing-solutions). A borrower wanting to preserve an existing first mortgage may need [first and second mortgage funding](/resources/guides/second-mortgages-for-business-guide).",
    "A borrower with strong equity and a two-week deadline may need a short-term property-secured facility such as bridging finance or a second mortgage. A borrower with more time and a clean refinance path may be better served by [commercial property refinancing](/services/refinancing-solutions). A borrower wanting to preserve an existing first mortgage may need [first and second mortgage funding](/resources/guides/second-mortgages-for-business-guide).",
  ],
  [
    "- **[Caveat Loans Australia Complete Guide](/resources/guides/caveat-loans-australia-complete-guide)** — compare a caveat structure where timing is urgent.",
    "- **[Caveat Loans Australia Complete Guide](/resources/guides/caveat-loans-australia-complete-guide)** — educational guide to how caveat lending works in the Australian market.",
  ],
  [
    "- **[Caveat Loans Australia](/resources/guides/caveat-loans-australia-complete-guide)** — compare faster caveat-backed funding where urgency is high.",
    "- **[Caveat Loans Australia](/resources/guides/caveat-loans-australia-complete-guide)** — educational guide to how caveat lending works in the Australian market.",
  ],
  [
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — compare urgent caveat finance with a registered second mortgage.",
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — educational comparison of caveat security and registered second mortgages.",
  ],
  [
    "A broker may also help when you need to preserve an existing loan while adding new funding. In those cases, a [second mortgage](/resources/guides/second-mortgages-for-business-guide), [caveat loan](/resources/guides/caveat-loans-australia-complete-guide), or [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide) may need to be compared against a full refinance.",
    "A broker may also help when you need to preserve an existing loan while adding new funding. In those cases, a [second mortgage](/resources/guides/second-mortgages-for-business-guide) or [bridging finance](/resources/guides/bridging-finance-australia-complete-property-guide) may need to be compared against a full refinance.",
  ],
  [
    "This is common where the borrower is comparing [private lending](/resources/guides/what-is-private-lending-australia), a [second mortgage](/resources/guides/second-mortgages-for-business-guide), a caveat-backed facility, or a short-term commercial property refinance. The same borrower may technically qualify for several structures, but only one or two may make sense once timing, consent, costs, and exit are considered.",
    "This is common where the borrower is comparing [private lending](/resources/guides/what-is-private-lending-australia), a [second mortgage](/resources/guides/second-mortgages-for-business-guide), or a short-term commercial property refinance. The same borrower may technically qualify for several structures, but only one or two may make sense once timing, consent, costs, and exit are considered.",
  ],
  [
    "If the borrower is comparing [commercial property refinancing](/services/refinancing-solutions), [caveat loans](/resources/guides/caveat-loans-australia-complete-guide), and second mortgages at the same time, a broker can help avoid choosing the first available option just because it is visible.",
    "If the borrower is comparing [commercial property refinancing](/services/refinancing-solutions) and second mortgages at the same time, a broker can help avoid choosing the first available option just because it is visible.",
  ],
  [
    "The second step is to map security options. A first mortgage, second mortgage, caveat, commercial property refinance, or asset-backed facility can all sit in different risk positions. Choosing the wrong security structure can make a workable deal harder than it needs to be.",
    "The second step is to map security options. A first mortgage, second mortgage, commercial property refinance, or asset-backed facility can all sit in different risk positions. Choosing the wrong security structure can make a workable deal harder than it needs to be.",
  ],
  [
    "A strong caveat file does not rely on urgency alone. It combines clear property evidence, a defined commercial use, prepared documents, and an exit that can be explained without optimism.",
    "A strong short-term property-secured file does not rely on urgency alone. It combines clear property evidence, a defined commercial use, prepared documents, and an exit that can be explained without optimism.",
  ],
  [
    "A caveat loan may suit a narrower urgent scenario where property equity exists and timing is extremely compressed. It should be used carefully because the term is short and the exit needs to be clear. Our [caveat loans guide](/resources/guides/caveat-loans-australia-complete-guide) explains the mechanics.",
    "A caveat loan may suit a narrower urgent scenario where property equity exists and timing is extremely compressed. It should be used carefully because the term is short and the exit needs to be clear. The [caveat loans guide](/resources/guides/caveat-loans-australia-complete-guide) explains the mechanics.",
  ],
  [
    "That is why caveats matter so much in urgent transactions. They can restrict sale, refinance, or further dealings until the claimed interest is resolved. If you need the broader mechanics, start with our guide to [caveat loans in Australia](/resources/guides/caveat-loans-australia-complete-guide).",
    "That is why caveats matter so much in urgent transactions. They can restrict sale, refinance, or further dealings until the claimed interest is resolved. If you need the broader mechanics, start with the [caveat loans in Australia](/resources/guides/caveat-loans-australia-complete-guide) guide.",
  ],
  [
    "4. Is any second mortgage, caveat, or mezzanine layer proposed?",
    "4. Is any second mortgage or mezzanine layer proposed?",
  ],
  [
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — compare urgent caveat funding with structured second mortgage finance.",
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — educational comparison of caveat security and registered second mortgages.",
  ],
  [
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — when a caveat loan may be considered instead.",
    "- **[Caveat Loan vs Second Mortgage](/resources/guides/caveat-loan-vs-second-mortgage-which-is-right-for-you)** — educational comparison of caveat security and registered second mortgages.",
  ],
  [
    "- **[Caveat Loans for Property Settlement: Bridge Your Purchase](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase)** — Useful if your exit depends on a linked settlement or purchase transaction.",
    "- **[Settlement Shortfall Finance in Australia](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement)** — Useful if your exit depends on a linked settlement or purchase transaction.",
  ],
  [
    "- [Caveat Loans for Property Settlement: Bridge Your Purchase](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase)",
    "- [Settlement Shortfall Finance in Australia](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement)",
  ],
  [
    "- **[Caveat Loans for Property Settlement](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase)** — Useful if caveat issues arise during a time-sensitive settlement.",
    "- **[Settlement Shortfall Finance in Australia](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement)** — Useful if caveat issues arise during a time-sensitive settlement.",
  ],
  [
    "That is why caveat issues often become urgent funding problems. A borrower may suddenly need a shorter-term structure, extra time, or a negotiated title solution. Where timing is critical, **[caveat loans for settlement](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase)** and **[urgent caveat loans](/resources/guides/urgent-caveat-loans)** are often the first practical comparison points.",
    "That is why caveat issues often become urgent funding problems. A borrower may suddenly need a shorter-term structure, extra time, or a negotiated title solution. Where timing is critical, caveat loans for settlement and **[urgent caveat loans](/resources/guides/urgent-caveat-loans)** are often the first practical comparison points.",
  ],
  [
    "- **[Caveat Loans for Property Settlement](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase)** — Useful when a title issue is colliding with a settlement deadline.",
    "- **[Settlement Shortfall Finance in Australia](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement)** — Useful when a title issue is colliding with a settlement deadline.",
  ],
  [
    "- **[Getting a Second Mortgage](/resources/guides/getting-a-second-mortgage)** — borrower preparation and approval considerations.",
    "- **[Getting a Second Mortgage](/services/first-second-mortgages)** — borrower preparation and approval considerations.",
  ],
  [
    "In limited urgent commercial scenarios, a [caveat loan](/resources/guides/caveat-loans-australia-complete-guide) or [caveat loan for settlement](/resources/guides/caveat-loans-for-property-settlement-bridge-your-purchase) may be discussed. Legal advice is important because caveats, mortgages, and consent rights are different security concepts.",
    "In limited urgent commercial scenarios, a [caveat loan](/resources/guides/caveat-loans-australia-complete-guide) or [settlement shortfall finance](/resources/guides/settlement-shortfall-finance-in-australia-what-to-do-when-funds-are-short-before-settlement) may be discussed. Legal advice is important because caveats, mortgages, and consent rights are different security concepts.",
  ],
  [
    "- **[Getting a Second Mortgage](/resources/guides/getting-a-second-mortgage)** — how the process usually works from enquiry to settlement.",
    "- **[Getting a Second Mortgage](/services/first-second-mortgages)** — how the process usually works from enquiry to settlement.",
  ],
  [
    "- **[Getting a Second Mortgage](/resources/guides/getting-a-second-mortgage)** — process steps and timing considerations.",
    "- **Getting a Second Mortgage** — process steps and timing considerations.",
  ],
  [
    "- [Caveat Loan Interest Rates](/resources/guides/caveat-loan-interest-rates-what-you-ll-really-pay-2025)",
    "- Caveat Loan Interest Rates",
  ],
  [
    "This page owns the decision intent **how commercial mortgage pricing works and how to compare offers**. For product eligibility and application steps, use the [commercial property loans guide](/resources/guides/commercial-property-loans-australia-complete-guide). For lender-type comparisons, see [bank versus private commercial loan pricing](/resources/guides/commercial-loan-rates-banks-vs-private-lenders-compared).",
    "This page owns the decision intent **how commercial mortgage pricing works and how to compare offers**. For product eligibility and application steps, use the [commercial property loans guide](/resources/guides/commercial-property-loans-australia-complete-guide). For lender-type comparisons, see bank versus private commercial loan pricing.",
  ],
  [
    "- [Commercial Loan Rates Comparison](/resources/guides/commercial-loan-rates-banks-vs-private-lenders-compared)",
    "- Commercial Loan Rates Comparison",
  ],
  [
    "- **[First Mortgagee Consent Delay: Caveat Loan vs Second Mortgage](/resources/guides/first-mortgagee-consent-delay-caveat-loan-vs-second-mortgage)** — a focused comparison of two possible structures when timing becomes critical.",
    "- **First Mortgagee Consent Delay: Caveat Loan vs Second Mortgage** — a focused comparison of two possible structures when timing becomes critical.",
  ],
  [
    "- **[First Mortgagee Consent Delay: Caveat Loan vs Second Mortgage](/resources/guides/first-mortgagee-consent-delay-caveat-loan-vs-second-mortgage)** — a detailed fallback comparison.",
    "- **First Mortgagee Consent Delay: Caveat Loan vs Second Mortgage** — a detailed fallback comparison.",
  ],
]);

export function applyRetiredCaveatProductCopy(source) {
  let updated = source.replaceAll(
    'designatedServicePage: "/services/caveat-loans"',
    'designatedServicePage: "/services/first-second-mortgages"',
  );
  updated = updated.replace(/\]\(\/services\/caveat-loans(?:\/[^)]*)?\)/g, "](/services/first-second-mortgages)");
  for (const [from, to] of RETIRED_CAVEAT_PRODUCT_REPLACEMENTS) {
    updated = updated.replaceAll(from, to);
  }
  updated = updated.replaceAll(
    "across caveat loans, second mortgages,",
    "across second mortgages,",
  );
  updated = updated.replaceAll("our **[caveat", "the **[caveat");
  updated = updated.replaceAll("our [caveat", "the [caveat");
  updated = updated.replaceAll("Our [caveat", "The [caveat");
  updated = updated.replaceAll("our [Complete Caveat Loans Guide]", "the [Complete Caveat Loans Guide]");
  return updated.replace(
    /\[[^\]]*caveat[^\]]*\]\(\/services\/first-second-mortgages\)/gi,
    "[first and second mortgages page](/services/first-second-mortgages)",
  );
}

export function isRetiredProductCopyChange(before, after) {
  if (before === after) return false;
  return applyRetiredCaveatProductCopy(before) === after;
}
