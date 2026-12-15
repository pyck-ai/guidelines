<!-- Generated from docs/ci.md (sha256 d2e819c6e65d) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/ci.md and run task generate. -->
# CI guidelines

<!-- toc
## Contents

- [Taskfile and workflows](#taskfile-and-workflows)
- [Groups](#groups)
- [Gate jobs](#gate-jobs)
- [Filters](#filters)
- [Cost of a push](#cost-of-a-push)
- [Required checks](#required-checks)
- [Thresholds](#thresholds)
- [Job timeouts](#job-timeouts)
- [No downloads in CI](#no-downloads-in-ci)
- [Adding a gated workflow](#adding-a-gated-workflow)
- [Examples](#examples)
-->

How a pyck-ai repository organizes its CI pipeline and which checks a pull request must pass.

## Taskfile and workflows

- A repository exposes its checks as `task ci`, the one command its CI runs, and, if it generates files,
  `task generate`. Further tasks are internal steps of those two.
- A workflow is a thin consumer: it checks out, sets up tools and runs a task or calls actions. Logic lives in the
  Taskfile, so everything CI does also runs locally. An action may add GitHub-side extras (run summary, annotations,
  handing artifacts between jobs) but makes no decisions.
- The same holds for a scheduled, bot or agent workflow: each step it runs is a `task` you can run locally, so you can
  reproduce a bad run before you change the workflow.
- One tool, one job. The Taskfile owns how to build; a release tool only releases what the build produced. A build
  pushes images by digest; the release step applies tags.
- Put shared automation in a reusable composite action in pyck-ai/github-actions, adopted with a `uses:` step.

## Groups

A group is one Taskfile task, one GitHub workflow and one gate job. There are three groups.

- **`ci`**: checks only (lint, format, test, compile check). It produces nothing that is kept and needs no registry.
  Every repository has it. `task ci` locally runs the same as the ci workflow, so a green local run predicts a green
  pull request.
- **`build`**: produces and publishes artifacts. It builds container images from `docker-bake.hcl`; the name is generic
  on purpose, so binaries or packages fit too.
  - `task build` builds every target in one bake and pushes nothing; `task build TARGET=<bake target>` builds one.
  - In CI the reusable workflow runs one leg (a CI job) per target, each on its own runner, each running
    `task build TARGET=<target>` with the push settings added by the workflow, and then publishes.
  - Locally run one bake, not several: several share CPU and cache and are slower than one bake, which already builds in
    parallel.
- **`deploy`**: rolls an artifact out to a shared development environment (pyck repositories only). The pre-release
  environment and production change only through the release manifest
  ([releases.md](~/.pyck/guidelines/docs/releases.md#deploy-and-roll-back)).
  - Make it a job in the build workflow, after `build-success`, that waits for the deployment to finish. A separate
    workflow cannot work: GitHub cannot make one workflow wait for another on the same commit, and `workflow_run` runs
    against the default branch, so its check would not show on the pull request.
  - It does not wait for `ci-success`: a lint error does not stop a branch deploy.
  - `task deploy` locally builds, pushes and starts the deployment with the developer's own credentials.

## Gate jobs

Each group ends in a gate job named `<group>-success`: `ci-success`, `build-success`, `deploy-success`.

- Put the gate in the repository's **own** workflow file, never inside a reusable workflow: a job in a reusable workflow
  reports as `<caller job> / <job>`, which breaks the name a ruleset requires.
- The gate `needs` every job of its group and runs `if: always()`, so it reports even when a job before it failed.
- The gate fails when any of those jobs failed or was cancelled. A skipped job passes, because some jobs skip by design.
- Run the shared action `pyck-ai/github-actions/gate` for the logic; do not rewrite it in a workflow.
- Give each group its own name, never one `success` everywhere: a required check matches by name and app only, and every
  workflow reports as the GitHub Actions app, so two workflows with a `success` job in one repository would satisfy the
  same requirement.

## Filters

Leave `paths` and `branches` filters off the `pull_request` trigger of a workflow with a gate. A required check that
never reports blocks the pull request forever. Its `push` trigger may filter `branches` to the default branch and
`release/**`: every pull request still reports the gate through `pull_request`, and commits that land on a protected
branch run CI once.

## Cost of a push

Every push to a branch starts the workflows that trigger on it, and a rebase of a stack pushes every branch at once. In
a large monorepo one branch push can start dozens of jobs, and the rebase of a 13-branch stack starts hundreds. To count
the jobs of a run in another repository, run `gh api repos/<owner>/<repo>/actions/runs/<id>/jobs --jq .total_count`. How
this shapes PRs is in [pull-requests: Open and rebase with CI load in
mind](~/.pyck/guidelines/docs/pull-requests.md#open-and-rebase-with-ci-load-in-mind).

## Required checks

- `ci-success` is required by an org ruleset for every repository with the custom property `rulesets=backend`. The
  ruleset targets the default branch and `release/*` (the hotfix branches of
  [releases.md](~/.pyck/guidelines/docs/releases.md#hotfix-a-released-version)), takes the check from the GitHub Actions
  app and does not require the branch to be up to date.
- `build-success` and `deploy-success` are required by each repository's own ruleset, because only some repositories
  have them.

## Thresholds

Applies when a check enforces a number, such as a coverage minimum, a bundle size or a warning count.

- Name the command that produces the number and the reason for the threshold, in the Taskfile or next to it. A number
  without a command is a wish, and a threshold without a reason gets deleted by the next person it blocks.
- When no target exists yet, record today's value in the repository and fail the check when the value gets worse by more
  than a small tolerance, such as 0.5%, so an unrelated file that moves the number does not fail the build. When the
  value improves, the author of the change updates the recorded value in the same PR. A target of 80% on a codebase at
  62% gives a build that stays red until people learn to ignore it.

## Job timeouts

Every job sets `timeout-minutes`. Without it GitHub waits 360 minutes, and a hung job holds its runner, and with it a
slot of the runner pool, that long.

- Set it to twice the job's slowest successful run of the last two weeks, rounded up to a multiple of 5, at least 10 and
  at most 60. A single slow run is often several times the job's p95 (an arm64 image build is one example), so a value
  from the p95 kills runs that would have passed.
- A new job without runs starts at 30 and gets its value from its own runs later.
- A job that needs more than 60 says why in a comment next to the value.
- A job that calls a reusable workflow (`uses:` on the job) sets no timeout; the jobs of the reusable workflow set their
  own.
- ghalint enforces that every job has a value, together with its other policies (permissions, pinned actions,
  `persist-credentials: false`, no `secrets: inherit`). Run it as a `ghalint` task in `task ci` and as a job of the `ci`
  group that runs `task ghalint`. The org's runner image has it on PATH, so the job downloads nothing.

To find a job's slowest successful run:
`gh run list -R <owner>/<repo> -w <workflow> -L 50 --json databaseId -q '.[].databaseId'`, then for each run
`gh api repos/<owner>/<repo>/actions/runs/<id>/jobs --jq '.jobs[] | select(.conclusion == "success") | [.name, ((.completed_at | fromdate) - (.started_at | fromdate)) / 60] | @tsv'`.

## No downloads in CI

A job downloads no tool at run time. Put the tool into the runner image (pyck-ai/baseimages all-in-one) and use the
version on PATH: a download on every run is slow, fails when the host is down or rate limited, and runs code nobody
reviewed with the job's permissions.

- [`scripts/check-ci-downloads.sh`](~/.pyck/guidelines/scripts/check-ci-downloads.sh) fails on a workflow line that has
  `curl` or `wget` and a remote `http(s)://` URL, also `curl ... | bash`; loopback URLs pass. It scans
  `.github/workflows/*.yml` and `*.yaml`.
- A real exception carries a marker with a reason on the same line: `# ci-download-ok: <reason>`. A marker without a
  reason fails. There is no allowlist of hosts, so a reviewer sees each exception in the diff.
- In a pull request the check reports only lines the change adds (`--base`), so a repository with old downloads can turn
  it on at once and remove them later. Without `--base` it scans everything; `--help` has the rest.
- A repository runs it as a task of `task ci`: check out this repository next to it in the workflow and point the task
  at the checkout, the way [`ci.yml`](~/.pyck/guidelines/.github/workflows/ci.yml) of this repository does for
  pyck-ai/.github.

```yaml
# Taskfile.yml
tasks:
  ci-downloads:
    desc: Fail when a change adds a run-time download to a workflow
    cmds:
      - sh {{.GUIDELINES_DIR}}/scripts/check-ci-downloads.sh {{if .BASE}}--base {{.BASE}}{{end}}
```

```yaml
# the job that runs `task ci-downloads`, pull_request only
      - uses: actions/checkout@<sha>
        with:
          fetch-depth: 0 # the merge base with the base branch
          persist-credentials: false
      - uses: actions/checkout@<sha>
        with:
          repository: pyck-ai/guidelines
          ref: <sha of a guidelines commit>
          path: .pyck-guidelines
          persist-credentials: false
      - run: task ci-downloads
        env:
          GUIDELINES_DIR: .pyck-guidelines
          BASE: origin/${{ github.base_ref }}
```

On a developer machine `GUIDELINES_DIR` is the local install of this repository (its `setup.sh` prints the path) and
`BASE` is empty, which scans every line.

## Adding a gated workflow

1. Put the workflow in the repository's own workflow file, one per group.
2. Add the gate job as described in [Gate jobs](#gate-jobs), named `<group>-success`. Give every job a `timeout-minutes`
   (see [Job timeouts](#job-timeouts)).
3. Leave filters off the `pull_request` trigger (see [Filters](#filters)).
4. Add the check to the ruleset (see [Required checks](#required-checks)).
5. Open a pull request and confirm the check reports under exactly that name (`gh pr checks <n>`) before relying on the
   ruleset: a required check whose name never reports blocks the pull request.

## Examples

The examples write the runner labels as placeholders (`<pool labels>` and a size class);
[ci-runners.md](~/.pyck/guidelines/docs/ci-runners.md) owns the rules for where a job runs. A minimal `ci.yml`: one job
running `task ci`, then the gate.

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main, 'release/**']
jobs:
  ci:
    runs-on: [<pool labels>, <default class>]
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@<sha>
      - run: task ci
  ci-success:
    needs: [ci]
    if: always()
    runs-on: [<pool labels>, <small class>]
    timeout-minutes: 10
    steps:
      - uses: pyck-ai/github-actions/gate@<sha>
        with:
          needs: ${{ toJSON(needs) }}
```

`pull_request` has no filters, so every pull request reports the gate. `push` covers only `main` and `release/**`, so a
push to a pull request's branch starts one run, not two, and a merge runs CI once on the branch it lands on. That run
also writes the caches new pull requests restore: a cache written by a `pull_request` run belongs to its merge ref and
no other pull request can read it.

A repository with parallel ci jobs runs one Taskfile task per job, and the gate needs all of them. `task ci` still runs
every step in sequence locally.

```yaml
jobs:
  lint:
    runs-on: [<pool labels>, <default class>]
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@<sha>
      - run: task lint
  test:
    runs-on: [<pool labels>, <default class>]
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@<sha>
      - run: task test
  ci-success:
    needs: [lint, test]
    if: always()
    runs-on: [<pool labels>, <small class>]
    timeout-minutes: 10
    steps:
      - uses: pyck-ai/github-actions/gate@<sha>
        with:
          needs: ${{ toJSON(needs) }}
```

A build workflow calls the reusable workflow, then gates it.

```yaml
jobs:
  build:
    uses: pyck-ai/github-actions/.github/workflows/build-image.yml@<sha>
  build-success:
    needs: [build]
    if: always()
    runs-on: [<pool labels>, <small class>]
    timeout-minutes: 10
    steps:
      - uses: pyck-ai/github-actions/gate@<sha>
        with:
          needs: ${{ toJSON(needs) }}
```

The Taskfile tasks behind them:

```yaml
version: '3'

tasks:
  ci:
    desc: Run every check; CI runs this
    cmds:
      - task: lint
      - task: test
  build:
    desc: Build every bake target without pushing; TARGET=<name> builds one
    cmds:
      - docker buildx bake {{.TARGET}} {{.CLI_ARGS}}
```

CI appends the push settings after `--`: `task build TARGET=<target> BUILDER=<builder> -- <push settings>`. The full
contract of the `build` task (`TARGET`, `BUILDER`, `CLI_ARGS`, no local-only flags under `CI=true`) is in the header of
`build-image.yml`.
