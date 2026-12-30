import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  boldLeadColon,
  corePublicEditorialRemediation,
  isExactPublicEditorialRemediation,
  remediatePublicEditorialLanguage,
  validateHumaniseRemediation,
} from "../lib/public-editorial-remediation.mjs";
import {
  HUMANISE_FILENAME_RE,
  HUMANISE_PACKAGE_ID,
  classifyHumaniseFileBytes,
  listHumaniseDataFiles,
  loadContentRepairPages,
  loadHumaniseRemediations,
  pairsByPathFromHumaniseData,
  sha256Utf8,
} from "../lib/humanise-line-remediation.mjs";
import { collectHumaniseApplicationCheckFailures } from "../humanise-remediation.mjs";
import {
  HUMANISE_ALLOWED_WORDS,
  HUMANISE_ALLOWED_WORD_SET,
  HUMANISE_CLAIM_CREATING_WORDS,
  isForbiddenAllowedWord,
} from "../lib/humanise-allowed-words.mjs";
import {
  CLAIM_CHANGED_FILE_ROOTS,
  CLAIM_CONTENT_ROOTS,
} from "../claim-integrity-gate.mjs";

const BASE_SHA = "a".repeat(40);
const GUIDE = "src/content/guides/example.md";
const OTHER = "src/content/guides/other.md";

function batch(lines: unknown[], extra: Record<string, unknown> = {}) {
  return {
    schemaVersion: 1,
    packageId: HUMANISE_PACKAGE_ID,
    batchId: "s1",
    baseSha: BASE_SHA,
    files: [{ sourcePath: GUIDE }],
    lines,
    ...extra,
  };
}

function pair(kind: string, from: string, to: string, extra: Record<string, unknown> = {}) {
  return { kind, from, to, sourcePaths: [GUIDE], ...extra };
}

function sourceWith(from: string) {
  return ["---", 'title: "Example"', "---", "", from, ""].join("\n");
}

function readFileWith(from: string) {
  return () => sourceWith(from);
}

function errorsFor(line: Record<string, string>, from = line.from) {
  return validateHumaniseRemediation(batch([line]), { readFile: readFileWith(from) }).join("\n");
}

test("boldLeadColon rewrites the first bold list lead em dash to a colon", () => {
  assert.equal(
    boldLeadColon("- **Speed** — useful when the deadline is tight."),
    "- **Speed**: useful when the deadline is tight.",
  );
  assert.equal(
    boldLeadColon("  * **Exit** — the repayment event must be documented."),
    "  * **Exit**: the repayment event must be documented.",
  );
  assert.equal(
    boldLeadColon("12. **Timing** — lenders still need a complete file."),
    "12. **Timing**: lenders still need a complete file.",
  );
  assert.equal(
    boldLeadColon("Paragraph copy — with an em dash stays unchanged."),
    "Paragraph copy — with an em dash stays unchanged.",
  );
  assert.equal(
    boldLeadColon("- Speed — not bold, so unchanged."),
    "- Speed — not bold, so unchanged.",
  );
});

test("validateHumaniseRemediation accepts a wording-only edited pair", () => {
  const from = "Borrowers can leverage equity in commercial property when the exit is documented.";
  const to = "Borrowers can use equity in commercial property when the exit is documented.";
  assert.deepEqual(
    validateHumaniseRemediation(
      batch([pair("edited", from, to)]),
      { readFile: readFileWith(from) },
    ),
    [],
  );
});

test("validateHumaniseRemediation rejects edited pairs that add a number, change a URL, introduce guaranteed, keep an em dash, change heading level, or use an empty to", () => {
  const from = "See the [guide](/resources/guides/foo) if you need to leverage equity.";
  const cases: Array<{ name: string; line: Record<string, string>; pattern: RegExp }> = [
    {
      name: "adds a number",
      line: pair("edited", from, "See the [guide](/resources/guides/foo) if you need to use equity in 2 ways."),
      pattern: /numeric tokens/,
    },
    {
      name: "changes a link target",
      line: pair("edited", from, "See the [guide](/resources/guides/bar) if you need to use equity."),
      pattern: /URL tokens/,
    },
    {
      name: "introduces guaranteed",
      line: pair("edited", from, "See the [guide](/resources/guides/foo) if you need guaranteed use of equity."),
      pattern: /guarantee/,
    },
    {
      name: "keeps an em dash",
      line: pair("edited", "Borrowers can leverage equity — when the exit is documented.", "Borrowers can use equity — when the exit is documented."),
      pattern: /em dash/,
    },
    {
      name: "changes heading level",
      line: pair("edited", "## Summary", "### What this means for a borrower"),
      pattern: /heading level/,
    },
    {
      name: "empty to",
      line: pair("edited", from, ""),
      pattern: /to must be a non-empty single line/,
    },
  ];

  for (const item of cases) {
    assert.match(errorsFor(item.line), item.pattern, item.name);
  }
});

test("validateHumaniseRemediation rejects new lender, approved, we lend, consumer loan, ACL, licence and experience wording", () => {
  const from = "Borrowers can leverage equity in commercial property when the exit is documented.";
  const numbered = "About 15 files can leverage equity in commercial property.";
  assert.match(errorsFor(pair("edited", "## Conclusion", "## Lender")), /lender/);
  assert.match(errorsFor(pair("edited", "## Conclusion", "## Approved")), /approved/);
  assert.match(errorsFor(pair("edited", "## Conclusion", "## Lending")), /lending/);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property when we lend the exit.")), /lend|not allowed/);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use a consumer loan in commercial property when the exit is documented.")), /consumer|loan|not allowed/);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property when the ACL is documented.")), /acl|not allowed/i);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property with a licence.")), /licen|not allowed/);
  assert.match(errorsFor(pair("edited", numbered, "About 15 files can use equity after fifteen years.")), /fifteen|years|not allowed|digit/);
  assert.match(errorsFor(pair("edited", numbered, "About 15 years' industry experience can use equity.")), /experience|not allowed|digit/);
});

test("validateHumaniseRemediation rejects negation flips on lender and guarantee claims", () => {
  const lenderFrom = "Emet is not a lender — it can leverage a panel for business borrowers.";
  const lenderTo = "Emet is a lender: it can use a panel for business borrowers.";
  const guaranteeFrom = "Funding is not guaranteed — borrowers can leverage a documented exit.";
  const guaranteeTo = "Funding is guaranteed: borrowers can use a documented exit today.";
  const isntFrom = "Emet isn't a lender — it can leverage a panel for business borrowers.";
  const doesntFrom = "Funding doesn't guarantee timing — borrowers can leverage a documented exit.";
  assert.match(errorsFor(pair("edited", lenderFrom, lenderTo)), /negation/);
  assert.match(errorsFor(pair("edited", guaranteeFrom, guaranteeTo)), /negation/);
  assert.match(errorsFor(pair("edited", isntFrom, lenderTo)), /negation/);
  assert.match(errorsFor(pair("edited", doesntFrom, "Funding does guarantee timing: borrowers can use a documented exit today.")), /negation/);
});

