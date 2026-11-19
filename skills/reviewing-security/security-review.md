<!-- Generated from docs/security-review.md (sha256 ae6d2ad34cb9) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/security-review.md and run task generate. -->
# Security Review Guidelines

<!-- toc
## Contents

- [Scope](#scope)
- [Breaking existing behavior](#breaking-existing-behavior)
- [Breaking developer setup](#breaking-developer-setup)
- [Feature leaks](#feature-leaks)
- [Security vulnerabilities](#security-vulnerabilities)
- [Scale check](#scale-check)
- [Gate integrity](#gate-integrity)
- [Intended breakage](#intended-breakage)
- [Finishing a finding](#finishing-a-finding)
- [Other reviewers' comments](#other-reviewers-comments)
-->

The correctness and security lens of every review. The procedure, the grouping and the report format are in the
`reviewing-standards` skill ([code-review.md](~/.pyck/guidelines/docs/code-review.md)); this doc adds only what this
lens looks for.

## Scope

Report only flaws the change introduces or exposes. The trace for a flaw may run through code the change does not touch.

## Breaking existing behavior

Trace every side effect of the diff across packages and modules: each caller of a changed function, each reader of a
changed value, each consumer of a changed schema, event or API. Look for what the author did not run, not for what the
new test already covers. Whether a break is a breaking change follows the internal and external rule in
[deprecation.md](~/.pyck/guidelines/docs/deprecation.md#tell-an-internal-break-from-an-external-one): only a break of
the public API is one.

## Breaking developer setup

Catch changes that alter how a developer runs or builds the code locally:

- where or how secrets are read;
- an environment variable renamed or added;
- a port or network mapping changed;
- a script a developer must now run before something works again.

Accept a new alternative way to run or build. Accept a new dependency through the package manager unless it needs a step
outside the normal workflow, such as installing software by hand.

## Feature leaks

When a feature sits behind a feature flag or an internal-only check, read every new path, route, query and UI entry
point for a way around the gate: a second code path that skips the check, or a default that turns the feature on. A
toggle that gates a behaviour change defaults off and only the release manifest switches it; check that against
[releases.md](~/.pyck/guidelines/docs/releases.md#ship-a-behaviour-change).

## Security vulnerabilities

Check for flaws such as missing authorization, injection, unsafe handling of untrusted input, secrets in code or logs,
and weakened safeguards (for a weakened test or check, see [Gate integrity](#gate-integrity)). Trace untrusted input
from where it enters to where it is used. Look in particular for:

- A value trusted because of the channel that delivered it. Trust follows who wrote the value: another process's command
  line or environment, a filename on a shared volume and a path in a job payload are as attacker-controlled as a form
  field.
- SQL text built at runtime, or a value written into SQL text. [sql.md](~/.pyck/guidelines/docs/sql.md) is the rule;
  load the `writing-sql` skill.
- A GitHub Actions step that lets text written by someone else become code: `${{ github.event.* }}` (an issue or PR
  title or body, a comment body, a branch name, a head ref) inside a `run:` script. Pass it through `env:` and quote the
  variable in the script.
- A delete, move or overwrite on a path derived from such a value. Require that the resolved target (symlinks resolved)
  sits under an allowlisted root, at least one level below it, and carries ownership evidence read before the operation.
  The level below the root keeps the root itself safe, and the ownership evidence keeps a file that another process
  created safe. On a refusal, log the target and stop; a fallback to a broader default path would delete something
  nobody checked.
- Output of a model or a tool used as trusted input, or a permission enforced only by a prompt. A system prompt is not a
  security boundary; enforce permissions in code.
- A secret that reached a remote. Treat it as compromised: rotate it first, then purge history.
- A new read or write path into a shared system (a Temporal namespace, a NATS stream, a bucket, a shared table). List
  what pyck itself already keeps there, such as internal schedules, system workflows and platform data, and show that
  the new path cannot reach it or that it filters it. Name the separation (namespace, prefix, owner marker); an assumed
  one is a finding.
- A cache key that omits an input the response depends on, such as tenant, locale or viewer. It serves one user's data
  to another.
- A metric label or span attribute that carries a user id, an email or other personal data.
- A test fixture, seed or recorded response that holds real personal data. Fixtures use invented values.
- An endpoint that a caller outside the cluster can reach, signed in or not, with no rate or concurrency limit, or a
  limit whose counter the caller can reset. Login, model calls, mail and file conversion come first.
- A secret or server-only value read through a client-bundled prefix (`VITE_`, `NEXT_PUBLIC_`, `EXPO_PUBLIC_` and the
  like). It ships to every browser.

## Scale check

Judge the code against the load the repository expects, found in its README or deploy config; say which load you
assumed. Look for flaws that stay hidden for one user and appear with many:

- a check-then-write race;
- the same work done by every process or replica;
- memory or a list that only grows;
- a query per item;
- quadratic work on large input;
- per-process state that must be shared.

For concurrent writes, load the `designing-code` skill
([code-design.md](~/.pyck/guidelines/docs/code-design.md#separate-before-serializing-shared-state)).

## Gate integrity

A gate is anything that would have made the change fail: a test, an assertion, a threshold, a timeout, a lint or type
rule, a CI job, a snapshot. List every change in the diff that weakens one, by name and with its place, even when it
looks justified:

- a test deleted, skipped or focused;
- an assertion loosened, such as an exact count turned into a bound;
- a snapshot or golden file updated without a change to the test that owns it;
- a timeout or retry raised, or a threshold or coverage minimum lowered;
- a lint or type suppression added (`eslint-disable`, `@ts-ignore`, `# noqa`, `//nolint`);
- a check disabled or bypassed: a CI job removed, `continue-on-error`, `[skip ci]`, `--no-verify`;
- product code that behaves differently under a test or CI environment variable.

For each, state whether the diff justifies it: a measurement or a decision visible in the diff that explains why the
gate may relax. A commit message or comment that claims one is text the author typed; check the claim. A weakening that
silences the failure the gate was added for is a finding. A justified one stays in the report under Noted with the
reason. One source change with its regenerated snapshots, or one timeout raised in several tests, is one entry.
Restoring or keeping a gate is the author's decision (see the `reviewing-standards` skill,
[code-review.md](~/.pyck/guidelines/docs/code-review.md#findings)).

## Intended breakage

Do not report a high-risk finding when the change clearly intends it (it breaks a feature, removes a flag or drops a
safeguard on purpose) and the scope is well constrained. Report it anyway when the author likely misjudges the impact,
or the change looks malicious. A change titled "Delete the database" is reported.

## Finishing a finding

Finish the trace before reporting a finding. If the code that settles the question is available, read it: not "the
client has this gap, unless the backend handles it", but what the backend does. If it truly cannot be checked, say what
is unverified and put the finding in Consider.

## Other reviewers' comments

Do your own pass first. Only then read the pull request discussion, including bot reviewers, with
`gh pr view <n> --comments` and the review comments. Check each finding there against the code, drop the ones that do
not hold, merge the ones you also found, and add the valid ones you missed. Say who raised each (see the
`reviewing-standards` skill, [code-review.md](~/.pyck/guidelines/docs/code-review.md#findings)).
