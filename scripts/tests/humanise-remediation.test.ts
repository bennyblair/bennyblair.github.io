import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  boldLeadColon,
  isExactPublicEditorialRemediation,
  remediatePublicEditorialLanguage,
  validateHumaniseRemediation,
} from "../lib/public-editorial-remediation.mjs";
import {
  HUMANISE_FILENAME_RE,
  HUMANISE_PACKAGE_ID,
  listHumaniseDataFiles,
} from "../lib/humanise-line-remediation.mjs";

const BASE_SHA = "a".repeat(40);
const GUIDE = "src/content/guides/example.md";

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

function sourceWith(from: string) {
  return ["---", 'title: "Example"', "---", "", from, ""].join("\n");
}

function readFileWith(from: string) {
  return () => sourceWith(from);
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
      batch([{ kind: "edited", from, to }]),
      { readFile: readFileWith(from) },
    ),
    [],
  );
});

test("validateHumaniseRemediation rejects edited pairs that add a number, change a link, introduce guaranteed, keep an em dash, change heading level, or use an empty to", () => {
  const from = "See the [guide](/resources/guides/foo) if you need to leverage equity.";
  const cases: Array<{ name: string; line: Record<string, string>; pattern: RegExp }> = [
    {
      name: "adds a number",
      line: { kind: "edited", from, to: "See the [guide](/resources/guides/foo) if you need to use equity in 2 ways." },
      pattern: /numeric tokens/,
    },
    {
      name: "changes a link target",
      line: { kind: "edited", from, to: "See the [guide](/resources/guides/bar) if you need to use equity." },
      pattern: /link targets/,
    },
    {
      name: "introduces guaranteed",
      line: {
        kind: "edited",
        from,
        to: "See the [guide](/resources/guides/foo) if you need guaranteed use of equity.",
      },
      pattern: /guarantee/,
    },
    {
      name: "keeps an em dash",
      line: { kind: "edited", from: "Borrowers can leverage equity — when the exit is documented.", to: "Borrowers can use equity — when the exit is documented." },
      pattern: /em dash/,
    },
    {
      name: "changes heading level",
      line: { kind: "edited", from: "## Summary", to: "### What this means for a borrower" },
      pattern: /heading level/,
    },
    {
      name: "empty to",
      line: { kind: "edited", from, to: "" },
      pattern: /to must be a non-empty single line/,
    },
  ];

  for (const item of cases) {
    const errors = validateHumaniseRemediation(
      batch([item.line]),
      { readFile: readFileWith(item.line.from) },
    );
    assert.match(errors.join("\n"), item.pattern, item.name);
  }
});

test("humanise replacements skip frontmatter, fenced code and script lines even when they equal from", () => {
  const from = "- **Speed** — useful when the deadline is tight.";
  const to = boldLeadColon(from);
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
  ].join("\n");
  const pairs = new Map([[from, to]]);
  const updated = remediatePublicEditorialLanguage(previous, { pairs });
  const lines = updated.split("\n");

  assert.equal(lines.filter((line) => line === from).length, 3);
  assert.equal(lines.filter((line) => line === to).length, 1);
  assert.equal(lines.includes(`title: "${from}"`), true);
  assert.equal(lines.includes("```"), true);
  assert.equal(
    validateHumaniseRemediation(
      batch([{ kind: "bold-lead-colon", from, to }]),
      { readFile: () => previous },
    ).join("\n"),
    `from occurs in frontmatter of ${GUIDE}: ${from}`,
  );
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

test("committed humanise remediation files validate and listed files are idempotent at HEAD", () => {
  const files = listHumaniseDataFiles();
  for (const filePath of files) {
    assert.match(path.basename(filePath), HUMANISE_FILENAME_RE);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    assert.deepEqual(
      validateHumaniseRemediation(data, {
        readFile: (sourcePath: string) => fs.readFileSync(sourcePath, "utf8"),
      }),
      [],
    );
    for (const file of data.files) {
      const source = fs.readFileSync(file.sourcePath, "utf8");
      assert.equal(remediatePublicEditorialLanguage(source), source);
    }
  }
});
