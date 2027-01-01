import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { claims, getClaim, claimCanBeAddedToSchema } from "../../src/lib/claims";
import {
  CLAIMS_REGISTER_PATH,
  claimsRegisterLeakNeedles,
  clientSourceImportsClaimsRegister,
  findClaimsRegisterLeaks,
  findClientClaimsRegisterImports,
  isClaimsRegisterModuleId,
  isPublishableClaim,
  readClaimsRegister,
  scanPublicClientAssets,
  toPublicClaims,
} from "../lib/public-claims.mjs";

const repoRoot = process.cwd();
const register = readClaimsRegister(repoRoot);

test("the client claims module only exposes verified public display fields", () => {
  assert.deepEqual(claims, toPublicClaims(register));
  assert.deepEqual(Object.keys(claims), ["lender-network-50"]);
  assert.equal(getClaim("lender-network-50").statement, register["lender-network-50"].statement);
  assert.equal(getClaim("lender-network-50").displayQualification, register["lender-network-50"].displayQualification);
  assert.equal(claimCanBeAddedToSchema("lender-network-50"), false);
  assert.throws(() => getClaim("funds-facilitated-1b"), /Unknown claim id: funds-facilitated-1b/);
  assert.equal("status" in getClaim("lender-network-50"), false);
  assert.equal("definition" in getClaim("lender-network-50"), false);
  assert.equal("source" in getClaim("lender-network-50"), false);
});

test("client source does not import the internal claims register", () => {
  assert.deepEqual(findClientClaimsRegisterImports(repoRoot), []);
  assert.equal(clientSourceImportsClaimsRegister(fs.readFileSync(path.join(repoRoot, "src/lib/claims.ts"), "utf8")), false);
  assert.equal(isClaimsRegisterModuleId("src/content/claims.json"), true);
  assert.equal(isClaimsRegisterModuleId("/tmp/project/src/content/claims.json"), true);
  assert.equal(isClaimsRegisterModuleId("src/lib/claims.ts"), false);
});

test("Private Lending still renders the verified lender-network claim", () => {
  const source = fs.readFileSync(path.join(repoRoot, "src/pages/services/PrivateLending.tsx"), "utf8");
  assert.match(source, /import \{ getClaim \} from "@\/lib\/claims"/);
  assert.match(source, /getClaim\("lender-network-50"\)/);
  assert.match(source, /lenderNetwork\.statement/);
  assert.match(source, /lenderNetwork\.displayQualification/);
  assert.equal(source.includes(CLAIMS_REGISTER_PATH), false);
});

test("leak scanner flags withdrawn claims and internal register notes, not public copy", () => {
  const needles = claimsRegisterLeakNeedles(register);
  assert.equal(isPublishableClaim(register["lender-network-50"]), true);
  assert.equal(isPublishableClaim(register["funds-facilitated-1b"]), false);
  assert.ok(needles.includes("$1B+ funds facilitated"));
  assert.ok(needles.includes("are not true and must not be published"));
  assert.ok(needles.includes("funds-facilitated-1b"));
  assert.ok(needles.includes("95% client success rate"));
  assert.ok(needles.includes("87% of deals approved"));
  assert.ok(needles.includes("90% within 48 hours"));
  assert.ok(needles.includes("15+ years industry experience"));
  assert.ok(needles.includes("5.0 Google rating from 18 reviews"));
  assert.equal(needles.includes("Access to over 50 lenders"), false);
  assert.equal(needles.includes("Availability and lender appetite vary by transaction."), false);

  const leaked = findClaimsRegisterLeaks(
    JSON.stringify(register),
    needles,
  );
  assert.ok(leaked.includes("$1B+ funds facilitated"));
  assert.ok(leaked.includes("are not true and must not be published"));

  const publicCopy = "Emet acts only as a broker and can provide access to over 50 lenders. Availability and lender appetite vary by transaction.";
  assert.deepEqual(findClaimsRegisterLeaks(publicCopy, needles), []);
});

test("build verification and bundler config keep the claims register out of client assets", () => {
  const verify = fs.readFileSync(path.join(repoRoot, "scripts/verify-built-site.ts"), "utf8");
  const vite = fs.readFileSync(path.join(repoRoot, "vite.config.ts"), "utf8");
  const eslint = fs.readFileSync(path.join(repoRoot, "eslint.config.js"), "utf8");
  assert.match(verify, /scanPublicClientAssets/);
  assert.match(verify, /dist\/assets/);
  assert.match(vite, /forbid-internal-claims-register/);
  assert.match(vite, /src\/content\/claims\.json/);
  assert.match(eslint, /content\/claims\.json/);
  assert.match(eslint, /no-restricted-imports/);
});

test("built client assets reject withdrawn claims when dist exists", () => {
  const distDir = path.join(repoRoot, "dist");
  const assetsDir = path.join(distDir, "assets");
  if (!fs.existsSync(assetsDir)) return;
  const jsBundles = fs.readdirSync(assetsDir).filter((name) => name.endsWith(".js"));
  assert.ok(jsBundles.length > 0, "expected hashed client JS bundles in dist/assets");
  assert.deepEqual(scanPublicClientAssets(distDir, register), []);
});
