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

Pairs apply as exact whole-line equality on body lines only: never inside YAML frontmatter, fenced code, indented code (any tab or 4+ space line), or `<script>` blocks. `kind: "bold-lead-colon"` must equal `boldLeadColon(from)`. `kind: "edited"` is punctuation and wording only. Claim, number and negation checks run on NFKC text with format characters stripped. The negation set of the line must stay identical. New claim tokens, number words, currency codes, `$` / `＄`, digits, URL-like tokens, em-dash encodings (with or without a semicolon, including U+2015), and any non-ASCII character not already in `from` are rejected. Each `from` must occur as an unprotected body line in every declared `sourcePath`.

Data files are trusted only after independent review of the PR that adds them. The independent reviewer must read every `edited` pair.
