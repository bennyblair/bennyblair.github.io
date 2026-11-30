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
export const SPACED_EN_DASH_RE = / \u2013 /;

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

const INTRODUCED_TERM_CHECKS = [
  { label: "guarantee*", present: (text) => /\bguarantee/i.test(text) },
  { label: "licen[cs]e*", present: (text) => /\blicen[cs]e/i.test(text) },
  { label: "years' experience", present: (text) => /years['’]\s*experience/i.test(text) },
  { label: "years of experience", present: (text) => /years of experience/i.test(text) },
  { label: "client", present: (text) => /\bclient\b/i.test(text) },
  { label: "clients", present: (text) => /\bclients\b/i.test(text) },
  { label: "testimonial", present: (text) => /\btestimonial/i.test(text) },
  { label: "success rate", present: (text) => /success rate/i.test(text) },
  { label: "we funded|we lent|we settled|we approved|our lenders", present: (text) => /\bwe funded\b|\bwe lent\b|\bwe settled\b|\bwe approved\b|\bour lenders\b/i.test(text) },
  { label: "I", present: (text) => /(^|[^\w'])I(?=['’]|(?:\b))/m.test(text) },
  { label: "my", present: (text) => /\bmy\b/i.test(text) },
  { label: "caveat loan", present: (text) => /\bcaveat loans?\b/i.test(text) },
  { label: "Emet ... lend", present: (text) => /\bEmet\b[\s\S]{0,120}?\blend/i.test(text) },
];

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

function isFenceLine(line) {
  return /^\s*(```|~~~)/.test(line);
}

function isScriptOpenLine(line) {
  return /<script\b/i.test(line);
}

function isScriptCloseLine(line) {
  return /<\/script>/i.test(line);
}

export function mapRemediatableBodyLines(source, mapLine) {
  const { frontmatter, body } = splitMarkdownFrontmatter(source);
  const lines = body.split("\n");
  let inFence = false;
  let inScript = false;
  const next = lines.map((line) => {
    if (inFence) {
      if (isFenceLine(line)) inFence = false;
      return mapLine(line, { protectedRegion: true });
    }
    if (inScript) {
      if (isScriptCloseLine(line)) inScript = false;
      return mapLine(line, { protectedRegion: true });
    }
    if (isFenceLine(line)) {
      inFence = true;
      return mapLine(line, { protectedRegion: true });
    }
    if (isScriptOpenLine(line)) {
      if (!isScriptCloseLine(line)) inScript = true;
      return mapLine(line, { protectedRegion: true });
    }
    return mapLine(line, { protectedRegion: false });
  });
  return frontmatter + next.join("\n");
}

export function applyHumaniseWholeLineReplacements(source, pairs) {
  if (!pairs || pairs.size === 0) return source;
  return mapRemediatableBodyLines(source, (line, { protectedRegion }) => {
    if (protectedRegion) return line;
    return pairs.has(line) ? pairs.get(line) : line;
  });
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

function markdownLinkTargets(line) {
  const targets = [];
  const markdown = /\]\(([^)]+)\)/g;
  const href = /href="([^"]+)"/g;
  let match;
  while ((match = markdown.exec(line))) targets.push(match[1]);
  while ((match = href.exec(line))) targets.push(`href:${match[1]}`);
  return targets;
}

function numericTokens(line) {
  return String(line).match(/\$?\d[\d,]*(?:\.\d+)?%?x?/g) || [];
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

function validateEditedPair(from, to, index) {
  const errors = [];
  const prefix = `lines[${index}]`;
  if (to.includes(EM_DASH)) errors.push(`${prefix} to contains an em dash (U+2014)`);
  if (!sameMultiset(markdownLinkTargets(from), markdownLinkTargets(to))) {
    errors.push(`${prefix} edited pair must keep the same markdown link targets and href values`);
  }
  if (!sameMultiset(numericTokens(from), numericTokens(to))) {
    errors.push(`${prefix} edited pair must keep the same numeric tokens`);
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
    if (check.present(to) && !check.present(from)) {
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
    if (line.from === line.to) {
      errors.push(`${prefix} from and to must differ`);
    }
    if (line.to.includes(EM_DASH)) {
      errors.push(`${prefix} to contains an em dash (U+2014)`);
    }
    if (!isHumaniseTriggerLine(line.from)) {
      errors.push(`${prefix} from must contain an em dash, listed AI tell, spaced en dash, or generic H2`);
    }
    if (fromTo.has(line.from) && fromTo.get(line.from) !== line.to) {
      errors.push(`${prefix} duplicate from with a different to: ${quote(line.from)}`);
    }
    fromTo.set(line.from, line.to);
    if (line.kind === "bold-lead-colon" && line.to !== boldLeadColon(line.from)) {
      errors.push(`${prefix} to must equal boldLeadColon(from)`);
    }
    if (line.kind === "edited") errors.push(...validateEditedPair(line.from, line.to, index));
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
    for (const sourcePath of sourcePaths) {
      let contents;
      try {
        contents = readFile(sourcePath);
      } catch (error) {
        errors.push(`cannot read listed file ${sourcePath}: ${error instanceof Error ? error.message : String(error)}`);
        continue;
      }
      const { frontmatter } = splitMarkdownFrontmatter(contents);
      const frontLines = new Set(frontmatter.split("\n"));
      for (const from of fromTo.keys()) {
        if (frontLines.has(from)) {
          errors.push(`from occurs in frontmatter of ${sourcePath}: ${quote(from)}`);
        }
      }
    }
  }

  return errors;
}

function readListedFile(repo, relativePath) {
  const sourcePath = normalizeRepoPath(relativePath);
  if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) {
    throw new Error(`invalid listed path ${sourcePath}`);
  }
  return fs.readFileSync(path.join(repo, sourcePath), "utf8");
}

export function loadHumaniseLinePairs(directory = HUMANISE_DATA_DIR, options = {}) {
  const repo = options.repoRoot || repoRoot;
  const pairs = new Map();
  if (!fs.existsSync(directory)) return pairs;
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
    const errors = validateHumaniseRemediation(parsed, { readFile, knownFrom });
    if (errors.length) continue;
    const next = pairsFromHumaniseData(parsed);
    for (const [from, to] of next) {
      knownFrom.set(from, to);
      pairs.set(from, to);
    }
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
  let inFence = false;
  let inScript = false;
  body.split("\n").forEach((line, index) => {
    let protectedRegion = false;
    if (inFence) {
      protectedRegion = true;
      if (isFenceLine(line)) inFence = false;
    } else if (inScript) {
      protectedRegion = true;
      if (isScriptCloseLine(line)) inScript = false;
    } else if (isFenceLine(line)) {
      protectedRegion = true;
      inFence = true;
    } else if (isScriptOpenLine(line)) {
      protectedRegion = true;
      if (!isScriptCloseLine(line)) inScript = true;
    }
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

export { repoRoot as humaniseRepoRoot };
