import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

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

const CLAIM_TOKEN_RE = /\b(?:approves?|approved|approving|approvals?|lends?|lent|lending|lenders?|funders?|assured|guarantee\w*|licen[cs]e\w*|acl|membership)\b/gi;
const CLAIM_PHRASE_CHECKS = [
  { label: "consumer loan", re: /\bconsumer[- ]?loans?\b/gi },
  { label: "business hours", re: /\bbusiness hours\b/gi },
  { label: "funding is assured", re: /\bfunding is assured\b/gi },
  { label: "we lend", re: /\bwe lend\b/gi },
  { label: "years' experience", re: /years['’]\s*experience/gi },
  { label: "years of experience", re: /years of experience/gi },
  { label: "years experience claim", re: /\b\d+\+?\s*years['’]?(?:\s+\w+){0,4}\s+experience\b/gi },
  { label: "spelled-out years", re: /\b(?:fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\s+years\b/gi },
  { label: "success rate", re: /success rate/gi },
  { label: "we funded|we lent|we settled|we approved|our lenders", re: /\bwe funded\b|\bwe lent\b|\bwe settled\b|\bwe approved\b|\bour lenders\b/gi },
  { label: "caveat loan", re: /\bcaveat[- ]?loans?\b/gi },
  { label: "client", re: /\bclients?\b/gi },
  { label: "testimonial", re: /\btestimonial/gi },
];
const INTRODUCED_TERM_CHECKS = [
  { label: "I", present: (text) => /(^|[^\w'])I(?=['’]|(?:\b))/m.test(text) },
  { label: "my", present: (text) => /\bmy\b/i.test(text) },
];
const NEGATION_TOKEN_RE = /\b(?:not|never|no|without|cannot|can['’]?t|won['’]?t|isn['’]?t|aren['’]?t|wasn['’]?t|weren['’]?t|doesn['’]?t|didn['’]?t|wouldn['’]?t|couldn['’]?t|shouldn['’]?t|haven['’]?t|hasn['’]?t|hadn['’]?t|mustn['’]?t)\b/gi;
const NUMBER_WORD_RE = /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|dozen|dollars?)\b/gi;
const CURRENCY_CODE_RE = /\b(?:AUD|USD|NZD)\b/gi;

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

function hex40(value) {
  return typeof value === "string" && /^[a-fA-F0-9]{40}$/.test(value);
}

function wordCount(line) {
  return String(line).trim().split(/\s+/).filter(Boolean).length;
}

export function claimScanText(line) {
  return String(line).normalize("NFKC").replace(/\p{Cf}/gu, "");
}

function collectMatches(text, pattern) {
  const tokens = [];
  const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  let match;
  while ((match = re.exec(text))) tokens.push(match[0]);
  return tokens;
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

export function numberWords(line) {
  return collectMatches(line, NUMBER_WORD_RE).map((word) => word.toLowerCase());
}

export function currencyCodes(line) {
  return collectMatches(line, CURRENCY_CODE_RE).map((word) => word.toUpperCase());
}

export function negationTokens(line) {
  return collectMatches(line, NEGATION_TOKEN_RE).map((word) => word.toLowerCase().replace(/['’]/g, ""));
}

export function claimTokens(line) {
  return collectMatches(line, CLAIM_TOKEN_RE).map((word) => word.toLowerCase());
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

function addedTokens(fromValues, toValues) {
  const remaining = [...fromValues];
  const extra = [];
  for (const value of toValues) {
    const index = remaining.indexOf(value);
    if (index === -1) extra.push(value);
    else remaining.splice(index, 1);
  }
  return extra;
}

function validatePairInvariants(from, to, index) {
  const errors = [];
  const prefix = `lines[${index}]`;
  const fromScan = claimScanText(from);
  const toScan = claimScanText(to);
  if (containsEmDashEncoding(to)) {
    errors.push(`${prefix} to contains an em dash (U+2014/U+2015) or em-dash encoding`);
  }
  const extraChars = extraNonAsciiChars(from, to);
  if (extraChars.length) {
    errors.push(`${prefix} introduces non-ASCII characters not present in from`);
  }
  if (!sameMultiset(urlTokens(from), urlTokens(to))) {
    errors.push(`${prefix} edited pair must keep the same URL tokens`);
  }
  if (!sameMultiset(numericTokens(from), numericTokens(to)) || !sameMultiset(numericTokens(fromScan), numericTokens(toScan))) {
    errors.push(`${prefix} edited pair must keep the same numeric tokens`);
  }
  if (!sameMultiset(dollarSigns(from), dollarSigns(to))) {
    errors.push(`${prefix} edited pair must not add or remove $ or ＄`);
  }
  if (!sameMultiset(nonAsciiDigits(from), nonAsciiDigits(to))) {
    errors.push(`${prefix} edited pair must not introduce non-ASCII digits`);
  }
  const extraNumberWords = addedTokens(numberWords(fromScan), numberWords(toScan));
  if (extraNumberWords.length) {
    errors.push(`${prefix} edited pair must not add number words (${extraNumberWords.join(", ")})`);
  }
  const extraCodes = addedTokens(currencyCodes(fromScan), currencyCodes(toScan));
  if (extraCodes.length) {
    errors.push(`${prefix} edited pair must not add currency codes (${extraCodes.join(", ")})`);
  }
  if (!sameMultiset(negationTokens(fromScan), negationTokens(toScan))) {
    errors.push(`${prefix} edited pair must keep the same negation set`);
  }
  const extraClaims = addedTokens(claimTokens(fromScan), claimTokens(toScan));
  if (extraClaims.length) {
    errors.push(`${prefix} introduces ${extraClaims.join(", ")}`);
  }
  for (const check of CLAIM_PHRASE_CHECKS) {
    const previous = collectMatches(fromScan, check.re);
    const next = collectMatches(toScan, check.re);
    if (addedTokens(previous.map((item) => item.toLowerCase()), next.map((item) => item.toLowerCase())).length) {
      errors.push(`${prefix} introduces ${check.label}`);
    }
  }
  if (!sameLineStructure(from, to)) {
    errors.push(`${prefix} edited pair must keep heading level, list marker, ordered-list number, blockquote prefix and table pipe count`);
  }
  const fromWords = wordCount(from);
  const toWords = wordCount(to);
  if (fromWords === 0 || toWords < fromWords * 0.5 || toWords > fromWords * 1.5) {
    errors.push(`${prefix} word count of to must be within 0.5–1.5× from`);
  }
  for (const check of INTRODUCED_TERM_CHECKS) {
    if (check.present(toScan) && !check.present(fromScan)) {
      errors.push(`${prefix} introduces ${check.label}`);
    }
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
    }
    for (const key of ["beforeSha256", "afterSha256"]) {
      if (file[key] == null || file[key] === "") continue;
      if (!hex64(file[key])) errors.push(`${prefix} ${key} must be 64-character lowercase hex when set`);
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
    for (const sourcePath of sourcePaths) {
      try {
        fileContents.set(sourcePath, readFile(sourcePath));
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
        if (options.requireFromPresent !== false) {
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
    const errors = validateHumaniseRemediation(parsed, { readFile, knownFrom, requireFromPresent: false });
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
