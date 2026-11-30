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
  listHumaniseDataFiles,
  loadHumaniseRemediations,
} from "../lib/humanise-line-remediation.mjs";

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
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property when we lend the exit.")), /we lend/);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use a consumer loan in commercial property when the exit is documented.")), /consumer loan/);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property when the ACL is documented.")), /acl/i);
  assert.match(errorsFor(pair("edited", from, "Borrowers can use equity in commercial property with a licence.")), /licen/);
  assert.match(errorsFor(pair("edited", numbered, "About 15 files can use equity after fifteen years.")), /years/);
  assert.match(errorsFor(pair("edited", numbered, "About 15 years' industry experience can use equity.")), /experience/);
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
  assert.match(errorsFor(pair("edited", "About 2 files can leverage equity in commercial property.", "About 2 million dollars can use equity in commercial property.")), /number words|million|dollar/);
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
      pattern: /consumer loan/,
    },
    {
      name: "consumerloan jammed",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use consumerloan equity in commercial property when the exit is documented.",
      pattern: /consumer loan/,
    },
    {
      name: "five hundred",
      from: "Borrowers can leverage equity in commercial property when the exit is documented.",
      to: "Borrowers can use five hundred equity paths when the exit is documented.",
      pattern: /number words/,
    },
    {
      name: "settled five hundred",
      from: "Teams can leverage a file when the exit is documented clearly.",
      to: "Teams settled five hundred deals when the exit is documented clearly.",
      pattern: /number words/,
    },
    {
      name: "one thousand",
      from: "Teams can leverage a file when the exit is documented clearly.",
      to: "Teams settled one thousand deals when the exit is documented clearly.",
      pattern: /number words/,
    },
    {
      name: "2 thousand",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About 2 thousand files can use equity in commercial property.",
      pattern: /number words/,
    },
    {
      name: "AUD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About AUD 2 files can use equity in commercial property.",
      pattern: /currency codes/,
    },
    {
      name: "USD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About USD 2 files can use equity in commercial property.",
      pattern: /currency codes/,
    },
    {
      name: "NZD",
      from: "About 2 files can leverage equity in commercial property.",
      to: "About NZD 2 files can use equity in commercial property.",
      pattern: /currency codes/,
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
      pattern: /business hours/,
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

test("content:humanise check with no data files exits 0", () => {
  const result = spawnSync(process.execPath, ["scripts/humanise-remediation.mjs", "check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /0 data files/);
});

test("committed humanise remediation files validate and listed files are idempotent at HEAD", () => {
  const files = listHumaniseDataFiles();
  for (const filePath of files) {
    assert.match(path.basename(filePath), HUMANISE_FILENAME_RE);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    assert.deepEqual(
      validateHumaniseRemediation(data, {
        readFile: (sourcePath: string) => fs.readFileSync(sourcePath, "utf8"),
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
