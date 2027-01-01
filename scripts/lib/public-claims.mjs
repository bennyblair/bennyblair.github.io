import fs from "node:fs";
import path from "node:path";

export const CLAIMS_REGISTER_PATH = "src/content/claims.json";
const PUBLIC_CLIENT_ASSET = /\.(?:js|mjs|cjs|html|map)$/i;
const CLIENT_SOURCE = /\.(?:ts|tsx|js|jsx|mjs|cjs)$/i;

const INTERNAL_NOTE_NEEDLES = [
  "are not true and must not be published",
  "Withdrawn. Owner confirmed",
  "Do not hardcode aggregateRating",
  "legacy-retained",
  "riskAcceptedAt",
  "schemaAllowed",
  "measurementPeriod",
  "Product owner confirmation recorded",
  "docs/design-review/lender-network-confirmation.md",
  'status:"expired"',
  'status:"withdrawn"',
  '"status":"expired"',
  '"status":"withdrawn"',
  "status:'expired'",
  "status:'withdrawn'",
];

export function readClaimsRegister(repoRoot = process.cwd()) {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, CLAIMS_REGISTER_PATH), "utf8"));
}

export function isPublishableClaim(claim, now = Date.now()) {
  if (!claim || claim.status !== "verified") return false;
  const expiry = Date.parse(claim.expiresAt);
  return Number.isFinite(expiry) && expiry >= now;
}

export function toPublicClaim(claim) {
  return {
    statement: String(claim?.statement ?? ""),
    displayQualification: String(claim?.displayQualification ?? ""),
  };
}

export function toPublicClaims(register, now = Date.now()) {
  return Object.fromEntries(
    Object.entries(register)
      .filter(([, claim]) => isPublishableClaim(claim, now))
      .map(([id, claim]) => [id, toPublicClaim(claim)]),
  );
}

function addNeedle(needles, value) {
  const text = String(value ?? "").trim();
  if (text) needles.add(text);
}

export function claimsRegisterLeakNeedles(register, now = Date.now()) {
  const needles = new Set(INTERNAL_NOTE_NEEDLES);
  for (const [id, claim] of Object.entries(register ?? {})) {
    if (isPublishableClaim(claim, now)) {
      addNeedle(needles, claim.definition);
      addNeedle(needles, claim.source);
      addNeedle(needles, claim.verifiedAt);
      addNeedle(needles, claim.measurementPeriod);
      continue;
    }
    addNeedle(needles, id);
    addNeedle(needles, claim?.statement);
    addNeedle(needles, claim?.definition);
    addNeedle(needles, claim?.source);
  }
  return [...needles];
}

export function findClaimsRegisterLeaks(source, needles) {
  const haystack = String(source ?? "");
  return needles.filter((needle) => haystack.includes(needle));
}

export function isClaimsRegisterModuleId(id) {
  const normalized = String(id || "").split("?")[0].replaceAll("\\", "/");
  return normalized === CLAIMS_REGISTER_PATH || normalized.endsWith(`/${CLAIMS_REGISTER_PATH}`);
}

export function clientSourceImportsClaimsRegister(source) {
  return /from\s+["'][^"']*content\/claims\.json["']|import\s+["'][^"']*content\/claims\.json["']|require\(\s*["'][^"']*content\/claims\.json["']\s*\)/.test(
    String(source ?? ""),
  );
}

function walkFiles(root, predicate, files = []) {
  if (!fs.existsSync(root)) return files;
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const child = path.join(root, entry.name);
    if (entry.isDirectory()) walkFiles(child, predicate, files);
    else if (predicate(child, entry.name)) files.push(child);
  }
  return files;
}

export function listClientSourceFiles(repoRoot = process.cwd()) {
  return walkFiles(path.join(repoRoot, "src"), (file) => CLIENT_SOURCE.test(file));
}

export function publicClientAssetFiles(distDir) {
  return walkFiles(distDir, (file) => PUBLIC_CLIENT_ASSET.test(file));
}

export function findClientClaimsRegisterImports(repoRoot = process.cwd()) {
  const errors = [];
  for (const file of listClientSourceFiles(repoRoot)) {
    if (!clientSourceImportsClaimsRegister(fs.readFileSync(file, "utf8"))) continue;
    errors.push(`${path.relative(repoRoot, file).replaceAll("\\", "/")}: imports the internal claims register`);
  }
  return errors;
}

export function scanPublicClientAssets(distDir, register, now = Date.now()) {
  const needles = claimsRegisterLeakNeedles(register, now);
  const errors = [];
  const files = publicClientAssetFiles(distDir);
  for (const file of files) {
    const matches = findClaimsRegisterLeaks(fs.readFileSync(file, "utf8"), needles);
    if (!matches.length) continue;
    const relative = path.relative(path.dirname(distDir), file).replaceAll("\\", "/");
    errors.push(`${relative}: leaked claims-register content (${matches.join("; ")})`);
  }
  return errors;
}
