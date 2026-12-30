import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { HUMANISE_ALLOWED_WORD_SET } from "./humanise-allowed-words.mjs";
import { isExactNoindexFrontmatterChange, isInternalLinkOnlyChange, isWave1OwnerCopyChange } from "./content-change-policy.mjs";

export const HUMANISE_PACKAGE_ID = "humanise-20261201";
export const HUMANISE_SCHEMA_VERSION = 1;
export const HUMANISE_FILENAME_RE = /^humanise-.+\.json$/;
export const HUMANISE_SOURCE_PATH_RE = /^src\/content\/(?:guides|case-studies|insights)\/[^/]+\.md$/;
export const BOLD_LEAD_COLON_RE = /^(\s*(?:[-*]|\d+\.)\s+\*\*[^*\n]+\*\*)\s+\u2014\s+/;
export const GENERIC_H2_RE = /^##\s+(?:Conclusion|Final Thoughts|Key Takeaways|Summary)\s*$/i;
export const EM_DASH = "\u2014";
export const HORIZONTAL_BAR = "\u2015";
export const SPACED_EN_DASH_RE = / \u2013 /;
export const EM_DASH_ENCODING_RE = /(?:\u2014|\u2015|&mdash;?|&#0*8212(?![0-9]);?|&#x0*2014(?![0-9a-f]);?|&#0*8213(?![0-9]);?|&#x0*2015(?![0-9a-f]);?)/i;

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const HUMANISE_DATA_DIR = path.join(repoRoot, "data", "editorial-remediations");
export const CONTENT_REPAIR_DIR = path.join(repoRoot, "data", "seo-repairs");
export const CONTENT_REPAIR_FILENAME_RE = /^repair_[a-z0-9-]+\.json$/;

const HUMANISE_TELL_RES = [
  /leverage/i,
  /navigate/i,
  /unlock/i,
  /seamless/i,
  /robust/i,
  /landscape/i,
  /crucial/i,
  /comprehensive/i,
  /tailored/i,
  /streamline/i,
  /game-changer/i,
  /furthermore/i,
  /moreover/i,
  /additionally/i,
  /whether you['’]re/i,
  /in today['’]s/i,
  /it['’]s important to note/i,
  /delve/i,
  /paramount/i,
  SPACED_EN_DASH_RE,
];

const NAMED_HTML_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  shy: "\u00ad",
  zwnj: "\u200c",
  zwj: "\u200d",
  zwnbsp: "\ufeff",
  mdash: "\u2014",
  ndash: "\u2013",
  hellip: "\u2026",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
};

const NEGATION_MARKERS = new Set([
  "not",
  "no",
  "never",
  "neither",
  "nor",
  "cannot",
  "cant",
  "wont",
  "isnt",
  "arent",
  "wasnt",
  "werent",
  "doesnt",
  "didnt",
  "dont",
  "wouldnt",
  "couldnt",
  "shouldnt",
  "havent",
  "hasnt",
  "hadnt",
  "mustnt",
  "mightnt",
  "neednt",
  "oughtnt",
  "shant",
  "aint",
  "non",
  "un",
]);

const FORBIDDEN_TO_MARKUP_RE = /<!--|&shy;|&zwnj;|&zwj;|&#0*(?:173|8203|8204|8205|847|65279);?|&#x0*(?:ad|00ad|200b|200c|200d|200e|200f|2060|feff|180e);?/i;

export function sha256Utf8(value) {
  return createHash("sha256").update(String(value), "utf8").digest("hex");
}

export function normalizeRepoPath(filePath) {
  return String(filePath || "").replaceAll("\\", "/");
}

export function splitMarkdownFrontmatter(source) {
  const text = String(source).replace(/\r\n?/g, "\n");
  const match = text.match(/^---\n[\s\S]*?\n---(?:\n|$)/);
  if (!match) return { frontmatter: "", body: text };
  return { frontmatter: match[0], body: text.slice(match[0].length) };
}

export function boldLeadColon(line) {
  return String(line).replace(BOLD_LEAD_COLON_RE, "$1: ");
}

export function isHumaniseTriggerLine(line) {
  const value = String(line);
  if (value.includes(EM_DASH)) return true;
  if (GENERIC_H2_RE.test(value)) return true;
  return HUMANISE_TELL_RES.some((pattern) => pattern.test(value));
}

export function containsEmDashEncoding(line) {
  return EM_DASH_ENCODING_RE.test(String(line));
}

function isFenceLine(line) {
  return /^\s*(```|~~~)/.test(line);
}

function isScriptOpenLine(line) {
  return /<script\b/i.test(line);
}

function isScriptCloseLine(line) {
  return /<\/script>/i.test(line);
}

export function isIndentedCodeLine(line) {
  return /^\t/.test(line) || /^ {4}/.test(line);
}

function isProtectedLine(line, state) {
  if (state.inFence) {
    if (isFenceLine(line)) state.inFence = false;
    return true;
  }
  if (state.inScript) {
    if (isScriptCloseLine(line)) state.inScript = false;
    return true;
  }
  if (isFenceLine(line)) {
    state.inFence = true;
    return true;
  }
  if (isScriptOpenLine(line)) {
    if (!isScriptCloseLine(line)) state.inScript = true;
    return true;
  }
  if (isIndentedCodeLine(line)) return true;
  return false;
}

export function mapRemediatableBodyLines(source, mapLine) {
  const { frontmatter, body } = splitMarkdownFrontmatter(source);
  const lines = body.split("\n");
  const state = { inFence: false, inScript: false };
  const next = lines.map((line) => mapLine(line, { protectedRegion: isProtectedLine(line, state) }));
  return frontmatter + next.join("\n");
}

export function applyHumaniseWholeLineReplacements(source, pairs) {
  if (!pairs || pairs.size === 0) return source;
  return mapRemediatableBodyLines(source, (line, { protectedRegion }) => {
    if (protectedRegion) return line;
    return pairs.has(line) ? pairs.get(line) : line;
  });
}

export function lineSourcePaths(line) {
  if (Array.isArray(line?.sourcePaths)) return line.sourcePaths.map(normalizeRepoPath);
  if (typeof line?.sourcePath === "string" && line.sourcePath) return [normalizeRepoPath(line.sourcePath)];
  return [];
}

export function pairsByPathFromHumaniseData(data) {
  const byPath = new Map();
  for (const line of Array.isArray(data?.lines) ? data.lines : []) {
    if (typeof line?.from !== "string" || typeof line?.to !== "string") continue;
    for (const sourcePath of lineSourcePaths(line)) {
      if (!byPath.has(sourcePath)) byPath.set(sourcePath, new Map());
      byPath.get(sourcePath).set(line.from, line.to);
    }
  }
  return byPath;
}

export function pairsFromHumaniseData(data) {
  const pairs = new Map();
  for (const line of Array.isArray(data?.lines) ? data.lines : []) {
    if (typeof line?.from === "string" && typeof line?.to === "string") {
      pairs.set(line.from, line.to);
    }
  }
  return pairs;
}

function hex64(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

export function humaniseSuccessorHashes(file = {}) {
  const raw = file?.successorSha256;
  if (Array.isArray(raw)) {
    const hashes = [];
    const seen = new Set();
    for (const value of raw) {
      if (!hex64(value) || seen.has(value)) continue;
      seen.add(value);
      hashes.push(value);
    }
    return hashes;
  }
  return hex64(raw) ? [raw] : [];
}

function hex40(value) {
  return typeof value === "string" && /^[a-fA-F0-9]{40}$/.test(value);
}

export function loadContentRepairPages(directory = CONTENT_REPAIR_DIR) {
  const pages = [];
  if (!fs.existsSync(directory)) return pages;
  for (const name of fs.readdirSync(directory).sort()) {
    if (!CONTENT_REPAIR_FILENAME_RE.test(name)) continue;
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(path.join(directory, name), "utf8"));
    } catch {
      continue;
    }
    if (!Array.isArray(parsed?.pages)) continue;
    for (const page of parsed.pages) {
      if (!page || typeof page !== "object" || Array.isArray(page)) continue;
      const sourcePath = normalizeRepoPath(page.sourcePath);
      if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) continue;
      if (!hex64(page.beforeSha256) || !hex64(page.afterSha256)) continue;
      pages.push({
        sourcePath,
        beforeSha256: page.beforeSha256,
        afterSha256: page.afterSha256,
        repairId: typeof parsed.repairId === "string" ? parsed.repairId : name,
      });
    }
  }
  return pages;
}

export function resolveContentRepairPages(options = {}) {
  if (Object.prototype.hasOwnProperty.call(options, "contentRepairs")) {
    return Array.isArray(options.contentRepairs) ? options.contentRepairs : [];
  }
  return loadContentRepairPages(options.repairDir);
}

export function isCurrentHashOnContentRepairChain(currentHash, startHash, edges) {
  if (!hex64(currentHash) || !hex64(startHash) || currentHash === startHash) return false;
  const byBefore = new Map();
  for (const edge of edges || []) {
    if (!hex64(edge?.beforeSha256) || !hex64(edge?.afterSha256)) continue;
    if (!byBefore.has(edge.beforeSha256)) byBefore.set(edge.beforeSha256, []);
    byBefore.get(edge.beforeSha256).push(edge.afterSha256);
  }
  const seen = new Set([startHash]);
  const queue = [startHash];
  while (queue.length) {
    const hash = queue.shift();
    for (const next of byBefore.get(hash) || []) {
      if (next === currentHash) return true;
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(next);
    }
  }
  return false;
}

export function isHumaniseFileSupersededByContentRepair(currentHash, file = {}, repairs = []) {
  const sourcePath = normalizeRepoPath(file.sourcePath);
  const startHash = file.afterSha256;
  if (!sourcePath || !hex64(startHash) || !hex64(currentHash) || currentHash === startHash) return false;
  const edges = [];
  for (const page of repairs || []) {
    if (normalizeRepoPath(page.sourcePath) !== sourcePath) continue;
    if (!hex64(page.beforeSha256) || !hex64(page.afterSha256)) continue;
    edges.push({ beforeSha256: page.beforeSha256, afterSha256: page.afterSha256 });
  }
  for (const successor of humaniseSuccessorHashes(file)) {
    if (successor === startHash) continue;
    edges.push({ beforeSha256: startHash, afterSha256: successor });
  }
  return isCurrentHashOnContentRepairChain(currentHash, startHash, edges);
}

export function isHumaniseFileLinkOnlySuccessor(contents, file = {}, options = {}) {
  const appliedContents = options.appliedContents;
  if (typeof appliedContents !== "string") return false;
  if (
    !isInternalLinkOnlyChange(appliedContents, contents)
    && !isExactNoindexFrontmatterChange(appliedContents, contents)
    && !isWave1OwnerCopyChange(appliedContents, contents)
  ) {
    return false;
  }
  const { appliedContents: _ignored, ...baseOptions } = options;
  const baseState = classifyHumaniseFileBytes(appliedContents, file, baseOptions);
  return baseState === "applied" || baseState === "pending" || baseState === "superseded";
}

export function classifyHumaniseFileBytes(contents, file = {}, options = {}) {
  const hash = sha256Utf8(contents);
  if (hex64(file.afterSha256) && hash === file.afterSha256) return "applied";
  if (hex64(file.beforeSha256) && hash === file.beforeSha256) return "pending";
  const repairs = resolveContentRepairPages(options);
  if (isHumaniseFileSupersededByContentRepair(hash, file, repairs)) return "superseded";
  if (isHumaniseFileLinkOnlySuccessor(contents, file, options)) return "link-only";
  if (hex64(file.afterSha256) || hex64(file.beforeSha256)) return "drift";
  return "unknown";
}

function wordCount(line) {
  return String(line).trim().split(/\s+/).filter(Boolean).length;
}

export function decodeHtmlEntities(text) {
  return String(text).replace(/&(#(?:x[0-9a-f]+|[0-9]+)|[a-z][a-z0-9]+);?/gi, (all, body) => {
    if (body[0] === "#") {
      const hex = /^#x/i.test(body);
      const code = hex ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!Number.isFinite(code)) return all;
      try {
        return String.fromCodePoint(code);
      } catch {
        return all;
      }
    }
    const named = NAMED_HTML_ENTITIES[body.toLowerCase()];
    return named == null ? all : named;
  });
}

export function stripHtmlComments(text) {
  return String(text).replace(/<!--[\s\S]*?-->/g, "");
}

export function normalizeScanText(line) {
  let text = String(line);
  for (let pass = 0; pass < 3; pass += 1) {
    text = stripHtmlComments(decodeHtmlEntities(text));
  }
  return text.normalize("NFKC").replace(/\p{Cf}/gu, "").toLowerCase();
}

export function claimScanText(line) {
  return normalizeScanText(line);
}

export function scanWords(line) {
  const text = normalizeScanText(line).replace(/['’]/g, "").replace(/-/g, " ");
  return text.match(/[a-z0-9]+/g) || [];
}

export function unexpectedToWords(from, to) {
  const remaining = [...scanWords(from)];
  const extra = [];
  for (const word of scanWords(to)) {
    if (HUMANISE_ALLOWED_WORD_SET.has(word)) continue;
    const index = remaining.indexOf(word);
    if (index === -1) extra.push(word);
    else remaining.splice(index, 1);
  }
  return extra;
}

export function negationBindings(line) {
  const words = scanWords(line);
  const bindings = [];
  for (let index = 0; index < words.length; index += 1) {
    if (!NEGATION_MARKERS.has(words[index])) continue;
    bindings.push(`${words[index]}:${words[index + 1] ?? ""}`);
  }
  return bindings;
}

export function whitespaceTokens(line) {
  return String(line).split(/\s+/).filter(Boolean);
}

export function digitFollowerPairs(line) {
  return digitNeighborTriples(line);
}

export function digitNeighborTriples(line) {
  const tokens = whitespaceTokens(line);
  const triples = [];
  for (let index = 0; index < tokens.length; index += 1) {
    if (/\d/.test(tokens[index])) {
      triples.push(`${tokens[index - 1] ?? ""}\n${tokens[index]}\n${tokens[index + 1] ?? ""}`);
    }
  }
  return triples;
}

export function markdownLinkLabels(line) {
  const labels = [];
  const value = String(line);
  let match;
  const collapsedOrRef = /\[([^\]\n]*)\]\[([^\]\n]*)\]/g;
  while ((match = collapsedOrRef.exec(value))) labels.push(match[0]);
  const shortcut = /\[([^\]\n]*)\](?![\(\[])/g;
  while ((match = shortcut.exec(value))) labels.push(match[0]);
  return labels;
}

export function containsForbiddenToMarkup(line) {
  return FORBIDDEN_TO_MARKUP_RE.test(String(line));
}

export function urlTokens(line) {
  const tokens = [];
  const add = (raw) => {
    if (raw == null) return;
    tokens.push(String(raw));
  };
  const value = String(line);
  let match;
  const attr = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
  while ((match = attr.exec(value))) {
    const full = match[1] ?? match[2] ?? match[3] ?? "";
    add(full);
    for (const piece of full.split(/\s+/).filter(Boolean)) add(piece);
  }
  const markdown = /\]\(\s*([^)]+?)\s*\)/g;
  while ((match = markdown.exec(value))) add(match[1]);
  const auto = /<(https?:\/\/[^>\s]+)>/gi;
  while ((match = auto.exec(value))) add(match[1]);
  const bare = /https?:\/\/[^\s<>"'`)]+/gi;
  while ((match = bare.exec(value))) add(match[0]);
  const protoRel = /(?:^|[\s("'=])(\/\/[^\s<>"'`)]+)/g;
  while ((match = protoRel.exec(value))) add(match[1]);
  const www = /(?:^|[\s("'=])((?:www\.)[^\s<>"'`)]+)/gi;
  while ((match = www.exec(value))) add(match[1]);
  const refUse = /\[([^\]]+)\]\[([^\]]+)\]/g;
  while ((match = refUse.exec(value))) {
    add(match[0]);
    add(match[2]);
  }
  const definition = value.match(/^\s*\[([^\]]+)\]:\s*(\S+)/);
  if (definition) {
    add(definition[1]);
    add(definition[2]);
  }
  for (const token of value.split(/\s+/)) {
    const cleaned = token.replace(/^[('"<\[]+/, "").replace(/[.,;:!?)">\]]+$/g, "");
    if (!cleaned) continue;
    if (cleaned.includes("/") || /(?:www\.|\/\/)/i.test(cleaned) || /\.[a-z0-9]{1,10}$/i.test(cleaned)) {
      add(cleaned);
    }
  }
  return tokens;
}

export function numericTokens(line) {
  return String(line).match(/\$?\d[\d,]*(?:\.\d+)?(?:%|x|\+)?/g) || [];
}

export function dollarSigns(line) {
  return String(line).match(/[\$＄]/g) || [];
}

export function nonAsciiDigits(line) {
  return [...String(line).matchAll(/\p{Nd}/gu)].map((match) => match[0]).filter((digit) => digit < "0" || digit > "9");
}

export function extraNonAsciiChars(from, to) {
  const allowed = new Set([...String(from)].filter((ch) => ch.charCodeAt(0) > 127));
  return [...new Set([...String(to)].filter((ch) => ch.charCodeAt(0) > 127 && !allowed.has(ch)))];
}

function sortedCopy(values) {
  return [...values].sort();
}

function sameMultiset(left, right) {
  const a = sortedCopy(left);
  const b = sortedCopy(right);
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export function lineStructurePrefix(line) {
  const value = String(line);
  const heading = value.match(/^(#{1,6})(?=\s|$)/);
  const ordered = value.match(/^(\s*)(\d+)\.\s/);
  const unordered = value.match(/^(\s*)([-*+])\s/);
  const quote = value.match(/^(\s*(?:>\s*)+)/);
  return {
    headingLevel: heading ? heading[1].length : 0,
    orderedNumber: ordered ? ordered[2] : "",
    unorderedMarker: unordered ? unordered[2] : "",
    blockquotePrefix: quote ? quote[1].replace(/\s+/g, "") : "",
    pipeCount: (value.match(/\|/g) || []).length,
  };
}

function sameLineStructure(from, to) {
  const left = lineStructurePrefix(from);
  const right = lineStructurePrefix(to);
  return left.headingLevel === right.headingLevel
    && left.orderedNumber === right.orderedNumber
    && left.unorderedMarker === right.unorderedMarker
    && left.blockquotePrefix === right.blockquotePrefix
    && left.pipeCount === right.pipeCount;
}

function quote(value) {
  const text = String(value);
  return text.length > 120 ? `${text.slice(0, 117)}...` : text;
}

function validatePairInvariants(from, to, index) {
  const errors = [];
  const prefix = `lines[${index}]`;
  const fromScan = claimScanText(from);
  const toScan = claimScanText(to);
  if (containsEmDashEncoding(to)) {
    errors.push(`${prefix} to contains an em dash (U+2014/U+2015) or em-dash encoding`);
  }
  if (containsForbiddenToMarkup(to)) {
    errors.push(`${prefix} to contains a raw HTML comment or zero-width entity`);
  }
  const extraChars = extraNonAsciiChars(from, to);
  if (extraChars.length) {
    errors.push(`${prefix} introduces non-ASCII characters not present in from`);
  }
  if (!sameMultiset(urlTokens(from), urlTokens(to))) {
    errors.push(`${prefix} edited pair must keep the same URL tokens`);
  }
  if (!sameMultiset(markdownLinkLabels(from), markdownLinkLabels(to))) {
    errors.push(`${prefix} edited pair must keep the same markdown link labels`);
  }
  if (!sameMultiset(numericTokens(from), numericTokens(to)) || !sameMultiset(numericTokens(fromScan), numericTokens(toScan))) {
    errors.push(`${prefix} edited pair must keep the same numeric tokens`);
  }
  if (!sameMultiset(digitNeighborTriples(from), digitNeighborTriples(to))) {
    errors.push(`${prefix} edited pair must keep the same digit tokens and the surrounding tokens`);
  }
  if (!sameMultiset(dollarSigns(from), dollarSigns(to))) {
    errors.push(`${prefix} edited pair must not add or remove $ or ＄`);
  }
  if (!sameMultiset(nonAsciiDigits(from), nonAsciiDigits(to))) {
    errors.push(`${prefix} edited pair must not introduce non-ASCII digits`);
  }
  if (!sameMultiset(negationBindings(from), negationBindings(to))) {
    errors.push(`${prefix} edited pair must keep the same negation bindings`);
  }
  const extraWords = unexpectedToWords(from, to);
  if (extraWords.length) {
    errors.push(`${prefix} word not allowed: ${[...new Set(extraWords)].join(", ")}`);
  }
  if (!sameLineStructure(from, to)) {
    errors.push(`${prefix} edited pair must keep heading level, list marker, ordered-list number, blockquote prefix and table pipe count`);
  }
  const fromWords = wordCount(from);
  const toWords = wordCount(to);
  if (fromWords === 0 || toWords < fromWords * 0.5 || toWords > fromWords * 1.5) {
    errors.push(`${prefix} word count of to must be within 0.5–1.5× from`);
  }
  return errors;
}

export function validateHumaniseRemediation(data, options = {}) {
  const errors = [];
  const readFile = options.readFile;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["humanise remediation must be an object"];
  }
  if (data.schemaVersion !== HUMANISE_SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${HUMANISE_SCHEMA_VERSION}`);
  }
  if (data.packageId !== HUMANISE_PACKAGE_ID) {
    errors.push(`packageId must be ${HUMANISE_PACKAGE_ID}`);
  }
  if (typeof data.batchId !== "string" || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(data.batchId)) {
    errors.push("batchId must be a lowercase slug");
  }
  if (!hex40(data.baseSha)) {
    errors.push("baseSha must be a 40-character git SHA");
  }
  if (!Array.isArray(data.files) || data.files.length === 0) {
    errors.push("files must be a non-empty array");
  }
  if (!Array.isArray(data.lines)) {
    errors.push("lines must be an array");
    return errors;
  }

  const sourcePaths = new Set();
  const filesByPath = new Map();
  for (const [index, file] of (Array.isArray(data.files) ? data.files : []).entries()) {
    const prefix = `files[${index}]`;
    if (!file || typeof file !== "object" || Array.isArray(file)) {
      errors.push(`${prefix} must be an object`);
      continue;
    }
    const sourcePath = normalizeRepoPath(file.sourcePath);
    if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) {
      errors.push(`${prefix} sourcePath must be a src/content markdown file`);
    } else if (sourcePaths.has(sourcePath)) {
      errors.push(`${prefix} duplicate sourcePath ${sourcePath}`);
    } else {
      sourcePaths.add(sourcePath);
      filesByPath.set(sourcePath, file);
    }
    for (const key of ["beforeSha256", "afterSha256"]) {
      if (file[key] == null || file[key] === "") continue;
      if (!hex64(file[key])) errors.push(`${prefix} ${key} must be 64-character lowercase hex when set`);
    }
    if (file.successorSha256 != null && file.successorSha256 !== "") {
      const raw = file.successorSha256;
      const values = Array.isArray(raw) ? raw : [raw];
      if (values.some((value) => !hex64(value))) {
        errors.push(`${prefix} successorSha256 must be 64-character lowercase hex or an array of those hashes`);
      } else if (new Set(values).size !== values.length) {
        errors.push(`${prefix} successorSha256 has a duplicate hash`);
      } else if (values.some((value) => value === file.beforeSha256 || value === file.afterSha256)) {
        errors.push(`${prefix} successorSha256 must differ from beforeSha256 and afterSha256`);
      }
    }
  }

  const fromTo = new Map();
  const pairPaths = [];
  for (const [index, line] of data.lines.entries()) {
    const prefix = `lines[${index}]`;
    if (!line || typeof line !== "object" || Array.isArray(line)) {
      errors.push(`${prefix} must be an object`);
      continue;
    }
    if (line.kind !== "bold-lead-colon" && line.kind !== "edited") {
      errors.push(`${prefix} kind must be bold-lead-colon or edited`);
    }
    if (typeof line.from !== "string" || line.from.length === 0 || line.from.includes("\n")) {
      errors.push(`${prefix} from must be a non-empty single line`);
      continue;
    }
    if (typeof line.to !== "string" || line.to.length === 0 || line.to.includes("\n")) {
      errors.push(`${prefix} to must be a non-empty single line`);
      continue;
    }
    if (!Array.isArray(line.sourcePaths) || line.sourcePaths.length === 0) {
      errors.push(`${prefix} must declare sourcePaths`);
    }
    const declaredPaths = lineSourcePaths(line);
    for (const sourcePath of declaredPaths) {
      if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) {
        errors.push(`${prefix} sourcePath must be a src/content markdown file: ${sourcePath}`);
      } else if (!sourcePaths.has(sourcePath)) {
        errors.push(`${prefix} sourcePath is out of scope of this batch: ${sourcePath}`);
      }
    }
    if (line.from === line.to) {
      errors.push(`${prefix} from and to must differ`);
    }
    if (containsEmDashEncoding(line.to)) {
      errors.push(`${prefix} to contains an em dash (U+2014/U+2015) or em-dash encoding`);
    }
    if (!isHumaniseTriggerLine(line.from)) {
      errors.push(`${prefix} from must contain an em dash, listed AI tell, spaced en dash, or generic H2`);
    }
    if (fromTo.has(line.from) && fromTo.get(line.from) !== line.to) {
      errors.push(`${prefix} duplicate from with a different to: ${quote(line.from)}`);
    }
    fromTo.set(line.from, line.to);
    pairPaths.push({ index, from: line.from, to: line.to, sourcePaths: declaredPaths });
    if (line.kind === "bold-lead-colon" && line.to !== boldLeadColon(line.from)) {
      errors.push(`${prefix} to must equal boldLeadColon(from)`);
    }
    errors.push(...validatePairInvariants(line.from, line.to, index));
  }

  for (const [from, to] of fromTo) {
    if (fromTo.has(to)) {
      errors.push(`to collides with another pair's from: ${quote(to)}`);
    }
  }

  const knownFrom = options.knownFrom;
  if (knownFrom instanceof Map) {
    for (const [from, to] of fromTo) {
      if (knownFrom.has(from) && knownFrom.get(from) !== to) {
        errors.push(`from collides with another data file using a different to: ${quote(from)}`);
      }
    }
  }

  if (typeof readFile === "function") {
    const fileContents = new Map();
    const fileStates = new Map();
    const contentRepairs = resolveContentRepairPages(options);
    const classifyOptions = { contentRepairs };
    for (const sourcePath of sourcePaths) {
      try {
        const contents = readFile(sourcePath);
        fileContents.set(sourcePath, contents);
        let appliedContents;
        try {
          appliedContents = typeof options.readAppliedFile === "function"
            ? options.readAppliedFile(sourcePath)
            : undefined;
        } catch {
          appliedContents = undefined;
        }
        const state = classifyHumaniseFileBytes(contents, filesByPath.get(sourcePath), {
          ...classifyOptions,
          appliedContents,
        });
        fileStates.set(sourcePath, state);
        if (state === "drift") {
          errors.push(`${sourcePath}: bytes drifted from beforeSha256 and afterSha256`);
        }
      } catch (error) {
        errors.push(`cannot read listed file ${sourcePath}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    for (const pair of pairPaths) {
      for (const sourcePath of pair.sourcePaths) {
        const contents = fileContents.get(sourcePath);
        if (contents == null) continue;
        const { frontmatter } = splitMarkdownFrontmatter(contents);
        if (frontmatter.split("\n").includes(pair.from)) {
          errors.push(`from occurs in frontmatter of ${sourcePath}: ${quote(pair.from)}`);
        }
        const state = fileStates.get(sourcePath);
        const requireFromPresent = options.requireFromPresent !== false
          && state !== "applied"
          && state !== "drift"
          && state !== "superseded"
          && state !== "link-only";
        if (requireFromPresent) {
          const unprotected = findUnprotectedFromLines(contents, [pair.from]);
          if (!unprotected.length) {
            errors.push(`from does not occur as an unprotected body line in ${sourcePath}: ${quote(pair.from)}`);
          }
        }
      }
    }
  }

  return [...new Set(errors)];
}

function readListedFile(repo, relativePath) {
  const sourcePath = normalizeRepoPath(relativePath);
  if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) {
    throw new Error(`invalid listed path ${sourcePath}`);
  }
  return fs.readFileSync(path.join(repo, sourcePath), "utf8");
}

export function loadHumaniseRemediations(directory = HUMANISE_DATA_DIR, options = {}) {
  const repo = options.repoRoot || repoRoot;
  const byPath = new Map();
  const listedPaths = new Set();
  if (!fs.existsSync(directory)) return { byPath, listedPaths };
  const names = fs.readdirSync(directory).filter((name) => HUMANISE_FILENAME_RE.test(name)).sort();
  const readFile = options.readFile || ((relativePath) => readListedFile(repo, relativePath));
  const knownFrom = new Map();
  for (const name of names) {
    const fullPath = path.join(directory, name);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch {
      continue;
    }
    const errors = validateHumaniseRemediation(parsed, {
      ...options,
      readFile,
      knownFrom,
      requireFromPresent: false,
    });
    if (errors.length) continue;
    const next = pairsByPathFromHumaniseData(parsed);
    for (const [sourcePath, pairs] of next) {
      listedPaths.add(sourcePath);
      if (!byPath.has(sourcePath)) byPath.set(sourcePath, new Map());
      const target = byPath.get(sourcePath);
      for (const [from, to] of pairs) {
        knownFrom.set(from, to);
        target.set(from, to);
      }
    }
  }
  return { byPath, listedPaths };
}

export function loadHumaniseLinePairs(directory = HUMANISE_DATA_DIR, options = {}) {
  const { byPath } = loadHumaniseRemediations(directory, options);
  const pairs = new Map();
  for (const pathPairs of byPath.values()) {
    for (const [from, to] of pathPairs) pairs.set(from, to);
  }
  return pairs;
}

export function listHumaniseDataFiles(directory = HUMANISE_DATA_DIR) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory).filter((name) => HUMANISE_FILENAME_RE.test(name)).sort()
    .map((name) => path.join(directory, name));
}

export function collectHumaniseCandidates(source) {
  const { frontmatter, body } = splitMarkdownFrontmatter(source);
  const bodyOffset = frontmatter
    ? (frontmatter.endsWith("\n") ? frontmatter.split("\n").length - 1 : frontmatter.split("\n").length)
    : 0;
  const boldLeadColonPairs = [];
  const todos = [];
  const state = { inFence: false, inScript: false };
  body.split("\n").forEach((line, index) => {
    const protectedRegion = isProtectedLine(line, state);
    if (protectedRegion || !line) return;
    const lineNumber = bodyOffset + index + 1;
    const converted = boldLeadColon(line);
    if (converted !== line) {
      boldLeadColonPairs.push({ kind: "bold-lead-colon", from: line, to: converted, lineNumber });
      return;
    }
    if (isHumaniseTriggerLine(line)) todos.push({ line, lineNumber });
  });
  return { boldLeadColonPairs, todos };
}

export function findUnprotectedFromLines(source, fromValues) {
  const found = [];
  const lookup = fromValues instanceof Set ? fromValues : new Set(fromValues);
  mapRemediatableBodyLines(source, (line, { protectedRegion }) => {
    if (!protectedRegion && lookup.has(line)) found.push(line);
    return line;
  });
  return found;
}

export function resolveHumanisePairs(options = {}, loaded = { byPath: new Map() }) {
  if (options.pairs instanceof Map) return options.pairs;
  const byPath = options.pairsByPath instanceof Map ? options.pairsByPath : loaded.byPath;
  const sourcePath = normalizeRepoPath(options.sourcePath || "");
  if (!sourcePath) return new Map();
  return byPath.get(sourcePath) || new Map();
}

export { repoRoot as humaniseRepoRoot };
