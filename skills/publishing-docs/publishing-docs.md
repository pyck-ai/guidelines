<!-- Generated from docs/publishing-docs.md (sha256 a8f28f78c40e) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/publishing-docs.md and run task generate. -->
# Publishing docs guidelines

Rules for what a pyck-ai repository publishes as docs, where a page lives and how to tell a public page from an internal
one. The sentences of a page follow [technical-writing.md](~/.pyck/guidelines/docs/technical-writing.md).

## Put pages in docs, and only sensitive material in docs/internal

Applies when you add, move or review a page under `docs/`.

- A page is internal unless its front matter has this line, and only a page that has it is published on the public docs
  site:

  ```yaml
  ---
  public: true
  ---
  ```

- `draft: true` marks an unfinished page. It is not published, whatever `public` says.
- Write `public` and `draft` in lowercase without quotes, each at most once. `public: false` is allowed. An `access:`
  line fails the docs check.
- In a private repository the default for a page is `docs/` with `public: true`. A page goes to `docs/internal/` only
  when its content is sensitive (the list below). "Only useful to us" is not sensitive. When only a part of a page is
  sensitive, keep the page public and move that part to an internal page or an internal block.
- In a public repository every page stays in `docs/` with `public: true` and without `draft: true`, and the sensitive
  detail is removed from it, not moved and not put in an internal block, because the source is readable on GitHub.
- An ADR is always internal. It goes in `docs/internal/adr/` of a private repository, without `public: true`, named as
  [adrs.md](~/.pyck/guidelines/docs/adrs.md) says, because a decision record holds reasons and alternatives that are not
  for customers. It may hold the evidence and the issue mapping, so there is no separate tracking file.
- `docs/internal/` is where whole internal pages go by convention. The missing `public: true` keeps a page out, not the
  folder: the docs check treats a folder named `internal` as an ordinary folder. Remove `public: true` when you move a
  page there: a page in `docs/internal/` that still has the line is published.
- An internal block is a part of a public page that the public copy drops. Each marker is alone on its line, and blocks
  are balanced and not nested:

  ```markdown
  <!-- internal -->
  Text for our own engineers.
  <!-- /internal -->
  ```

  A marker inside a code fence is text and hides nothing. To hide a code sample, put the markers around the whole fence.

- A public page links only to public pages that are no draft, except inside an internal block. If a public page needs a
  fact from an internal one, write the fact in the public page or name the target in plain text. Link a GitHub URL only
  when the target repository is public.
- An internal page may link a public page.
- A file named `AGENTS.md` or `CLAUDE.md` is not a page. It carries no `public` line and is never published.

## Decide whether content is sensitive

Applies when you write a page or doubt whether it may be public.

Content is sensitive when it holds any of:

- a secret, token or password, or how one is made;
- an internal hostname or IP, or the name of a cluster, namespace, node or environment of the organization's own
  infrastructure;
- a cloud account ID or bucket name;
- an internal chat or wiki link, or a link to a private repository, issue or pull request;
- the name of a customer or tenant;
- the name of a person, or a role or an opinion tied to a person;
- a price or contract term;
- a security weakness, the detail of an unfixed bug, or anything else that helps an attacker;
- the detail of an incident;
- deployment and configuration detail beyond what a customer needs: limits, topology, what runs where at which version.

A page without sensitive content is public, also when its audience is the organization's own engineers. A page with
sensitive content has two ways out. In a public repository, remove or generalize the detail ("the org's runner pool",
"the release repository") and keep the rule. In a private repository, keep the rule in the public page and move the
detail into an internal block, or to an internal page, which the public text names in plain text, not by link.

When you are unsure whether a detail is sensitive, treat it as sensitive. Moving content to public later is cheap, and
un-publishing it is not.

## Keep four files in every repository

Applies when you add the docs of a repository or review them.

| File | Holds |
| --- | --- |
| `docs/README.md` | What the public docs cover, who they are for, and an index that links every public page or section. A page, so it carries `public: true`. |
| `docs/AGENTS.md` | The instructions for people and agents who write docs in this repository: the layout rules in a few lines, a link to this guideline for the criteria, where internal material and ADRs go, how to run the docs check and which CI job runs it, and any local fact such as a generated page and its generator. |
| `docs/internal/README.md` | An index of the internal pages, grouped, with one line each. A page without `public: true`. |
| `docs/internal/AGENTS.md` | The rules for internal pages: no `public: true`, ADRs in `adr/` named as [adrs.md](~/.pyck/guidelines/docs/adrs.md) says, a link from an internal page to a public one is fine and the reverse needs an internal block. |

- A repository with no internal pages and no ADRs has no `docs/internal/` folder. Its `docs/AGENTS.md` says so.
- State each fact once. The criteria live in this guideline, and the per-repository files link to it.

## Check the docs

Applies when you change a page or open a pull request that touches `docs/`.

- The shared docs check reads every Markdown file below `docs/`. It fails on a `public` or `draft` line in another form
  or written twice, an `access:` line, an internal marker that breaks the block rules, and a public page that links an
  internal page or a draft outside an internal block.
- Run it locally as `node docs-check/check.mjs docs --docs-root docs` from a checkout of the shared actions repository,
  with `GITHUB_REPOSITORY` set to the repository you check. The CI job of the same name runs it on every pull request.
- A tool cannot judge the criteria above. A reviewer reads each new page against them, and reads a moved page again.
