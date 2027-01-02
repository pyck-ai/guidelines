<!-- Generated from docs/ci-runners.md (sha256 759803761b9a) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/ci-runners.md and run task generate. -->
# CI runner placement guidelines

<!-- toc
## Contents

- [Run every job on the org pools](#run-every-job-on-the-org-pools)
- [Request a runner with labels](#request-a-runner-with-labels)
- [Choose the class](#choose-the-class)
- [Know what differs on the pools](#know-what-differs-on-the-pools)
- [Example](#example)
-->

Where a GitHub Actions job of a pyck-ai repository runs: which runner pool, which size class, and what differs on the
org's pools from a GitHub-hosted runner. The pipeline structure (groups, gate jobs, required checks) is in
[ci.md](~/.pyck/guidelines/docs/ci.md). The pool labels and sizes are written as placeholders here; the org's runner
documentation lists the current values.

## Run every job on the org pools

Every job runs on the org's runner pools. A job runs on a GitHub-hosted runner (`ubuntu-latest` and so on) only when it
needs what the pools cannot give: macOS, Windows or a GPU. State which in a comment next to `runs-on`.

These are not reasons:

- "It needs Docker." The pools have rootless podman ([below](#know-what-differs-on-the-pools)).
- "It needs node, go or task." Use the setup actions, except `actions/setup-python`
  ([below](#know-what-differs-on-the-pools)).
- "It waits for a runner." The smallest class keeps warm runners.
- "It is a break-glass path." If the pools break, change `runs-on` by hand in a pull request.

## Request a runner with labels

Write `runs-on: [<pool labels>, <class>]` and add the capability labels the job relies on.

- The pool labels belong to the organization that owns the repository. A repository whose organization has no live pool
  yet stays on its current runner until it has.
- Never write `self-hosted` or the name of a pool.
- A capability label exists for container work (docker, podman, compose, testcontainers) and for image builds. Request
  one only when the job needs it.
- Labels for extra disk or CPU exist on the large class only. Request them only when the job needs them.
- The labels of a pool cannot change after the pool is created (an ARC limitation). A label that no pool has needs a new
  pool, so ask platform first.

## Choose the class

Cheap jobs go to the small class, expensive jobs to the large class, all others to the default class. When unsure, use
the default class.

| Class | For | Warm runners |
| --- | --- | --- |
| small | Gates (`*-success`), resolve and discover jobs, dispatch triggers, GitHub API scripts, checks and linters that finish in about a minute, deploy jobs that only wait | yes |
| default | The default: compiles, lint, tests, image builds, anything not clearly cheap or expensive | yes |
| large | Jobs that need more CPU or memory than the default class gives, or build for many minutes (an arm64 image leg of a large build) | no |

- The platform team owns the CPU, memory and runner counts of each class.
- The large class has no warm runners, so a large job first waits for a VM to start. Do not put a latency-sensitive gate
  there.
- When the pools compete for capacity, the small class wins, then the large class, then the default class. A running job
  is never preempted.

## Know what differs on the pools

The runner image runs unprivileged.

- **Docker** is rootless podman behind `$DOCKER_HOST`. Before the first docker command in a job that does not run in a
  container, wait for podman with the runner image's init helper.
- **Image builds with `docker build` or buildx** need no buildx setup in a job without `container:`. The default builder
  loads the image into podman, so wait for podman first, as above. A job that sets its own `DOCKER_CONFIG`,
  `BUILDX_CONFIG` or `BUILDX_BUILDER` loses this builder. Such a job creates its own with
  `docker buildx create --name ci --driver remote --driver-opt default-load=true "$BUILDKIT_HOST"` and sets
  `BUILDX_BUILDER=ci`. Do not create a `docker-container` builder: it cannot start on rootless podman. A job container
  does not have the default builder, so build images in a job without `container:`.
- **No `--privileged`.**
- **Bridge networks** work on the current pools. No run has proven compose on a bridge network yet; if it fails, use the
  host network.
- **Testcontainers:** the runner switches the Ryuk container off. A job with `container:` must set
  `TESTCONTAINERS_RYUK_DISABLED: "true"` itself.
- **`CGO_ENABLED=0`** is set in the image. Set `CGO_ENABLED: "1"` for `go test -race`.
- **`node` is bun.** Use `actions/setup-node` for npm and npx tools.
- **No `actions/setup-python`.** It downloads Pythons built for GitHub's Ubuntu images and fails on the pools ("Version
  3.11 was not found in the local cache"). Use the image's Python, which uv manages.
- **Docker container actions** (`runs.using: docker` in the action's `action.yml`) should work on the current pools, but
  no run has proven it yet. An action image that does not run as root may be unable to write the workspace. If an action
  fails, run the tool it wraps in a `run:` step, for example `bunx commitlint` instead of
  `wagoid/commitlint-github-action`.
- **Job containers** (`container:` on a job):
  - Steps run as the container's user: the image's `USER` (root when the image sets none), or the `--user` in the
    container's `options`. That user is mapped to the runner user, so a non-root image can check out and write the
    workspace as it is. If checkout still fails with `EACCES` on `/__w`, or the image's uid is above 65536, set
    `options: --user root` under `container:`. Service containers and container actions are not mapped this way.
  - Only root can install packages in a step (`apk add` fails with "Permission denied" for any other user). Prefer an
    image that already has the tools ([No downloads in CI](~/.pyck/guidelines/docs/ci.md#no-downloads-in-ci)).
  - A local action (`uses: ./path/to/action`) checked out inside the job container should work on the current pools, but
    no run has proven it yet. If it fails with "Can't find 'action.yml'", call the action's script in a `run:` step with
    the `INPUT_*` variables its `action.yml` sets.
- **ghcr.io answers HTTP 403 for an image that does not exist**, the same as for a private one. Before adding a registry
  login for a failed pull, check that the image exists:
  `gh api --paginate 'orgs/<org>/packages?package_type=container&per_page=100'`.
- **Reusable workflows in pyck-ai/github-actions:**
  - `.github/workflows/build-image.yml`: the input `runs-on` sets the build legs (default: the default class with the
    build capability). A caller with expensive builds passes the large class and the build capability as a JSON array.
    The discover, publish and gate jobs run on the input `light-runs-on` (default: the small class).
  - The reusable tidy workflows run on the small class.
- **actionlint** flags unknown labels. Add `.github/actionlint.yaml` that lists every label you use in `runs-on`:

  ```yaml
  self-hosted-runner:
    labels: [<pool labels>, <class>, <capability>]
  ```

## Example

A small gate, a default-class test job that uses docker, and a build that asks for the large class:

```yaml
jobs:
  test:
    runs-on: [<pool labels>, <default class>, <container capability>]
    steps:
      - uses: actions/checkout@<sha>
      - run: task test
  build:
    uses: pyck-ai/github-actions/.github/workflows/build-image.yml@<sha>
    with:
      runs-on: '["<pool label>","<large class>","<build capability>"]'
  ci-success:
    needs: [test, build]
    if: always()
    runs-on: [<pool labels>, <small class>]
    steps:
      - uses: pyck-ai/github-actions/gate@<sha>
        with:
          needs: ${{ toJSON(needs) }}
```
