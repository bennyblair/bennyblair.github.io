# Agent notes

## Sitemap lastmod

Sitemap `<lastmod>` comes from git history (`scripts/generate-site-files.ts` via `scripts/lib/sitemap-lastmod.mjs`). It must change only on real content edits. Never use build time or checkout mtime when git history exists.

Skip a commit for lastmod when any of these is true:

- its SHA is listed in `data/sitemap-lastmod-policy.json` `ignoreCommits`;
- the commit message has the trailer `Sitemap-Lastmod: skip`;
- it touches more than 25 files under `src/content/` or `src/pages/` and the trailer is not `Sitemap-Lastmod: material`.

If every commit that touches a file is skipped, lastmod is that file's oldest commit date (creation).

### Writer and publisher process

Add `Sitemap-Lastmod: skip` to the squash-merge commit message (and to the end of the PR body) for link-only, mechanical, redirect and noindex PRs, including site clean-up PR-2 to PR-7. Real content rewrites carry no trailer, or `Sitemap-Lastmod: material` when the PR is large enough to hit the 25-file bulk threshold but the edits are substantive.

The auto-merge workflow (`.github/workflows/auto-merge-bot-prs.yml`) squash-merges with `commit_title` set to the PR title and does not pass `commit_message`. GitHub may therefore omit the PR body from the squash commit, which would drop trailers. Do not rely on the trailer surviving auto-merge. After those merges, add the squash SHA to `ignoreCommits` in a follow-up if lastmod would otherwise bump.

## Humanise line remediation

Exact whole-line editorial remediations for package `humanise-20261201` live in `data/editorial-remediations/humanise-*.json` and are applied by `remediatePublicEditorialLanguage` after the existing heading and `exactReplacements` steps. Replacements are exact whole-line equality on body lines only (never YAML frontmatter, fenced code, indented code — any tab or 4+ space line — or `<script>` blocks), and only for the `sourcePaths` declared on each pair. Invalid data files are ignored, so those edits are treated as material. An unlisted file is never an exact humanise remediation. `to` may only introduce words from the allow-list in `scripts/lib/humanise-allowed-words.mjs`; anything else must already appear in `from`. Negation markers bind to the literal next token. Digit-bearing tokens are frozen with the tokens immediately before and after them. Markdown link labels, URL tokens, `$` / `＄`, em-dash encodings, raw HTML comments, zero-width entities, and new non-ASCII characters are rejected. Exact remediations never skip `qa:claims` on the changed markdown. Any PR that applies remediation data still needs independent review of every `edited` pair.

Workflow for each sweep PR (PR-H4..H7): generate a draft data file, fill every remaining `edited` pair from the TODO report, `apply` the file, then `check` it.

```
npm run content:humanise -- generate --files <list> --batch <id> --out data/editorial-remediations/humanise-<id>.json
npm run content:humanise -- apply data/editorial-remediations/humanise-<id>.json
npm run content:humanise -- check data/editorial-remediations/humanise-<id>.json
```

Each sweep PR adds exactly one data file and touches only the markdown files it lists. Every pair must declare `sourcePaths`, and `from` must occur as an unprotected body line in each of those files. Independent review is still required: the reviewer must read every `edited` pair even when validation passes. `qa:claims` still scans the changed content files. `check` fails if a pair is unused or out of scope, if a listed file still has a replaceable `from` line, is not idempotent, or is not an exact public editorial remediation versus `CONTENT_QA_BASE` or `origin/main`. A listed file whose bytes no longer match `afterSha256` is not drift when a `data/seo-repairs/repair_*.json` manifest targets that path, records a `beforeSha256` equal to the humanise `afterSha256` or to a hash already on that path's repair chain, and the current hash is a recorded `afterSha256` reachable from the humanise `afterSha256`. `qa:content-repair-scope` remains the review authority for that later edit. Unmanifested drift still fails. `npm run content:humanise -- check` with no path checks every committed data file and is part of `npm run ci`. Out-of-scope files that still contain a `from` line are printed without failing; report them in the PR body and leave them unchanged until a later sweep lists them.

Commit and PR body end with `Sitemap-Lastmod: skip`. Do not hard-code sweep lines in `exactReplacements`. Data files are trusted only after independent review of the PR that adds them.
