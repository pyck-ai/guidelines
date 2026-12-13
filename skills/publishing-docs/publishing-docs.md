<!-- Generated from docs/publishing-docs.md (sha256 c2c7f97e2a2f) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/publishing-docs.md and run task generate. -->
# Publishing docs guidelines

Rules for what a pyck-ai repository publishes as docs, where a page lives and how to tell a public page from an internal
one. The sentences of a page follow [technical-writing.md](~/.pyck/guidelines/docs/technical-writing.md).

## Put public pages in docs and internal pages in docs/internal

Applies when you add, move or review a page under `docs/`.

- Everything below `docs/` is published on the docs site by default.
- A page that must not be published goes in `docs/internal/`. An ADR goes in `docs/internal/adr/`, because a decision
  record holds reasons and alternatives that are not for customers.
- A folder named `internal` anywhere below `docs/` is internal. Nothing in it is published.
- Every Markdown page carries `access` front matter that matches its place:

  ```yaml
  ---
  access: public
  ---
  ```

  Use `access: internal` below an `internal` folder and `access: public` everywhere else below `docs/`. A page whose key
  and place disagree fails the docs check.
- A public page links to public pages only. If a public page needs a fact from an internal one, write the fact in the
  public page or name the target in plain text. Link a GitHub URL only when the target repository is public.
- An internal page may link a public page.
- A file named `AGENTS.md` or `CLAUDE.md` is not a page. It carries no `access` key and is never published.

## Decide whether a page is public

Applies when you write a page or doubt which folder it belongs in.

A page is public only if all of these hold:

- A customer, partner or outside developer can use it: product use, an API, SDK, CLI or integration, operating the
  product as a customer, or general engineering guidance that the organization is fine to show.
- It holds none of: a secret, token or password; an internal hostname or IP; the name of a cluster, namespace or node of
  the organization's own infrastructure; a cloud account ID or bucket name; an internal chat or wiki link; the name of a
  customer or tenant; the name of a person together with a role or an opinion; a price or contract term; a security
  weakness or the detail of an unfixed bug; the detail of an incident.
- It does not describe the organization's own production setup: its clusters, CI runners, deploy steps, on-call rota or
  runbooks for its own systems.
- It is not a plan, a draft, a scratch note, a working document, an ADR or other decision record, or a tracking file.

A page that fails any of these is internal. A page that is mostly public but has one or more lines that fail is a
candidate for a rewrite: remove or generalize the lines ("the org's runner pool", "the release repository") and keep the
rule. If the rule only makes sense with the internal detail, keep the rule in the public page and the detail in an
internal one.

When you are unsure, make the page internal. Moving a page to public later is cheap, and un-publishing one is not.

## Keep four files in every repository

Applies when you add the docs of a repository or review them.

| File | Holds |
| --- | --- |
| `docs/README.md` | What the public docs cover, who they are for, and an index that links every public page or section. A page, so it carries `access: public`. |
| `docs/AGENTS.md` | The instructions for people and agents who write docs in this repository: the layout rules in a few lines, a link to this guideline for the criteria, where internal material and ADRs go, how to run the docs check and which CI job runs it, and any local fact such as a generated page and its generator. |
| `docs/internal/README.md` | An index of the internal pages, grouped, with one line each. A page, so it carries `access: internal`. |
| `docs/internal/AGENTS.md` | The rules for internal pages: `access: internal`, ADRs in `adr/` (name the repository's ADR convention), a link from an internal page to a public one is fine and the reverse is not, nothing in this folder is published. |

- A repository with no internal pages has no `docs/internal/` folder. Its `docs/AGENTS.md` says so.
- State each fact once. The criteria live in this guideline, and the per-repository files link to it.

## Check the docs

Applies when you change a page or open a pull request that touches `docs/`.

- The shared docs check reads every Markdown file below `docs/`, including the `internal` folders. It fails on a missing
  or wrong `access` key, an `internal` folder that holds a public page, and a public page that links an internal one.
- Run it locally as `node docs-check/check.mjs docs --docs-root docs` from a checkout of the shared actions repository,
  with `GITHUB_REPOSITORY` set to the repository you check. The CI job of the same name runs it on every pull request.
- A tool cannot judge the criteria above. A reviewer reads each new page against them, and reads a moved page again.
