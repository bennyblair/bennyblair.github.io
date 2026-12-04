# Humanise editorial remediations

Reviewed whole-line replacements for package `humanise-20261201`. Each sweep PR (PR-H4 onwards) adds exactly one `humanise-*.json` data file and the markdown files it lists. This directory ships with no data files until those sweeps.

`scripts/lib/public-editorial-remediation.mjs` loads only files that pass `validateHumaniseRemediation`. Invalid files are ignored so the content gates treat the matching edits as material rather than as an exact public editorial remediation. Loaded pairs apply only to the `sourcePaths` declared on each line. An unlisted file that happens to contain the same `from` line is not an exact editorial remediation.

Schema v1:

```json
{
  "schemaVersion": 1,
  "packageId": "humanise-20261201",
  "batchId": "s1",
  "baseSha": "<40-hex main SHA the batch was cut from>",
  "files": [{ "sourcePath": "src/content/guides/x.md", "beforeSha256": "...", "afterSha256": "..." }],
  "lines": [{
    "kind": "bold-lead-colon" | "edited",
    "from": "<exact full line>",
    "to": "<exact full line>",
    "sourcePaths": ["src/content/guides/x.md"]
  }]
}
```

Pairs apply as exact whole-line equality on body lines only: never inside YAML frontmatter, fenced code, indented code (any tab or 4+ space line), or `<script>` blocks. `kind: "bold-lead-colon"` must equal `boldLeadColon(from)`. `kind: "edited"` is punctuation and wording only.

Every word in `to` must already appear in `from`, or be on the curated connector/function-word allow-list in `scripts/lib/humanise-allowed-words.mjs`. Unrecognised words are rejected. Negation markers (`not`, `no`, `never`, `neither`, `nor`, `cannot`, n't forms, `ain't`, `non-`, `un-`) bind to the literal next token; inserting `only` or `just` after `not` fails. Digit-bearing tokens are frozen with the token immediately before and after them. Markdown labels `[Label]`, `[Label][]` and `[Label][ref]` are frozen. Raw HTML comments, `&shy;`, `&zwnj;`, `&zwj;` and numeric zero-width entities are rejected in `to` even if they already appear in `from`. URL-like tokens, `$` / `＄`, em-dash encodings (with or without a semicolon, including U+2015), and any non-ASCII character not already in `from` are also rejected. Each `from` must occur as an unprotected body line in every declared `sourcePath`.

An exact public editorial remediation never skips `qa:claims`. That gate scans changed files under `src/pages`, `src/components`, and `src/content/{guides,case-studies,insights}`. Data files are trusted only after independent review of the PR that adds them. The independent reviewer must still read every `edited` pair.

After a sweep is applied, a later existing-page repair may move a listed file off the pinned `afterSha256`. That is a superseded state, not drift, when a `data/seo-repairs/repair_*.json` manifest targets the same `sourcePath`, its `beforeSha256` equals the humanise `afterSha256` or a hash already on that path's repair chain, and the current file hash equals a recorded `afterSha256` reachable from the humanise `afterSha256`. The humanise checker does not re-validate repair review fields; `qa:content-repair-scope` stays the authority for whether that edit is approved. An edit with no matching repair hash chain still fails as drift. Do not edit humanise batch JSON from a content-repair PR.