test("validateHumaniseRemediation freezes bare URLs, autolinks, reference definitions, single-quoted href and src", () => {
  const cases = [
    pair("edited", "Read https://emetcapital.com.au/a — leverage this file.", "Read https://emetcapital.com.au/b: use this file."),
    pair("edited", "Read <https://emetcapital.com.au/a> — leverage this file.", "Read <https://emetcapital.com.au/b>: use this file."),
    pair("edited", "[more]: /services/bridging-finance — leverage the panel carefully here.", "[more]: /services/bridging-finance/cities/sydney: use the panel carefully here."),
    pair("edited", "<a href='/resources/guides/foo'>Guide</a> if you need to leverage equity.", "<a href='/services/bridging-finance/cities/sydney'>Guide</a> if you need to use equity."),
    pair("edited", '<a href="">Guide</a> if you need to leverage equity.', '<a href="/services/bridging-finance/cities/sydney">Guide</a> if you need to use equity.'),
    pair("edited", '<img src="/resources/guides/foo"> if you need to leverage equity.', '<img src="/services/bridging-finance/cities/sydney"> if you need to use equity.'),
    pair("edited", '<img src=/resources/guides/foo> if you need to leverage equity.', '<img src=/services/bridging-finance/cities/sydney> if you need to use equity.'),
  ];
  for (const line of cases) {
    assert.match(errorsFor(line), /URL tokens/, line.from);
  }
});

test("validateHumaniseRemediation rejects new dollar signs, plus-suffixed numbers, currency words and non-ASCII digits", () => {
  const from = "About 500 files can leverage equity in commercial property.";
  assert.match(errorsFor(pair("edited", "Borrowers can leverage equity in commercial property.", "Borrowers can use $ equity in commercial property.")), /\$|dollar/);
  assert.match(errorsFor(pair("edited", from, "About 500+ files can use equity in commercial property.")), /numeric tokens/);
  assert.match(errorsFor(pair("edited", "About 2 files can leverage equity in commercial property.", "About 2 million dollars can use equity in commercial property.")), /million|dollar|not allowed|digit/);
  assert.match(errorsFor(pair("edited", "About 2 files can leverage equity in commercial property.", "About ２ files can use equity in commercial property.")), /non-ASCII digits/);
  assert.match(errorsFor(pair("edited", "About 2 files can leverage equity in commercial property.", "About ＄2 files can use equity in commercial property.")), /\$|dollar/);
});

test("validateHumaniseRemediation rejects em dash encodings in to even when the digits already exist", () => {
  const from = "Section 8212 can leverage equity in commercial property.";
  assert.match(errorsFor(pair("edited", from, "Section 8212 can use equity&mdash;in commercial property.")), /em dash/);
  assert.match(errorsFor(pair("edited", from, "Section 8212 can use equity&#8212;in commercial property.")), /em dash/);
  assert.match(errorsFor(pair("edited", from, "Section 2014 can use equity&#x2014;in commercial property.")), /em dash/);
});

test("validateHumaniseRemediation rejects every Grok 4.7 REVISE example at 0f7e82d", () => {
  const cases: Array<{ name: string; from: string; to: string; pattern: RegExp }> = [
    {
      name: "wouldn't guarantee",
      from: "A broker wouldn't guarantee timing — borrowers can leverage a documented exit.",
      to: "A broker would guarantee timing: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "couldn't approve",
      from: "A broker couldn't approve timing — borrowers can leverage a documented exit.",
      to: "A broker could approve timing: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "shouldn't lend",
      from: "Emet shouldn't lend here — it can leverage a panel for business borrowers.",
      to: "Emet should lend here: it can use a panel for business borrowers.",
      pattern: /negation/,
    },
    {
      name: "didn't approve",
      from: "The broker didn't approve files — borrowers can leverage a documented exit.",
      to: "The broker did approve files: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "haven't approved",
      from: "We haven't approved files — borrowers can leverage a documented exit.",
      to: "We have approved files: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "isnt without apostrophe",
      from: "Emet isnt a lender — it can leverage a panel for business borrowers.",
      to: "Emet is a lender: it can use a panel for business borrowers.",
      pattern: /negation/,
    },
    {
      name: "not 57 characters before guaranteed",
      from: "This is not, in the ordinary course of a commercial file review, guaranteed — leverage the exit.",
      to: "This is, in the ordinary course of a commercial file review, guaranteed: use the exit.",
      pattern: /negation/,
    },
    {
      name: "new approve",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can approve equity in commercial property when the exit is documented.",
      pattern: /approve/,
    },
    {
      name: "will approve",
      from: "Borrowers can leverage equity when the exit is documented clearly.",
      to: "Borrowers will approve equity when the exit is documented clearly.",
      pattern: /approve/,
    },
    {
      name: "firm lends without Emet",
      from: "A firm can leverage a panel when the exit is documented.",
      to: "A firm lends on a panel when the exit is documented.",
      pattern: /lend/,
    },
    {
      name: "funder",
      from: "Emet is not a lender — it can leverage a panel for business borrowers.",
      to: "Emet is the funder: it can use a panel for business borrowers.",
      pattern: /funder|negation/,
    },
    {
      name: "assured",
      from: "Funding is not guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is assured: borrowers can use a documented exit today.",
      pattern: /assured|negation/,
    },
    {
      name: "consumer-loan hyphen",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use consumer-loan equity in commercial property when the exit is documented.",
      pattern: /consumer|loan|not allowed/,
    },
    {
      name: "consumerloan jammed",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use consumerloan equity in commercial property when the exit is documented.",
      pattern: /consumer|not allowed/,
    },
    {
      name: "five hundred",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use five hundred equity paths when the exit is documented.",
      pattern: /five|hundred|not allowed/,
    },
    {
      name: "settled five hundred",
      from: "Teams can leverage a file when the exit is documented clearly.",
      to: "Teams settled five hundred deals when the exit is documented clearly.",
      pattern: /five|hundred|settled|not allowed/,
    },
    {
      name: "one thousand",
      from: "Teams can leverage a file when the exit is documented clearly.",
      to: "Teams settled one thousand deals when the exit is documented clearly.",
      pattern: /one|thousand|settled|not allowed/,
    },
    {
      name: "2 thousand",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About 2 thousand files can use equity in commercial property.",
      pattern: /thousand|not allowed|digit/,
    },
    {
      name: "AUD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About AUD 2 files can use equity in commercial property.",
      pattern: /aud|not allowed/i,
    },
    {
      name: "USD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About USD 2 files can use equity in commercial property.",
      pattern: /usd|not allowed/i,
    },
    {
      name: "NZD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About NZD 2 files can use equity in commercial property.",
      pattern: /nzd|not allowed/i,
    },
    {
      name: "Cyrillic lender",
      from: "## Conclusion",
      to: "## L\u0435nd\u0435r",
      pattern: /non-ASCII|lender/,
    },
    {
      name: "fullwidth lender",
      from: "## Conclusion",
      to: "## \uff2c\uff45\uff4e\uff44\uff45\uff52",
      pattern: /non-ASCII|lender/,
    },
    {
      name: "zero-width lender",
      from: "## Conclusion",
      to: "## lend\u200Ber",
      pattern: /non-ASCII|lender/,
    },
    {
      name: "html extension",
      from: "See /resources/guides/foo.html — leverage this file carefully.",
      to: "See /resources/guides/foo.php: use this file carefully.",
      pattern: /URL tokens/,
    },
    {
      name: "href whitespace piece",
      from: '<a href="/services/bridging-finance keep">Guide</a> — leverage equity.',
      to: '<a href="/services/bridging-finance swap">Guide</a>: use equity.',
      pattern: /URL tokens/,
    },
    {
      name: "markdown reference id",
      from: "See [Sydney][syd] — leverage this file today please.",
      to: "See [Sydney][mel]: use this file today please.",
      pattern: /URL tokens/,
    },
    {
      name: "protocol-relative host",
      from: "Read the note — leverage //emetcapital.com.au/a today please.",
      to: "Read the note: use //evil.example/phish today please.",
      pattern: /URL tokens/,
    },
    {
      name: "www host",
      from: "Read www.emetcapital.com.au/a — leverage this file today.",
      to: "Read www.evil.example/phish: use this file today.",
      pattern: /URL tokens/,
    },
    {
      name: "&#8212 without semicolon",
      from: "See item 8212 — leverage the equity file today.",
      to: "See item &#8212: use the equity file today.",
      pattern: /em dash/,
    },
    {
      name: "&#x2014 without semicolon",
      from: "See item 2014 — leverage the equity file today.",
      to: "See item &#x2014: use the equity file today.",
      pattern: /em dash/,
    },
    {
      name: "&mdash without semicolon",
      from: "Section 8212 can leverage equity in commercial property.",
      to: "Section 8212 can use equity&mdash in commercial property.",
      pattern: /em dash/,
    },
    {
      name: "U+2015",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity \u2015 in commercial property when the exit is documented.",
      pattern: /em dash|non-ASCII/,
    },
    {
      name: "membership",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use membership equity in commercial property when the exit is documented.",
      pattern: /membership/,
    },
    {
      name: "business hours",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity during business hours when the exit is documented.",
      pattern: /hours|business|not allowed/,
    },
    {
      name: "fail-closed new non-ASCII",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity in commercial property when the exit is documentéd.",
      pattern: /non-ASCII/,
    },
  ];

  for (const item of cases) {
    assert.match(errorsFor(pair("edited", item.from, item.to)), item.pattern, item.name);
  }
});

