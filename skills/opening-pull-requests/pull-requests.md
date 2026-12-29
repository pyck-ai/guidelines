<!-- Generated from docs/pull-requests.md (sha256 46ee5a953b0a) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/pull-requests.md and run task generate. -->
# Pull request guidelines

<!-- toc
## Contents

- [What a PR is for](#what-a-pr-is-for)
- [Title](#title)
- [Opening a PR](#opening-a-pr)
- [The PR template](#the-pr-template)
- [Description structure](#description-structure)
- [Screenshots](#screenshots)
- [Summary](#summary)
- [Size](#size)
- [Review early, merge soon](#review-early-merge-soon)
- [Open and rebase with CI load in mind](#open-and-rebase-with-ci-load-in-mind)
- [Before you mark it ready](#before-you-mark-it-ready)
- [Definition of done](#definition-of-done)
- [Classification](#classification)
- [Guideline check](#guideline-check)
-->

## What a PR is for

A pull request is a **mechanism for review**, nothing more; see the change lifecycle in the org rules in the
repository's `AGENTS.md` for how it relates to issues and commits. Its description and discussion help reviewers
evaluate the change and are not the historical record. The durable rationale for *why* a change was made lives in the
commit message(s) (see [git](~/.pyck/guidelines/docs/git.md)): if something matters for the future, it belongs in a
commit, not the PR description.

The description is therefore a **short executive summary** for reviewers. A PR may bundle several commits and close
several issues.

The org's automated PR review checks most of the rules below; see [Classification](#classification) and [Guideline
check](#guideline-check).

## Title

Write the title like a commit subject (see [git: Subject line](~/.pyck/guidelines/docs/git.md#subject-line)). It names
the change as a whole. A PR with a single commit uses that commit's subject. Example:
`Add zone filter to the pick list`.

## Opening a PR

1. Search the open PRs for one that already fixes the same thing, with
   `gh pr list --state open --search "<issue number or keywords>"`. If one exists, review or extend it instead of
   opening a second. If your own PR is already open and the other is better or equal, close yours with a link to the
   other.
2. Push the branch and open the PR as a draft, with the title from [Title](#title).
3. Fill the description from [the PR template](#the-pr-template), then check it before opening the PR with the org's
   local checker: pyck-ai/opencode ships `scripts/check-pr-body.sh <body-file>` (it needs `bun` and exits 1 while a
   finding remains). It checks the rules in [Description structure](#description-structure) and [Summary](#summary).
4. Do the testing (manually, where applicable) and add or update the tests the change requires.
5. Run the [pre-ready checklist](#before-you-mark-it-ready).
6. Mark the PR ready for review. This transition **is** the testing attestation, and reviewers treat it that way; the PR
   has no compliance or testing checkboxes.

## The PR template

The PR description uses the org template,
[`.github/PULL_REQUEST_TEMPLATE.md`](~/.pyck/guidelines/skills/opening-pull-requests/PULL_REQUEST_TEMPLATE.md) in the
pyck-ai/.github repository, which GitHub injects into new PRs. Keep its two-part layout (see [Description
structure](#description-structure)), replace the HTML comments with real content, and remove every instruction comment
before the PR is ready. Add no other top-level headings; structure extra information with sub-headings under
`## Additional Information`. To change the template, edit it in place in pyck-ai/.github.

## Description structure

The structure is always **summary + additional information**:

1. The **summary** comes first and has no headings (see [Summary](#summary)). Linked issues go here, one per line, each
   with one of the three trailers defined by the [Footer](~/.pyck/guidelines/docs/git.md#footer) rule: `Closes:`,
   `Part-of:` or `See-also:`.
2. Then exactly one `## Additional Information`. Below it is free text that the author structures with `###` or deeper
   sub-headings. `N/A` if there is nothing to add.
3. No other `#` or `##` headings anywhere in the description.

## Screenshots

A PR that changes anything a user sees (a screen, a page, a dialog, a CLI or TUI view, a generated document) shows at
least one screenshot of the changed element under `## Additional Information`, after the change, under a `###`
sub-heading named Screenshots. Add a before shot too when the difference is not obvious from the after shot alone.

Keep the description short to scroll:

- Put all screenshots in one `<details>` block, collapsed by default, whose `<summary>` counts them and names what they
  show.
- Inside it, show each image as a preview of at most 400 pixels: an `<img>` tag with `width="400"`, or `height="400"`
  for a tall image, inside a link to the full image, so a click opens it full size.
- Give each image an `alt` text that says what it shows, and one line of text before it that says what to look at.

```html
<details>
<summary>2 screenshots: the pick list filtered by zone, light and dark theme</summary>

The pick list after filtering by zone B: only zone B rows remain.

<a href="https://github.com/user-attachments/assets/<id>"><img src="https://github.com/user-attachments/assets/<id>" alt="Pick list filtered by zone B" width="400"></a>

The same list in the dark theme.

<a href="https://github.com/user-attachments/assets/<id>"><img src="https://github.com/user-attachments/assets/<id>" alt="Pick list filtered by zone B, dark theme" width="400"></a>

</details>
```

Upload images with `gh`, never by committing them to a branch or by reading browser cookies. `gh pr create` and
`gh pr edit` take `--attach <file>` (repeatable, images up to 10 MiB, push access needed) and upload the image the way
the browser drag does. `gh` rewrites only a Markdown reference such as `![alt](zone-filter.png)` to the uploaded URL; it
appends an image that an `<img src="zone-filter.png">` tag names instead. So work in two steps:

1. Upload: `gh pr edit 123 --attach zone-filter.png --attach zone-filter-dark.png`. Each image is appended to the body
   as `![zone-filter](https://github.com/user-attachments/assets/<id>)`.
2. Rewrite: put those URLs into the `<img>` tags and links of the body file, drop the appended lines, and run
   `gh pr edit 123 --body-file body.md`.

Check the result with `gh pr view 123 --json body`: every image points at
`https://github.com/user-attachments/assets/...`, and no appended `![...]` line is left.

## Summary

The summary is a short executive summary of the commits. Write its sentences per the `technical-writing` skill
([technical-writing.md](~/.pyck/guidelines/docs/technical-writing.md)). Summarize, don't copy:

- It describes everything the commits change, and only that; one sentence may cover several commits.
- Stay on the shorter side: aim for 2 or 3 paragraphs, and add more only when the PR really needs them to be understood
  or really makes that many changes. **5 paragraphs at most.** A list counts as one paragraph; trailers do not count.
  Details reviewers might want go under `## Additional Information`.
- Do not paste logs, SHA lists or metric tables into the description. Link them.
- Where a view is shorter than prose, use one, as in [Use a view when it is shorter than
  prose](~/.pyck/guidelines/docs/technical-writing.md#use-a-view-when-it-is-shorter-than-prose).

The summary says in one line what breaks if the change goes wrong, and whether a revert undoes it: a **two-way door**,
or a **one-way door** such as a data migration, a published API, a deleted resource or an **Irreversible** commit (see
[Classification](#classification)).

Exception: a PR with a **single commit** may use that commit's message 1:1 as its summary (GitHub pre-fills the
description with it). The length limit does not apply to such a copy.

## Size

A PR is a tool for review. Shape it so a reviewer can check every changed line in one sitting, and get it merged soon:
an open PR that other work builds on is a risk, because a flaw found in it invalidates everything above it. Keep a PR
small enough to review in one sitting:

- **Commits**: aim for 5 or fewer, and 10 at most. A PR holds no merge commits (see [git: Best
  practices](~/.pyck/guidelines/docs/git.md#best-practices)).
- **Exception for defect fixes**: fixes may share a PR past the commit limit, one commit per fix, only when they protect
  the same invariant of the code (for example "a parent's stock equals the sum of its children"), so the reviewer checks
  that invariant once. The diff limit below still holds. Never group features or tasks this way: grouped features depend
  on each other, and a change to one forces a rebase of all the others.
- **Critical code**: the more fragile and important the code, the smaller the PR.
- **Diff**: aim for 200 changed lines or fewer. Over 400 lines needs a reason in the description. Over 1,000 lines is
  too large to review: split it, unless the change is mechanical (see the **Mechanical changes** bullet). Keep the
  changed files and the largest single file small too. Generated files do not count, and neither do patch files
  (`*.patch`, `*.diff`) whose source the description links. Such a patch carries a change made elsewhere, such as an
  upstream fix applied to a pinned dependency until a release contains it. The reviewer checks the linked source instead
  of every line of the patch. A patch with no source elsewhere counts as production code. Tests count, but less than
  production code.
- **Mechanical changes**: put generated code, renames, moves, formatting, dependency bumps and large deletions in their
  own PR, before or after the logic change. Such a PR may exceed the size limit. It says in its first line that it is
  mechanical and names the command that produced it, so the reviewer can repeat the command instead of reading every
  line.
- **Spread**: touch as few modules as you can, ideally one or two. A module whose only changes are its `go.mod` and
  `go.sum` does not count: a dependency bump has to touch every module that requires the dependency.
- **One kind of change**: never mix a feature and a defect fix in one PR, so the fix can be reviewed and released on its
  own.

When you split work into commits, order them so each builds on the one before: schema or storage, core logic, wiring,
UI. Each commit carries its own tests (see [testing](~/.pyck/guidelines/docs/testing.md)), so every commit builds and
passes on its own. After you rewrite a PR branch's history, prove the content did not change: note
`git rev-parse <old>^{tree}` before the rewrite and compare it with `git rev-parse HEAD^{tree}` after. Do not push if
they differ unintentionally.

If notes in the description cannot make a PR reviewable, split it. Stacking is one answer, not the only one:

| The work | Do |
| --- | --- |
| Closely related defect fixes in one area | One PR, one commit per fix, within the diff limit. |
| Fixes that need a common baseline (a refactor, a new API) | The baseline first, as its own PR or as the first commit, and reviewed before the fixes. |
| Independent changes | Separate PRs on `main`, side by side. |
| Features | One PR per feature, merged before the next feature builds on it. |
| A feature too big for one PR | Merge it in slices on `main` behind a feature toggle that is off by default ([releases: Ship a behaviour change](~/.pyck/guidelines/docs/releases.md#ship-a-behaviour-change)), each slice its own PR. Prefer this to a stack. |
| A large change whose lower layer is reviewable and mergeable on its own | A stack of at most three PRs ([Review early, merge soon](#review-early-merge-soon)), bottom reviewed and merged first. |

In a stack the first PR targets `main` and each next one targets the branch of the PR below it, so each review shows
only its own layer. A stack means a native GitHub stack (see GitHub's page About stacked pull requests), not just PRs
whose bases point at each other's branches: reviewers use GitHub's stack view, and chained bases do not show up there.
Whenever one PR is based on another PR's branch, register the stack right away with the `gh stack` extension. To stack:

1. Branch off the bottom PR's branch for each layer, and keep each layer reviewable on its own (see the limits above).
2. Register the stack:
   - new stack: `gh stack init`, then `gh stack submit`
   - existing PRs: `gh stack link <bottom> ... <top>` (PR numbers, URLs or branch names, bottom first)
3. Test each layer.
4. Mark each PR ready only when its own layer passes the [checklist](#before-you-mark-it-ready).

All branches of a stack live in the same repository; forks are not supported. Merge bottom up, for example with
`gh stack merge`. Branch protection of the bottom PR's base applies to every layer, and admin bypass is not supported
for stack merges. While a PR is in a stack its base cannot be changed; restructure with `gh stack unstack` first.

## Review early, merge soon

- Ask for review as soon as the foundation of a change exists (a refactor, a new API, the first fix), as a draft PR if
  it is not finished. A flaw found there costs one PR. A flaw found in the bottom of a 13-PR stack can invalidate the 12
  above it.
- Build at most two layers on an unreviewed PR, so a stack has at most three PRs. When you need a fourth, get the bottom
  one reviewed and merged first.
- An agent working unattended follows the same limit: it stops and waits for review instead of stacking further.
- An agent splits the work into PRs within the [size target](#size) before it writes code, and opens them one at a time.
  It does not produce a large change and split it afterwards.
- A PR with no commit, review or comment for 2 business days is stuck. The author acts: ping the reviewer, ask another
  one, or split the PR if it is too big to review. A draft is exempt for 2 weeks; after that, finish it or close it.
- Each repository decides which PRs need a human review. Bot PRs may merge without one when the change is safe enough,
  and some repositories have no reviews. That covers merges a bot such as Renovate makes itself: an agent never merges a
  PR, a bot's included, without a person's yes to that PR. The size and response-time rules apply wherever a repository
  requires review.

## Open and rebase with CI load in mind

Every pushed branch starts a full CI run ([ci: Cost of a push](~/.pyck/guidelines/docs/ci.md#cost-of-a-push)).

- Open a PR when it is ready, not with a batch of others. After unattended work, open the PRs one at a time over the
  day, or group them per [Size](#size).
- Rebase a PR when it has an approving review and is about to merge, or when it conflicts. Do not rebase a stack after
  every change on `main`.

## Before you mark it ready

Run the checks, fix what fails, and run them again until all pass:

- The title follows [Title](#title).
- Every instruction comment of the template is removed, and the description follows [Description
  structure](#description-structure) (including the trailers).
- The summary follows [Summary](#summary).
- A change to anything a user sees has at least one screenshot, per [Screenshots](#screenshots).
- The changes are tested and the tests they require are added or updated.
- No condition of the [Definition of done](#definition-of-done) is known to be open.

## Definition of done

A change is done, and may merge, when each condition holds. Each links to the doc that owns it.

- **Acceptance criteria.** Every criterion of the linked issue is met, and the PR or a commit shows the evidence for
  each ([issues: Acceptance Criteria](~/.pyck/guidelines/docs/issues.md#acceptance-criteria)). A trivial change without
  an issue states its intent in the commit.
- **Tests.** The change has the tests that [testing](~/.pyck/guidelines/docs/testing.md) requires, and they pass.
- **Docs.** Every README, doc comment and doc under `docs/` that the change made stale is fixed in the same change (see
  the change lifecycle in the org rules in the repository's `AGENTS.md`).
- **Review.** A review against [code-review](~/.pyck/guidelines/docs/code-review.md) is finished, and no finding in its
  Act on group is open.
- **CI.** Every required check is green ([ci: Required checks](~/.pyck/guidelines/docs/ci.md#required-checks)).
- **ADR.** A decision that [adrs](~/.pyck/guidelines/docs/adrs.md#write-an-adr-for-a-hard-to-reverse-choice) says to
  record has its ADR.
- **Telemetry.** New instrumentation is verified as described in [observability: Verify the
  telemetry](~/.pyck/guidelines/docs/observability.md#verify-the-telemetry).

## Classification

Every commit is exactly one kind: **defect fix**, **feature** or **task**, the same three kinds as issues (a PR may hold
several commits, so it may hold several kinds, but never a feature together with a defect fix: see [Size](#size)). Two
more properties are judged per commit:

- **Breaking**: the commit breaks the public API. A `BREAKING CHANGE:` footer line marks it (see [git:
  Footer](~/.pyck/guidelines/docs/git.md#footer)). An internal change is never breaking ([deprecation: internal and
  external breaks](~/.pyck/guidelines/docs/deprecation.md#tell-an-internal-break-from-an-external-one)).
- **Irreversible**: a revert cannot undo it. It deletes or rewrites data, removes infrastructure, or has an effect
  outside the system.

Classification is automated, so the PR has no classification checkboxes. The kind of a commit matches the type of the
issue it links.

## Guideline check

The org's automated PR review checks these rules on repos that opt in, together with the commit messages against
[git](~/.pyck/guidelines/docs/git.md) and the commits' kinds against [Classification](#classification). Text inside code
blocks is ignored. Each finding links to the section of this guideline that defines its rule. A blocking finding
requests changes and sets a label, unless the repo makes every review advice. The thresholds are the numbers in this
guideline.
