# Docs in this repository

For people and agents who write the guideline docs. The criteria for a public page and the layout rules are in
[publishing-docs.md](publishing-docs.md); this file holds only
what is local to this repository.

- Every page below `docs/` is public and carries `public: true`. This repository is public on GitHub, so it has no
  `docs/internal/` folder, no internal pages and no internal blocks: remove sensitive detail from a page instead of
  moving it, or keep the material out of this repository. An ADR would be internal ([adrs.md](adrs.md)); this
  repository has none, and an ADR here would still be readable on GitHub.
- Write nothing in a page that the criteria rule out: no internal host, cluster, runner label, private repository link,
  incident detail, customer or person. Name a private repository in plain text, as "the deployment repository".
- This repository owns the rules for the other repositories: ADRs are always internal, in `docs/internal/adr/`, with no
  tracking files; a private repository keeps its docs public by default and moves only sensitive content to
  `docs/internal/` or into an internal block; a public repository keeps everything public and scrubbed. Change them in
  [publishing-docs.md](publishing-docs.md) and [adrs.md](adrs.md), nowhere else.
- Edit the pages here, never the copies under `skills/`. `task generate` writes each skill's copy of its doc and drops
  the `public` and `draft` lines from it. `task check` fails on a stale copy. The page-to-skill map is `MAP` in
  `scripts/generate-skills.sh`.
- Link the org rules in the root `AGENTS.md` with an absolute GitHub URL
  (`https://github.com/pyck-ai/guidelines/blob/main/AGENTS.md#...`), because the docs site does not publish that file.
- Run the docs check with `GITHUB_REPOSITORY=pyck-ai/guidelines node <github-actions checkout>/docs-check/check.mjs docs
  --docs-root docs --extra-words .github/heading-words.txt`. The `docs-check` job of `.github/workflows/ci.yml` runs it.
  Words that keep a capital letter in a heading are listed in `.github/heading-words.txt`.
- `docs/README.md` is the start page and indexes every page. Add a page there when you add one.