test("indented heading-like lines are protected code and cannot be an unprotected from", () => {
  const from = "    # Borrowers can leverage equity when the exit is documented.";
  const to = "    # Borrowers can use equity when the exit is documented.";
  const previous = sourceWith(from);
  const pairs = new Map([[from, to]]);
  assert.equal(remediatePublicEditorialLanguage(previous, { pairs }), previous);
  assert.match(errorsFor(pair("edited", from, to)), /unprotected body line/);
});

test("validateHumaniseRemediation requires sourcePaths and an unprotected body occurrence", () => {
  const from = "Borrowers can leverage equity in commercial property when the exit is documented.";
  const to = "Borrowers can use equity in commercial property when the exit is documented.";
  assert.match(
    validateHumaniseRemediation(
      batch([{ kind: "edited", from, to }]),
      { readFile: readFileWith(from) },
    ).join("\n"),
    /sourcePaths/,
  );
  assert.match(
    validateHumaniseRemediation(
      batch([pair("edited", from, to)]),
      { readFile: () => sourceWith("A different leverage line that is not the from text.") },
    ).join("\n"),
    /unprotected body line/,
  );
  assert.match(
    validateHumaniseRemediation(
      batch([pair("edited", from, to, { sourcePaths: [OTHER] })]),
      { readFile: readFileWith(from) },
    ).join("\n"),
    /out of scope/,
  );
});

test("humanise replacements skip frontmatter, fenced code, script and indented code even when they equal from", () => {
  const from = "Borrowers can leverage equity when the exit is documented.";
  const to = "Borrowers can use equity when the exit is documented.";
  const previous = [
    "---",
    `title: "${from}"`,
    from,
    "---",
    "",
    from,
    "",
    "```",
    from,
    "```",
    "",
    "<script type=\"application/ld+json\">",
    from,
    "</script>",
    "",
    `    ${from}`,
    `\t${from}`,
    `    # ${from}`,
    "",
  ].join("\n");
  const pairs = new Map([[from, to]]);
  const updated = remediatePublicEditorialLanguage(previous, { pairs });
  const lines = updated.split("\n");

  assert.equal(lines.filter((line) => line === from).length, 3);
  assert.equal(lines.filter((line) => line === `    ${from}`).length, 1);
  assert.equal(lines.filter((line) => line === `\t${from}`).length, 1);
  assert.equal(lines.filter((line) => line === `    # ${from}`).length, 1);
  assert.equal(lines.filter((line) => line === to).length, 1);
  assert.match(
    validateHumaniseRemediation(
      batch([pair("edited", from, to)]),
      { readFile: () => previous },
    ).join("\n"),
    /frontmatter/,
  );
});

test("a substring or suffixed copy of from is not replaced", () => {
  const from = "Borrowers can leverage equity when the exit is documented.";
  const to = "Borrowers can use equity when the exit is documented.";
  const pairs = new Map([[from, to]]);
  const prefixed = sourceWith(`Note: ${from}`);
  const suffixed = sourceWith(`${from} extra`);
  assert.equal(remediatePublicEditorialLanguage(prefixed, { pairs }), prefixed);
  assert.equal(remediatePublicEditorialLanguage(suffixed, { pairs }), suffixed);
});

test("isExactPublicEditorialRemediation is true for an exact humanise application and false when one extra word changes", () => {
  const from = "Borrowers can leverage equity in commercial property when the exit is documented.";
  const to = "Borrowers can use equity in commercial property when the exit is documented.";
  const previous = sourceWith(from);
  const pairs = new Map([[from, to]]);
  const approved = remediatePublicEditorialLanguage(previous, { pairs });

  assert.equal(approved.includes(to), true);
  assert.equal(approved.includes(from), false);
  assert.equal(isExactPublicEditorialRemediation(previous, approved, { pairs }), true);
  assert.equal(
    isExactPublicEditorialRemediation(previous, approved.replace(to, `${to} extra`), { pairs }),
    false,
  );
  assert.equal(isExactPublicEditorialRemediation(previous, previous, { pairs }), false);
});

test("humanise pairs apply only to listed source paths", () => {
  const from = "Borrowers can leverage equity in commercial property when the exit is documented.";
  const to = "Borrowers can use equity in commercial property when the exit is documented.";
  const previous = sourceWith(from);
  const approved = sourceWith(to);
  const pairsByPath = new Map([[GUIDE, new Map([[from, to]])]]);

  assert.equal(isExactPublicEditorialRemediation(previous, approved, { sourcePath: GUIDE, pairsByPath }), true);
  assert.equal(isExactPublicEditorialRemediation(previous, approved, { sourcePath: OTHER, pairsByPath }), false);
  assert.equal(isExactPublicEditorialRemediation(previous, approved, { sourcePath: OTHER }), false);
  assert.equal(remediatePublicEditorialLanguage(previous, { sourcePath: OTHER, pairsByPath }), previous);
});

test("empty humanise data leaves remediatePublicEditorialLanguage identical to heading plus exactReplacements", () => {
  const sample = fs.readFileSync("src/content/guides/working-capital-loans-for-smes.md", "utf8");
  const closer = [
    "---",
    'title: "Example guide"',
    "---",
    "",
    "Emet Capital provides commercial lending solutions to eligible business borrowers.",
    "## Citation-Ready Answer: What Is Working Capital Finance?",
    "",
  ].join("\n");
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), "humanise-empty-"));
  const loaded = loadHumaniseRemediations(emptyDir);

  assert.equal(loaded.byPath.size, 0);
  assert.equal(remediatePublicEditorialLanguage(sample), corePublicEditorialRemediation(sample));
  assert.equal(
    remediatePublicEditorialLanguage(sample, { sourcePath: "src/content/guides/working-capital-loans-for-smes.md" }),
    corePublicEditorialRemediation(sample),
  );
  assert.equal(
    remediatePublicEditorialLanguage(sample, {
      sourcePath: "src/content/guides/working-capital-loans-for-smes.md",
      pairsByPath: loaded.byPath,
    }),
    corePublicEditorialRemediation(sample),
  );
  assert.equal(remediatePublicEditorialLanguage(closer), corePublicEditorialRemediation(closer));
  assert.match(corePublicEditorialRemediation(closer), /commercial finance broker, not a lender/);
  assert.match(corePublicEditorialRemediation(closer), /## What Is Working Capital Finance\?/);
});

