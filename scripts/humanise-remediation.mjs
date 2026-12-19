import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  HUMANISE_PACKAGE_ID,
  HUMANISE_SCHEMA_VERSION,
  HUMANISE_SOURCE_PATH_RE,
  classifyHumaniseFileBytes,
  collectHumaniseCandidates,
  findUnprotectedFromLines,
  humaniseRepoRoot,
  lineSourcePaths,
  loadHumaniseRemediations,
  normalizeRepoPath,
  pairsByPathFromHumaniseData,
  pairsFromHumaniseData,
  resolveContentRepairPages,
  sha256Utf8,
  validateHumaniseRemediation,
} from "./lib/humanise-line-remediation.mjs";
import {
  isExactPublicEditorialRemediation,
  remediatePublicEditorialLanguage,
} from "./lib/public-editorial-remediation.mjs";

const repoRoot = humaniseRepoRoot;
const safeRepoRoot = repoRoot.replaceAll("\\", "/");

function git(args, options = {}) {
  return execFileSync("git", ["-c", `safe.directory=${safeRepoRoot}`, ...args], {
    cwd: repoRoot,
    encoding: "utf8",
    ...options,
  });
}

function usage(exitCode = 1) {
  console.error(`Usage:
  node scripts/humanise-remediation.mjs generate --files <list> --batch <id> --out <json>
  node scripts/humanise-remediation.mjs apply <json>
  node scripts/humanise-remediation.mjs check [json]`);
  process.exit(exitCode);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = { files: [] };
  const positional = [];
  for (let index = 0; index < rest.length; index += 1) {
    const arg = rest[index];
    if (arg === "--files" || arg === "--batch" || arg === "--out") {
      const value = rest[index + 1];
      if (value == null || value.startsWith("--")) throw new Error(`${arg} requires a value`);
      index += 1;
      if (arg === "--files") {
        flags.files.push(...value.split(",").map((item) => item.trim()).filter(Boolean));
      } else if (arg === "--batch") {
        flags.batch = value;
      } else {
        flags.out = value;
      }
    } else if (arg === "--help" || arg === "-h") {
      flags.help = true;
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown flag ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  return { command, flags, positional };
}

function comparisonBase() {
  return process.env.CONTENT_QA_BASE || "origin/main";
}

function currentMainSha() {
  try {
    return git(["rev-parse", comparisonBase()]).trim();
  } catch {
    return git(["rev-parse", "HEAD"]).trim();
  }
}

function readJson(jsonPath) {
  const absolute = path.resolve(repoRoot, jsonPath);
  return {
    absolute,
    relative: path.relative(repoRoot, absolute).replaceAll("\\", "/"),
    data: JSON.parse(fs.readFileSync(absolute, "utf8")),
  };
}

function writeJson(absolute, data) {
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, `${JSON.stringify(data, null, 2)}\n`);
}

function readContent(sourcePath) {
  const relative = normalizeRepoPath(sourcePath);
  if (!HUMANISE_SOURCE_PATH_RE.test(relative)) {
    throw new Error(`not a listed content path: ${relative}`);
  }
  return { relative, contents: fs.readFileSync(path.join(repoRoot, relative), "utf8") };
}

function diskRead(sourcePath) {
  return fs.readFileSync(path.join(repoRoot, sourcePath), "utf8");
}

function gitShow(base, sourcePath) {
  return git(["show", `${base}:${sourcePath}`], { stdio: ["ignore", "pipe", "ignore"] });
}

function validateOrThrow(data, label, readFile, requireFromPresent = true) {
  const errors = validateHumaniseRemediation(data, { readFile, requireFromPresent });
  if (errors.length) {
    console.error(`${label} failed validation:`);
    for (const error of errors) console.error(`  ${error}`);
    process.exit(1);
  }
}

function pairsByPathFor(data) {
  const loaded = loadHumaniseRemediations();
  const byPath = new Map(loaded.byPath);
  for (const [sourcePath, pairs] of pairsByPathFromHumaniseData(data)) {
    if (!byPath.has(sourcePath)) byPath.set(sourcePath, new Map());
    const target = byPath.get(sourcePath);
    for (const [from, to] of pairs) target.set(from, to);
  }
  return byPath;
}

function allContentMarkdown() {
  const root = path.join(repoRoot, "src", "content");
  const files = [];
  for (const directory of ["guides", "case-studies", "insights"]) {
    const full = path.join(root, directory);
    if (!fs.existsSync(full)) continue;
    for (const name of fs.readdirSync(full).filter((file) => file.endsWith(".md")).sort()) {
      files.push(path.join("src", "content", directory, name).replaceAll("\\", "/"));
    }
  }
  return files;
}

function addPair(lines, seenFrom, pair, sourcePath) {
  const existing = seenFrom.get(pair.from);
  if (existing) {
    if (existing.to !== pair.to) {
      throw new Error(`conflicting to for the same from line in ${sourcePath}`);
    }
    if (!existing.sourcePaths.includes(sourcePath)) existing.sourcePaths.push(sourcePath);
    return;
  }
  const entry = { kind: pair.kind, from: pair.from, to: pair.to, sourcePaths: [sourcePath] };
  seenFrom.set(pair.from, entry);
  lines.push(entry);
}

function generate({ files, batch, out }) {
  if (!files.length || !batch || !out) usage();
  const sourcePaths = [...new Set(files.map(normalizeRepoPath))];
  for (const sourcePath of sourcePaths) {
    if (!HUMANISE_SOURCE_PATH_RE.test(sourcePath)) {
      throw new Error(`not a src/content markdown file: ${sourcePath}`);
    }
    if (!fs.existsSync(path.join(repoRoot, sourcePath))) {
      throw new Error(`missing file ${sourcePath}`);
    }
  }

  const lines = [];
  const seenFrom = new Map();
  const todos = [];
  const listedFiles = [];
  for (const sourcePath of sourcePaths) {
    const contents = fs.readFileSync(path.join(repoRoot, sourcePath), "utf8");
    const { boldLeadColonPairs, todos: fileTodos } = collectHumaniseCandidates(contents);
    for (const pair of boldLeadColonPairs) addPair(lines, seenFrom, pair, sourcePath);
    for (const todo of fileTodos) {
      todos.push({ sourcePath, lineNumber: todo.lineNumber, line: todo.line });
    }
    if (boldLeadColonPairs.length || fileTodos.length) {
      listedFiles.push({
        sourcePath,
        beforeSha256: sha256Utf8(contents),
        afterSha256: "",
      });
    }
  }

  const data = {
    schemaVersion: HUMANISE_SCHEMA_VERSION,
    packageId: HUMANISE_PACKAGE_ID,
    batchId: batch,
    baseSha: currentMainSha(),
    files: listedFiles,
    lines,
  };
  writeJson(path.resolve(repoRoot, out), data);

  console.log(`Wrote ${path.relative(repoRoot, path.resolve(repoRoot, out)).replaceAll("\\", "/")} with ${lines.length} bold-lead-colon pair(s) across ${listedFiles.length} file(s).`);
  if (!todos.length) {
    console.log("No remaining candidate lines.");
    return;
  }
  console.log("");
  console.log("TODO: fill kind \"edited\" pairs for these remaining candidate lines (not yet written as pairs):");
  let currentFile = "";
  for (const todo of todos) {
    if (todo.sourcePath !== currentFile) {
      currentFile = todo.sourcePath;
      console.log("");
      console.log(`# ${todo.sourcePath}`);
    }
    console.log(`- L${todo.lineNumber}: ${todo.line}`);
  }
}

function apply(jsonPath) {
  const { absolute, relative, data } = readJson(jsonPath);
  validateOrThrow(data, relative, diskRead, true);
  const byPath = pairsByPathFor(data);
  const nextFiles = [];
  for (const file of data.files) {
    const { relative: sourcePath, contents } = readContent(file.sourcePath);
    const beforeSha256 = sha256Utf8(contents);
    if (file.beforeSha256 && file.beforeSha256 !== beforeSha256) {
      console.error(`${sourcePath}: on-disk hash ${beforeSha256} differs from beforeSha256 ${file.beforeSha256}`);
      process.exit(1);
    }
    const updated = remediatePublicEditorialLanguage(contents, {
      sourcePath,
      pairsByPath: byPath,
    });
    if (updated === contents) {
      console.error(`${sourcePath}: listed file did not change under remediation`);
      process.exit(1);
    }
    fs.writeFileSync(path.join(repoRoot, sourcePath), updated);
    nextFiles.push({
      sourcePath,
      beforeSha256,
      afterSha256: sha256Utf8(updated),
    });
    console.log(sourcePath);
  }
  data.files = nextFiles;
  writeJson(absolute, data);
  console.log(`Applied ${relative} to ${nextFiles.length} file(s).`);
}

export function collectHumaniseApplicationCheckFailures(data, options = {}) {
  const readDisk = options.readDisk;
  const readBase = options.readBase;
  const baseLabel = options.baseLabel || "base";
  const byPath = options.pairsByPath instanceof Map ? options.pairsByPath : pairsByPathFromHumaniseData(data);
  const classifyOptions = { contentRepairs: resolveContentRepairPages(options) };
  const listed = new Set((Array.isArray(data?.files) ? data.files : []).map((file) => normalizeRepoPath(file.sourcePath)));
  const filesByPath = new Map();
  for (const file of Array.isArray(data?.files) ? data.files : []) {
    filesByPath.set(normalizeRepoPath(file.sourcePath), file);
  }
  const failures = [];
  const baseStateByPath = new Map();
  const baseContentsByPath = new Map();

  for (const sourcePath of listed) {
    const meta = filesByPath.get(sourcePath);
    const contents = readDisk(sourcePath);

    let previous;
    try {
      previous = readBase(sourcePath);
    } catch {
      failures.push(`${sourcePath}: could not read ${baseLabel}:${sourcePath}`);
      continue;
    }
    baseContentsByPath.set(sourcePath, previous);
    const baseState = classifyHumaniseFileBytes(previous, meta, classifyOptions);
    const diskState = classifyHumaniseFileBytes(contents, meta, {
      ...classifyOptions,
      appliedContents: previous,
    });
    baseStateByPath.set(sourcePath, baseState);
    if (diskState === "drift") {
      failures.push(`${sourcePath}: on-disk bytes drifted from beforeSha256 and afterSha256`);
    }
    if (baseState === "drift") {
      failures.push(`${sourcePath}: ${baseLabel} bytes drifted from beforeSha256 and afterSha256`);
    }
    if (
      baseState === "applied"
      && diskState !== "applied"
      && diskState !== "superseded"
      && diskState !== "link-only"
    ) {
      failures.push(`${sourcePath}: applied file must match afterSha256 exactly`);
    }

    if (diskState === "pending" || diskState === "superseded") continue;

    const pathFroms = new Set((byPath.get(sourcePath) || new Map()).keys());
    const remaining = findUnprotectedFromLines(contents, pathFroms);
    if (remaining.length) {
      failures.push(`${sourcePath}: ${remaining.length} from line(s) still present`);
    }
    if (remediatePublicEditorialLanguage(contents, { sourcePath, pairsByPath: byPath }) !== contents) {
      failures.push(`${sourcePath}: not idempotent under remediatePublicEditorialLanguage`);
    }
    if (baseState !== "applied" && baseState !== "superseded") {
      if (!isExactPublicEditorialRemediation(previous, contents, { sourcePath, pairsByPath: byPath })) {
        failures.push(`${sourcePath}: isExactPublicEditorialRemediation(${baseLabel}, HEAD) is false`);
      }
    }
  }

  for (const [index, line] of (Array.isArray(data?.lines) ? data.lines : []).entries()) {
    const declared = lineSourcePaths(line);
    if (!declared.length) {
      failures.push(`lines[${index}]: unused pair has no sourcePaths`);
      continue;
    }
    let used = false;
    for (const sourcePath of declared) {
      if (!listed.has(sourcePath)) {
        failures.push(`lines[${index}]: sourcePath is out of scope: ${sourcePath}`);
        continue;
      }
      const previous = baseContentsByPath.get(sourcePath);
      if (previous == null) continue;
      const state = baseStateByPath.get(sourcePath);
      if (state === "superseded") {
        used = true;
        continue;
      }
      const needle = state === "applied" ? line.to : line.from;
      if (findUnprotectedFromLines(previous, [needle]).length) used = true;
    }
    if (!used) failures.push(`lines[${index}]: unused pair (from not in a listed unprotected body)`);
  }

  return failures;
}

function check(jsonPath) {
  const { relative, data } = readJson(jsonPath);
  const base = comparisonBase();
  validateOrThrow(data, relative, (sourcePath) => gitShow(base, sourcePath), true);
  const byPath = pairsByPathFor(data);
  const fromValues = new Set(pairsFromHumaniseData(data).keys());
  const listed = new Set(data.files.map((file) => normalizeRepoPath(file.sourcePath)));
  const failures = collectHumaniseApplicationCheckFailures(data, {
    readDisk: diskRead,
    readBase: (sourcePath) => gitShow(base, sourcePath),
    baseLabel: base,
    pairsByPath: byPath,
  });

  const pending = [];
  for (const sourcePath of allContentMarkdown()) {
    if (listed.has(sourcePath)) continue;
    const contents = diskRead(sourcePath);
    const remaining = findUnprotectedFromLines(contents, fromValues);
    if (!remaining.length) continue;
    pending.push({ sourcePath, count: remaining.length });
  }
  if (pending.length) {
    console.log("Out-of-scope files that still contain a from line (not a failure; they stay unchanged until a later sweep lists them):");
    for (const item of pending) console.log(`  ${item.sourcePath} (${item.count})`);
  } else {
    console.log("No out-of-scope files still contain a from line from this batch.");
  }

  if (failures.length) {
    console.error(`${relative} check failed:`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exit(1);
  }
  console.log(`Checked ${relative}: ${listed.size} listed file(s) are idempotent exact remediations versus ${base}.`);
}

function checkAll() {
  const files = fs.existsSync(path.join(repoRoot, "data", "editorial-remediations"))
    ? fs.readdirSync(path.join(repoRoot, "data", "editorial-remediations"))
      .filter((name) => /^humanise-.+\.json$/.test(name))
      .sort()
      .map((name) => path.join("data", "editorial-remediations", name))
    : [];
  if (!files.length) {
    console.log("Humanise check passed (0 data files).");
    return;
  }
  for (const file of files) check(file);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    const { command, flags, positional } = parseArgs(process.argv.slice(2));
    if (!command || command === "--help" || command === "-h" || flags.help) {
      usage(command === "--help" || command === "-h" || flags.help ? 0 : 1);
    }
    if (command === "generate") generate({ files: flags.files, batch: flags.batch, out: flags.out });
    else if (command === "apply") {
      if (!positional[0]) usage();
      apply(positional[0]);
    } else if (command === "check") {
      if (positional[0]) check(positional[0]);
      else checkAll();
    } else {
      throw new Error(`unknown command ${command}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