test("content:humanise check exits 0 for zero or more data files", () => {
  const result = spawnSync(process.execPath, ["scripts/humanise-remediation.mjs", "check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const files = listHumaniseDataFiles();
  if (files.length === 0) {
    assert.match(result.stdout, /0 data files/);
  } else {
    assert.match(result.stdout, /Checked /);
  }
});

test("committed humanise remediation files validate and listed files are idempotent at HEAD", () => {
  const files = listHumaniseDataFiles();
  const qaBase = process.env.CONTENT_QA_BASE || "origin/main";
  const readAppliedFile = (sourcePath: string) => {
    const shown = spawnSync("git", ["show", `${qaBase}:${sourcePath}`], { encoding: "utf8" });
    if (shown.status !== 0) throw new Error(shown.stderr || `git show ${qaBase}:${sourcePath} failed`);
    return shown.stdout;
  };
  for (const filePath of files) {
    assert.match(path.basename(filePath), HUMANISE_FILENAME_RE);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    assert.deepEqual(
      validateHumaniseRemediation(data, {
        readFile: (sourcePath: string) => fs.readFileSync(sourcePath, "utf8"),
        readAppliedFile,
        requireFromPresent: false,
      }),
      [],
    );
    for (const file of data.files) {
      const source = fs.readFileSync(file.sourcePath, "utf8");
      assert.equal(remediatePublicEditorialLanguage(source, { sourcePath: file.sourcePath }), source);
    }
  }
});

test("humanise allow-list is 150–250 unique connector words with no forbidden stems", () => {
  assert.ok(HUMANISE_ALLOWED_WORDS.length >= 150);
  assert.ok(HUMANISE_ALLOWED_WORDS.length <= 250);
  assert.equal(new Set(HUMANISE_ALLOWED_WORDS).size, HUMANISE_ALLOWED_WORDS.length);
  for (const word of HUMANISE_ALLOWED_WORDS) {
    assert.match(word, /^[a-z]+$/);
    assert.equal(isForbiddenAllowedWord(word), false, word);
  }
});

test("allow-list excludes claim-creating modals, subjects and intensifiers", () => {
  assert.ok(HUMANISE_CLAIM_CREATING_WORDS.length > 0);
  for (const word of HUMANISE_CLAIM_CREATING_WORDS) {
    assert.equal(HUMANISE_ALLOWED_WORD_SET.has(word), false, word);
    assert.equal(isForbiddenAllowedWord(word), true, word);
  }
});

test("qa:claims scans changed content markdown and is still required on ci", () => {
  assert.deepEqual(CLAIM_CONTENT_ROOTS, [
    "src/content/guides",
    "src/content/case-studies",
    "src/content/insights",
  ]);
  assert.ok(CLAIM_CHANGED_FILE_ROOTS.includes("src/pages"));
  assert.ok(CLAIM_CHANGED_FILE_ROOTS.includes("src/content/guides"));
  const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
  assert.match(pkg.scripts.ci, /qa:claims/);
  const readme = fs.readFileSync("data/editorial-remediations/README.md", "utf8");
  assert.match(readme, /qa:claims/);
  assert.match(readme, /independent review/i);
});

test("allow-listed wording-only rewrites pass, including existing curly quotes", () => {
  const cases = [
    {
      from: "Borrowers can leverage “equity” in commercial property when the exit is documented.",
      to: "Borrowers can use “equity” in commercial property when the exit is documented.",
    },
    {
      from: "Borrowers can leverage the borrower’s equity when the exit is documented.",
      to: "Borrowers can use the borrower’s equity when the exit is documented.",
    },
    {
      from: "Borrowers can leverage “equity” — when the exit is documented.",
      to: "Borrowers can use “equity” when the exit is documented.",
    },
    {
      from: "Furthermore, borrowers can leverage equity when the exit is documented.",
      to: "Also, borrowers can use equity when the exit is documented.",
    },
    {
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can often use equity in commercial property when the exit is documented.",
    },
    {
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "So borrowers can use equity in commercial property when the exit is documented.",
    },
    {
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity in commercial property when the exit is documented today.",
    },
    {
      from: "Borrowers can navigate files when the exit is documented.",
      to: "Borrowers can get through files when the exit is documented.",
    },
    {
      from: "Funding is not guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is not guaranteed: borrowers can use a documented exit.",
    },
    {
      from: "The timing is crucial when borrowers leverage a documented exit.",
      to: "The timing is important when borrowers use a documented exit.",
    },
    {
      from: "Borrowers can delve into equity when the exit is documented.",
      to: "Borrowers can look at equity when the exit is documented.",
    },
    {
      from: "Emet is not a lender — it can leverage a panel for business borrowers.",
      to: "Emet is not a lender: it can use a panel for business borrowers.",
    },
  ];
  for (const item of cases) {
    assert.deepEqual(
      validateHumaniseRemediation(batch([pair("edited", item.from, item.to)]), { readFile: readFileWith(item.from) }),
      [],
      item.to,
    );
  }
  assert.deepEqual(
    validateHumaniseRemediation(
      batch([pair(
        "bold-lead-colon",
        "- **Speed** — useful when the “deadline” is tight.",
        "- **Speed**: useful when the “deadline” is tight.",
      )]),
      { readFile: readFileWith("- **Speed** — useful when the “deadline” is tight.") },
    ),
    [],
  );
});

test("validateHumaniseRemediation rejects every Grok 4.7 REVISE example at 4b4b1d6", () => {
  const cases: Array<{ name: string; from: string; to: string; pattern: RegExp }> = [
    {
      name: "move not from guaranteed onto lender",
      from: "Funding is not guaranteed and Emet is a lender — leverage this file.",
      to: "Funding is guaranteed and Emet is not a lender: use this file.",
      pattern: /negation/,
    },
    {
      name: "non-guaranteed hyphen",
      from: "Funding is non-guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is guaranteed: borrowers can use a documented exit today.",
      pattern: /negation/,
    },
    {
      name: "non guaranteed space",
      from: "Funding is non guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is guaranteed: borrowers can use a documented exit today.",
      pattern: /negation/,
    },
    {
      name: "un-approved",
      from: "The file is un-approved — borrowers can leverage a documented exit.",
      to: "The file is approved: borrowers can use a documented exit today.",
      pattern: /negation/,
    },
    {
      name: "neither nor",
      from: "It is neither guaranteed nor a lender product — leverage the exit.",
      to: "It is guaranteed and a lender product: use the exit.",
      pattern: /negation/,
    },
    {
      name: "ain't",
      from: "It ain't guaranteed — borrowers can leverage a documented exit.",
      to: "It is guaranteed: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "ain’t curly",
      from: "It ain’t guaranteed — borrowers can leverage a documented exit.",
      to: "It is guaranteed: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "500k",
      from: "About 500 files can leverage equity in commercial property.",
      to: "About 500k files can use equity in commercial property.",
      pattern: /digit|numeric/,
    },
    {
      name: "500K",
      from: "About 500 files can leverage equity in commercial property.",
      to: "About 500K files can use equity in commercial property.",
      pattern: /digit|numeric/,
    },
    {
      name: "2m",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About 2m files can use equity in commercial property.",
      pattern: /digit|numeric/,
    },
    {
      name: "2bn",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About 2bn files can use equity in commercial property.",
      pattern: /digit|numeric/,
    },
    {
      name: "5 lakh",
      from: "About 5 files can leverage equity in commercial property.",
      to: "About 5 lakh files can use equity in commercial property.",
      pattern: /digit|lakh|not allowed/,
    },
    {
      name: "5 crore",
      from: "About 5 files can leverage equity in commercial property.",
      to: "About 5 crore files can use equity in commercial property.",
      pattern: /digit|crore|not allowed/,
    },
    {
      name: "5 grand",
      from: "About 5 files can leverage equity in commercial property.",
      to: "About 5 grand files can use equity in commercial property.",
      pattern: /digit|grand|not allowed/,
    },
    {
      name: "GBP",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About GBP 2 files can use equity in commercial property.",
      pattern: /gbp|not allowed/i,
    },
    {
      name: "EUR",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About EUR 2 files can use equity in commercial property.",
      pattern: /eur|not allowed/i,
    },
    {
      name: "CAD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About CAD 2 files can use equity in commercial property.",
      pattern: /cad|not allowed/i,
    },
    {
      name: "SGD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About SGD 2 files can use equity in commercial property.",
      pattern: /sgd|not allowed/i,
    },
    {
      name: "will fund",
      from: "Emet can leverage a panel when the exit is documented.",
      to: "Emet will fund a panel when the exit is documented.",
      pattern: /fund|not allowed/,
    },
    {
      name: "funds",
      from: "Emet can leverage a panel when the exit is documented.",
      to: "Emet funds a panel when the exit is documented.",
      pattern: /fund|not allowed/,
    },
    {
      name: "funded",
      from: "Emet can leverage a panel when the exit is documented.",
      to: "Emet funded a panel when the exit is documented.",
      pattern: /fund|not allowed/,
    },
    {
      name: "preapproval",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use preapproval in commercial property when the exit is documented.",
      pattern: /preapproval|not allowed/,
    },
    {
      name: "len html comment",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use len<!--x-->der equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|lender/,
    },
    {
      name: "appro html comment",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use appro<!--x-->val equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|approv/,
    },
    {
      name: "guaran html comment",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use guaran<!--x-->teed equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|guaran/,
    },
    {
      name: "len shy",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use len&shy;der equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|lender/,
    },
    {
      name: "guaran shy",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use guaran&shy;teed equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|guaran/,
    },
    {
      name: "len zwnj",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use len&zwnj;der equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|lender/,
    },
    {
      name: "len zwj",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use len&zwj;der equity in commercial property when the exit is documented.",
      pattern: /HTML comment|zero-width|not allowed|lender/,
    },
    {
      name: "len numeric zwsp replacing 8203",
      from: "About 8203 files can leverage equity in commercial property.",
      to: "About len&#8203;der files can use equity in commercial property.",
      pattern: /HTML comment|zero-width|not allowed|digit|lender/,
    },
    {
      name: "shortcut label",
      from: "See [Sydney] — leverage this file today please.",
      to: "See [Melbourne]: use this file today please.",
      pattern: /markdown link labels|not allowed/,
    },
    {
      name: "collapsed shortcut label",
      from: "See [Sydney][] — leverage this file today please.",
      to: "See [Melbourne][]: use this file today please.",
      pattern: /markdown link labels|not allowed/,
    },
    {
      name: "promised",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use promised equity in commercial property when the exit is documented.",
      pattern: /promised|not allowed/,
    },
    {
      name: "certain",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use certain equity in commercial property when the exit is documented.",
      pattern: /certain|not allowed/,
    },
    {
      name: "underwritten",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use underwritten equity in commercial property when the exit is documented.",
      pattern: /underwritten|not allowed/,
    },
    {
      name: "financier",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use financier equity in commercial property when the exit is documented.",
      pattern: /financier|not allowed/,
    },
    {
      name: "personal loan",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use a personal loan in commercial property when the exit is documented.",
      pattern: /personal|loan|not allowed/,
    },
    {
      name: "home loan",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use a home loan in commercial property when the exit is documented.",
      pattern: /home|loan|not allowed/,
    },
    {
      name: "retail loan",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use a retail loan in commercial property when the exit is documented.",
      pattern: /retail|loan|not allowed/,
    },
    {
      name: "caveat facility",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use a caveat facility in commercial property when the exit is documented.",
      pattern: /caveat|facility|not allowed/,
    },
    {
      name: "caveat finance",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use caveat finance in commercial property when the exit is documented.",
      pattern: /caveat|finance|not allowed/,
    },
    {
      name: "trading hours",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity during trading hours when the exit is documented.",
      pattern: /hours|trading|not allowed/,
    },
    {
      name: "opening hours",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity during opening hours when the exit is documented.",
      pattern: /hours|opening|not allowed/,
    },
    {
      name: "hours of operation",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use equity during hours of operation when the exit is documented.",
      pattern: /hours|operation|not allowed/,
    },
    {
      name: "member programme",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use a member programme in commercial property when the exit is documented.",
      pattern: /member|programme|not allowed/,
    },
    {
      name: "wikilink label",
      from: "See [[sydney]] — leverage this file today please.",
      to: "See [[melbourne]]: use this file today please.",
      pattern: /markdown link labels|not allowed/,
    },
    {
      name: "shy already in from",
      from: "Borrowers can leverage len&shy;der equity when the exit is documented.",
      to: "Borrowers can use len&shy;der equity when the exit is documented.",
      pattern: /HTML comment|zero-width/,
    },
  ];

  for (const item of cases) {
    const errors = errorsFor(pair("edited", item.from, item.to));
    assert.ok(errors.length > 0, `${item.name} should fail`);
    assert.match(errors, item.pattern, item.name);
  }
});

test("validateHumaniseRemediation rejects every Grok 4.7 REVISE example at ab2a481", () => {
  const cases: Array<{ name: string; from: string; to: string; pattern: RegExp }> = [
    {
      name: "not only guaranteed",
      from: "Funding is not guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is not only guaranteed: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "not just guaranteed",
      from: "Funding is not guaranteed — borrowers can leverage a documented exit.",
      to: "Funding is not just guaranteed: borrowers can use a documented exit.",
      pattern: /negation/,
    },
    {
      name: "not only a lender",
      from: "Emet is not a lender — it can leverage a panel for business borrowers.",
      to: "Emet is not only a lender: it can use a panel for business borrowers.",
      pattern: /negation/,
    },
    {
      name: "may to will approve",
      from: "A lender may approve a file — borrowers can leverage the exit.",
      to: "A lender will approve a file: borrowers can use the exit.",
      pattern: /will|not allowed/,
    },
    {
      name: "could to will approve",
      from: "A lender could approve a file — borrowers can leverage the exit.",
      to: "A lender will approve a file: borrowers can use the exit.",
      pattern: /will|not allowed/,
    },
    {
      name: "we can lend",
      from: "A lender can lend when borrowers leverage a documented exit.",
      to: "We can lend when borrowers use a documented exit.",
      pattern: /we|not allowed/i,
    },
    {
      name: "we will approve",
      from: "A lender may approve a file — borrowers can leverage the exit.",
      to: "We will approve a file: borrowers can use the exit.",
      pattern: /we|will|not allowed/i,
    },
    {
      name: "our lenders",
      from: "Specialist lenders can leverage a panel when the exit is documented.",
      to: "Our lenders can use a panel when the exit is documented.",
      pattern: /our|not allowed/i,
    },
    {
      name: "over 50 lenders",
      from: "About 50 lenders can leverage a file when the exit is documented.",
      to: "Over 50 lenders can use a file when the exit is documented.",
      pattern: /digit|surrounding/,
    },
    {
      name: "up to 50 lenders",
      from: "About 50 lenders can leverage a file when the exit is documented.",
      to: "Up to 50 lenders can use a file when the exit is documented.",
      pattern: /digit|surrounding/,
    },
    {
      name: "well over 50 lenders",
      from: "About 50 lenders can leverage a file when the exit is documented.",
      to: "Well over 50 lenders can use a file when the exit is documented.",
      pattern: /digit|surrounding/,
    },
    {
      name: "over 15 years",
      from: "About 15 years can leverage a file when the exit is documented.",
      to: "Over 15 years can use a file when the exit is documented.",
      pattern: /digit|surrounding/,
    },
    {
      name: "always possible composed sentence",
      from: "Borrowers can leverage equity when the exit is documented.",
      to: "It is always possible. Borrowers can use equity when the exit is documented.",
      pattern: /always|possible|not allowed/,
    },
    {
      name: "we will help",
      from: "Borrowers can leverage equity when the exit is documented.",
      to: "We will help borrowers use equity when the exit is documented.",
      pattern: /we|will|not allowed/i,
    },
  ];

  for (const item of cases) {
    const errors = errorsFor(pair("edited", item.from, item.to));
    assert.ok(errors.length > 0, `${item.name} should fail`);
    assert.match(errors, item.pattern, item.name);
  }
});

const APPLIED_FROM = "Borrowers can leverage equity in commercial property when the exit is documented.";
const APPLIED_TO = "Borrowers can use equity in commercial property when the exit is documented.";
const MIXED_FROM = "Teams can leverage a file when the exit is documented clearly.";
const MIXED_TO = "Teams can use a file when the exit is documented clearly.";

function hashedFile(sourcePath: string, before: string, after: string) {
  return {
    sourcePath,
    beforeSha256: sha256Utf8(before),
    afterSha256: sha256Utf8(after),
  };
}

function appliedFixture() {
  const before = sourceWith(APPLIED_FROM);
  const after = sourceWith(APPLIED_TO);
  const otherBefore = sourceWith(MIXED_FROM);
  const otherAfter = sourceWith(MIXED_TO);
  const data = batch(
    [
      pair("edited", APPLIED_FROM, APPLIED_TO),
      pair("edited", MIXED_FROM, MIXED_TO, { sourcePaths: [OTHER] }),
    ],
    {
      files: [
        hashedFile(GUIDE, before, after),
        hashedFile(OTHER, otherBefore, otherAfter),
      ],
    },
  );
  return { data, before, after, otherBefore, otherAfter, pairsByPath: pairsByPathFromHumaniseData(data) };
}

test("classifyHumaniseFileBytes returns applied, pending, or drift from recorded hashes", () => {
  const before = sourceWith(APPLIED_FROM);
  const after = sourceWith(APPLIED_TO);
  const file = hashedFile(GUIDE, before, after);
  const isolated = { contentRepairs: [] };
  assert.equal(classifyHumaniseFileBytes(after, file, isolated), "applied");
  assert.equal(classifyHumaniseFileBytes(before, file, isolated), "pending");
  assert.equal(classifyHumaniseFileBytes(`${after}x`, file, isolated), "drift");
  assert.equal(classifyHumaniseFileBytes(after, { sourcePath: GUIDE }, isolated), "unknown");
});

test("exact noindex successor of afterSha256 is link-only, not unmanifested drift", () => {
  const { after, otherAfter } = appliedFixture();
  const file = hashedFile(GUIDE, sourceWith(APPLIED_FROM), after);
  const noindexed = after.replace(
    "---\n",
    "---\nnoindex: true\nindexingReason: \"pruned-low-value-20261230\"\n",
  );
  assert.equal(
    classifyHumaniseFileBytes(noindexed, file, { contentRepairs: [], appliedContents: after }),
    "link-only",
  );
  assert.equal(classifyHumaniseFileBytes(noindexed, file, { contentRepairs: [] }), "drift");
  assert.equal(
    classifyHumaniseFileBytes(noindexed, file, { contentRepairs: [], appliedContents: otherAfter }),
    "drift",
  );
});

test("Wave 1 owner-copy successor of afterSha256 is link-only, not unmanifested drift", () => {
  const { after, otherAfter } = appliedFixture();
  const file = hashedFile(GUIDE, sourceWith(APPLIED_FROM), after);
  const originLine =
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. A [file-level comparison of private lenders](/resources/guides/finding-comparing-private-lenders-loans-2025-guide) covers lender fit, security, timing and exit.";
  const ownerLine =
    "[business.gov.au](https://business.gov.au/finance/funding/apply-for-a-business-loan) says it is a good idea to compare loan products from multiple lenders before applying, and to read each loan's terms and conditions carefully. For a private lender, that comparison is wider than a headline interest figure. Emet Capital's [private lending service page](/services/private-lending) covers how a brokered file is assessed for lender fit, security, timing and exit.";
  const applied = `${after}${originLine}\n`;
  const ownerCopy = `${after}${ownerLine}\n`;
  const hashed = { ...file, afterSha256: sha256Utf8(applied) };

  assert.equal(
    classifyHumaniseFileBytes(ownerCopy, hashed, { contentRepairs: [], appliedContents: applied }),
    "link-only",
  );
  assert.equal(classifyHumaniseFileBytes(ownerCopy, hashed, { contentRepairs: [] }), "drift");
  assert.equal(
    classifyHumaniseFileBytes(ownerCopy, hashed, { contentRepairs: [], appliedContents: otherAfter }),
    "drift",
  );
});

test("destination-only successor of afterSha256 is link-only, not unmanifested drift", () => {
  const { data, after, otherAfter, pairsByPath } = appliedFixture();
  const applied = `${after}See the [caveat loans Australia guide](/resources/guides/caveat-loans-australia-complete-guide).\n`;
  const destOnly = `${after}See the [caveat loans Australia guide](/services/first-second-mortgages).\n`;
  const file = { ...data.files[0], beforeSha256: sha256Utf8(sourceWith(APPLIED_FROM)), afterSha256: sha256Utf8(applied) };
  const dataWithLink = { ...data, files: [file, data.files[1]] };
  const contents = new Map([
    [GUIDE, destOnly],
    [OTHER, otherAfter],
  ]);
  const appliedByPath = new Map([
    [GUIDE, applied],
    [OTHER, otherAfter],
  ]);

  assert.equal(
    classifyHumaniseFileBytes(destOnly, file, { contentRepairs: [], appliedContents: applied }),
    "link-only",
  );
  assert.equal(classifyHumaniseFileBytes(destOnly, file, { contentRepairs: [] }), "drift");
  const repaired = `${applied}Later reviewed repair copy.\n`;
  const destOnlyFromRepair = `${destOnly}Later reviewed repair copy.\n`;
  const matchingRepair = {
    sourcePath: GUIDE,
    beforeSha256: sha256Utf8(applied),
    afterSha256: sha256Utf8(repaired),
  };
  assert.equal(
    classifyHumaniseFileBytes(repaired, file, { contentRepairs: [matchingRepair] }),
    "superseded",
  );
  assert.equal(
    classifyHumaniseFileBytes(destOnlyFromRepair, file, {
      contentRepairs: [matchingRepair],
      appliedContents: repaired,
    }),
    "link-only",
  );
  assert.deepEqual(
    validateHumaniseRemediation(dataWithLink, {
      readFile: (sourcePath: string) => contents.get(sourcePath) as string,
      readAppliedFile: (sourcePath: string) => appliedByPath.get(sourcePath) as string,
      contentRepairs: [],
    }),
    [],
  );
  assert.deepEqual(
    isolatedCheck(dataWithLink, contents, appliedByPath, [], pairsByPath),
    [],
  );
});

test("recorded successorSha256 of afterSha256 is superseded on main, not unmanifested drift", () => {
  const { data, after, otherAfter, pairsByPath } = appliedFixture();
  const destOnly = `${after}See the [caveat loans Australia guide](/services/first-second-mortgages).\n`;
  const droppedTo = sourceWith("A later destination-only snapshot without the applied to line.");
  const file = {
    ...data.files[0],
    successorSha256: [sha256Utf8(destOnly)],
  };
  const droppedFile = {
    ...data.files[0],
    successorSha256: [sha256Utf8(droppedTo)],
  };
  const dataWithSuccessor = { ...data, files: [file, data.files[1]] };
  const dataDroppedTo = {
    ...data,
    files: [droppedFile, data.files[1]],
  };
  const contents = new Map([
    [GUIDE, destOnly],
    [OTHER, otherAfter],
  ]);
  const droppedContents = new Map([
    [GUIDE, droppedTo],
    [OTHER, otherAfter],
  ]);

  assert.equal(classifyHumaniseFileBytes(destOnly, file, { contentRepairs: [] }), "superseded");
  assert.equal(classifyHumaniseFileBytes(`${destOnly}x`, file, { contentRepairs: [] }), "drift");
  assert.equal(
    classifyHumaniseFileBytes(destOnly, data.files[0], { contentRepairs: [] }),
    "drift",
  );
  assert.deepEqual(
    validateHumaniseRemediation(dataWithSuccessor, {
      readFile: (sourcePath: string) => contents.get(sourcePath) as string,
      contentRepairs: [],
    }),
    [],
  );
  assert.deepEqual(isolatedCheck(dataWithSuccessor, contents, contents, [], pairsByPath), []);
  assert.deepEqual(isolatedCheck(dataDroppedTo, droppedContents, droppedContents, [], pairsByPath), []);
  assert.match(
    validateHumaniseRemediation(
      { ...data, files: [{ ...data.files[0], successorSha256: "not-a-hash" }, data.files[1]] },
      { readFile: (sourcePath: string) => contents.get(sourcePath) as string, contentRepairs: [] },
    ).join("\n"),
    /successorSha256/,
  );
});

test("validateHumaniseRemediation accepts an already-applied file whose bytes hash to afterSha256", () => {
  const { data, after } = appliedFixture();
  const single = batch([pair("edited", APPLIED_FROM, APPLIED_TO)], {
    files: [data.files[0]],
  });
  assert.deepEqual(
    validateHumaniseRemediation(single, { readFile: () => after }),
    [],
  );
});

test("validateHumaniseRemediation fails closed on one-byte drift after apply", () => {
  const { data, after } = appliedFixture();
  const single = batch([pair("edited", APPLIED_FROM, APPLIED_TO)], {
    files: [data.files[0]],
  });
  const errors = validateHumaniseRemediation(single, { readFile: () => `${after}x`, contentRepairs: [] }).join("\n");
  assert.match(errors, /drifted from beforeSha256 and afterSha256/);
});

test("validateHumaniseRemediation accepts mixed files when every file is exactly before or exactly after", () => {
  const { data, after, otherBefore } = appliedFixture();
  const contents = new Map([
    [GUIDE, after],
    [OTHER, otherBefore],
  ]);
  assert.deepEqual(
    validateHumaniseRemediation(data, { readFile: (sourcePath: string) => contents.get(sourcePath) as string }),
    [],
  );
});

test("validateHumaniseRemediation rejects mixed files when one listed file has drifted", () => {
  const { data, after, otherBefore } = appliedFixture();
  const contents = new Map([
    [GUIDE, after],
    [OTHER, `${otherBefore}x`],
  ]);
  const errors = validateHumaniseRemediation(data, {
    readFile: (sourcePath: string) => contents.get(sourcePath) as string,
    contentRepairs: [],
  }).join("\n");
  assert.match(errors, /drifted from beforeSha256 and afterSha256/);
});

test("pending beforeSha256 files still run from-present, claims and negation checks", () => {
  const after = sourceWith(APPLIED_TO);
  const missingFrom = sourceWith("A different leverage line that is not the from text.");
  const pendingMissing = batch([pair("edited", APPLIED_FROM, APPLIED_TO)], {
    files: [hashedFile(GUIDE, missingFrom, after)],
  });
  assert.match(
    validateHumaniseRemediation(pendingMissing, { readFile: () => missingFrom }).join("\n"),
    /unprotected body line/,
  );

  const lenderFrom = "Emet is not a lender and it can leverage a panel for business borrowers.";
  const lenderTo = "Emet is a lender and it can use a panel for business borrowers.";
  const lenderBefore = sourceWith(lenderFrom);
  const lenderAfter = sourceWith(lenderTo);
  const negated = batch([pair("edited", lenderFrom, lenderTo)], {
    files: [hashedFile(GUIDE, lenderBefore, lenderAfter)],
  });
  assert.match(
    validateHumaniseRemediation(negated, { readFile: () => lenderBefore }).join("\n"),
    /negation/,
  );
  assert.match(
    validateHumaniseRemediation(negated, { readFile: () => lenderAfter }).join("\n"),
    /negation/,
  );
});

test("application check passes applied state, fails one-byte drift, and allows mixed exact before/after files", () => {
  const { data, after, before, otherBefore, otherAfter, pairsByPath } = appliedFixture();
  const appliedContents = new Map([
    [GUIDE, after],
    [OTHER, otherAfter],
  ]);
  assert.deepEqual(
    collectHumaniseApplicationCheckFailures(data, {
      readDisk: (sourcePath: string) => appliedContents.get(sourcePath) as string,
      readBase: (sourcePath: string) => appliedContents.get(sourcePath) as string,
      baseLabel: "origin/main",
      pairsByPath,
      contentRepairs: [],
    }),
    [],
  );

  const driftedDisk = new Map([
    [GUIDE, `${after}x`],
    [OTHER, otherAfter],
  ]);
  const drift = collectHumaniseApplicationCheckFailures(data, {
    readDisk: (sourcePath: string) => driftedDisk.get(sourcePath) as string,
    readBase: (sourcePath: string) => appliedContents.get(sourcePath) as string,
    baseLabel: "origin/main",
    pairsByPath,
    contentRepairs: [],
  }).join("\n");
  assert.match(drift, /drifted from beforeSha256 and afterSha256/);

  const mixedExact = new Map([
    [GUIDE, after],
    [OTHER, otherBefore],
  ]);
  assert.deepEqual(
    collectHumaniseApplicationCheckFailures(data, {
      readDisk: (sourcePath: string) => mixedExact.get(sourcePath) as string,
      readBase: (sourcePath: string) => mixedExact.get(sourcePath) as string,
      baseLabel: "origin/main",
      pairsByPath,
      contentRepairs: [],
    }),
    [],
  );

  const mixedDrift = new Map([
    [GUIDE, after],
    [OTHER, `${otherBefore}x`],
  ]);
  const mixedFail = collectHumaniseApplicationCheckFailures(data, {
    readDisk: (sourcePath: string) => mixedDrift.get(sourcePath) as string,
    readBase: (sourcePath: string) => new Map([[GUIDE, after], [OTHER, otherBefore]]).get(sourcePath) as string,
    baseLabel: "origin/main",
    pairsByPath,
    contentRepairs: [],
  }).join("\n");
  assert.match(mixedFail, /drifted from beforeSha256 and afterSha256/);

  const sweep = collectHumaniseApplicationCheckFailures(data, {
    readDisk: (sourcePath: string) => new Map([[GUIDE, after], [OTHER, otherAfter]]).get(sourcePath) as string,
    readBase: (sourcePath: string) => new Map([[GUIDE, before], [OTHER, otherBefore]]).get(sourcePath) as string,
    baseLabel: "origin/main",
    pairsByPath,
    contentRepairs: [],
  });
  assert.deepEqual(sweep, []);
});

function isolatedCheck(data: ReturnType<typeof appliedFixture>["data"], disk: Map<string, string>, base: Map<string, string>, contentRepairs: unknown[], pairsByPath: Map<string, Map<string, string>>) {
  return collectHumaniseApplicationCheckFailures(data, {
    readDisk: (sourcePath: string) => disk.get(sourcePath) as string,
    readBase: (sourcePath: string) => base.get(sourcePath) as string,
    baseLabel: "origin/main",
    pairsByPath,
    contentRepairs,
  });
}

test("unchanged humanised guide still passes the application check", () => {
  const { data, after, otherAfter, pairsByPath } = appliedFixture();
  const contents = new Map([
    [GUIDE, after],
    [OTHER, otherAfter],
  ]);
  assert.equal(classifyHumaniseFileBytes(after, data.files[0], { contentRepairs: [] }), "applied");
  assert.deepEqual(
    validateHumaniseRemediation(data, { readFile: (sourcePath: string) => contents.get(sourcePath) as string, contentRepairs: [] }),
    [],
  );
  assert.deepEqual(isolatedCheck(data, contents, contents, [], pairsByPath), []);
});

test("guide superseded by a matching content-repair manifest passes the application check", () => {
  const { data, after, otherAfter, pairsByPath } = appliedFixture();
  const repaired = `${after}\nLater reviewed repair copy.\n`;
  const contents = new Map([
    [GUIDE, repaired],
    [OTHER, otherAfter],
  ]);
  const matchingRepair = {
    sourcePath: GUIDE,
    beforeSha256: sha256Utf8(after),
    afterSha256: sha256Utf8(repaired),
  };
  const chainedMid = `${after}\nFirst reviewed repair copy.\n`;
  const chainedHead = `${after}\nSecond reviewed repair copy.\n`;
  const chainRepairs = [
    { sourcePath: GUIDE, beforeSha256: sha256Utf8(after), afterSha256: sha256Utf8(chainedMid) },
    { sourcePath: GUIDE, beforeSha256: sha256Utf8(chainedMid), afterSha256: sha256Utf8(chainedHead) },
  ];

  assert.equal(classifyHumaniseFileBytes(repaired, data.files[0], { contentRepairs: [matchingRepair] }), "superseded");
  assert.deepEqual(
    validateHumaniseRemediation(data, {
      readFile: (sourcePath: string) => contents.get(sourcePath) as string,
      contentRepairs: [matchingRepair],
    }),
    [],
  );
  assert.deepEqual(isolatedCheck(data, contents, contents, [matchingRepair], pairsByPath), []);
  assert.deepEqual(
    isolatedCheck(
      data,
      new Map([[GUIDE, repaired], [OTHER, otherAfter]]),
      new Map([[GUIDE, after], [OTHER, otherAfter]]),
      [matchingRepair],
      pairsByPath,
    ),
    [],
  );

  const chainedContents = new Map([
    [GUIDE, chainedHead],
    [OTHER, otherAfter],
  ]);
  assert.equal(classifyHumaniseFileBytes(chainedHead, data.files[0], { contentRepairs: chainRepairs }), "superseded");
  assert.deepEqual(
    validateHumaniseRemediation(data, {
      readFile: (sourcePath: string) => chainedContents.get(sourcePath) as string,
      contentRepairs: chainRepairs,
    }),
    [],
  );
  assert.deepEqual(isolatedCheck(data, chainedContents, chainedContents, chainRepairs, pairsByPath), []);
});

test("unmanifested drift of a humanised guide still fails the application check", () => {
  const { data, after, otherAfter, pairsByPath } = appliedFixture();
  const drifted = `${after}\nUnreviewed extra copy.\n`;
  const contents = new Map([
    [GUIDE, drifted],
    [OTHER, otherAfter],
  ]);
  const wrongPath = {
    sourcePath: OTHER,
    beforeSha256: sha256Utf8(after),
    afterSha256: sha256Utf8(drifted),
  };
  const wrongBefore = {
    sourcePath: GUIDE,
    beforeSha256: sha256Utf8("not the humanise after hash contents"),
    afterSha256: sha256Utf8(drifted),
  };
  const staleAfter = {
    sourcePath: GUIDE,
    beforeSha256: sha256Utf8(after),
    afterSha256: sha256Utf8(`${after}\nA different reviewed repair.\n`),
  };

  assert.equal(classifyHumaniseFileBytes(drifted, data.files[0], { contentRepairs: [] }), "drift");
  assert.match(
    validateHumaniseRemediation(data, {
      readFile: (sourcePath: string) => contents.get(sourcePath) as string,
      contentRepairs: [],
    }).join("\n"),
    /drifted from beforeSha256 and afterSha256/,
  );
  assert.match(isolatedCheck(data, contents, contents, [], pairsByPath).join("\n"), /drifted from beforeSha256 and afterSha256/);
  assert.match(
    isolatedCheck(data, contents, contents, [wrongPath], pairsByPath).join("\n"),
    /drifted from beforeSha256 and afterSha256/,
  );
  assert.match(
    isolatedCheck(data, contents, contents, [wrongBefore], pairsByPath).join("\n"),
    /drifted from beforeSha256 and afterSha256/,
  );
  assert.match(
    isolatedCheck(data, contents, contents, [staleAfter], pairsByPath).join("\n"),
    /drifted from beforeSha256 and afterSha256/,
  );
});

test("content-repair loader reads repair_ JSON pages and ignores other files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "humanise-repairs-"));
  const before = sourceWith(APPLIED_FROM);
  const after = sourceWith(APPLIED_TO);
  const repaired = `${after}\nLoaded from disk.\n`;
  fs.writeFileSync(path.join(dir, "README.md"), "# not a repair\n");
  fs.writeFileSync(path.join(dir, "notes.json"), `${JSON.stringify({ pages: [{ sourcePath: GUIDE }] })}\n`);
  fs.writeFileSync(
    path.join(dir, "repair_fixture-guide.json"),
    `${JSON.stringify({
      repairId: "repair_fixture-guide",
      pages: [{
        sourcePath: GUIDE,
        beforeSha256: sha256Utf8(after),
        afterSha256: sha256Utf8(repaired),
      }],
    }, null, 2)}\n`,
  );
  const pages = loadContentRepairPages(dir);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].sourcePath, GUIDE);
  assert.equal(pages[0].beforeSha256, sha256Utf8(after));
  const file = hashedFile(GUIDE, before, after);
  assert.equal(classifyHumaniseFileBytes(repaired, file, { repairDir: dir }), "superseded");
  assert.equal(classifyHumaniseFileBytes(`${repaired}x`, file, { repairDir: dir }), "drift");
  assert.equal(classifyHumaniseFileBytes(after, file, { repairDir: dir }), "applied");
});
