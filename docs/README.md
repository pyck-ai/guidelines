---
access: public
---
# Engineering guidelines

The engineering rules of the pyck-ai organization for commits, issues, pull requests, READMEs, code, reviews, CI, releases and Temporal workflows. They are written for the people and coding agents who work in pyck-ai repositories, and anyone may read them. The whole `docs/` folder is public, so the pages name no internal system, customer or person.

## Commits, issues and pull requests

- [Git](./git.md): commit messages and branch names.
- [Issues](./issues.md): how to write, classify and triage an issue.
- [Pull requests](./pull-requests.md): how to write and open a pull request.
- [Code review](./code-review.md): the review procedure and the standards lens.
- [Security review](./security-review.md): the correctness and security lens of a review.
- [Quality review](./quality-review.md): the code quality lens of a review.

## Writing and documenting

- [Technical writing](./technical-writing.md): the rules for the sentences of docs, issues, pull requests and commit messages.
- [README](./readme.md): the layout every repository README follows.
- [ADRs](./adrs.md): when to write an architecture decision record, how to name and lay it out, and how a later one supersedes it.
- [Publishing docs](./publishing-docs.md): the public and internal docs layout, and the criteria for what a repository may publish.
- [Sources](./sources.md): where rules, text and files come from.

## Code

- [Code design](./code-design.md): the rules for the shape of code, from smallest change to scaffold first.
- [Changing code](./changing-code.md): fixing root causes and deleting old APIs.
- [Testing](./testing.md): what a test asserts and which tests to reject.
- [SQL](./sql.md): the rules for SQL text, bind parameters, identifiers and stored functions.
- [Observability](./observability.md): the rules for logs, metrics, traces and alerts.
- [Dependencies](./dependencies.md): how a dependency is added, updated, removed and vetted, and how external providers are wrapped.

## CI, releases and deprecation

- [CI](./ci.md): the pipeline groups, gate jobs and required checks.
- [CI runners](./ci-runners.md): where a job runs, which size class it takes and what differs on the org's runner pools.
- [Releases](./releases.md): Component Versions and Platform Releases, SemVer bumps, hotfixes, feature toggles, deploy and rollback.
- [Deprecation](./deprecation.md): how an API, a contract, an SDK or a client that outside consumers use is deprecated, changed and removed.

## Temporal workflows

- [Workflows](./workflows.md): what to decide before you write a workflow whose steps survive a retry, a lagging read and a concurrent run.
- [Workflow modeling](./workflow-modeling.md): the BPMN model.
- [Workflow screens](./workflow-screens.md): screens and generated documents.
- [Workflow activities](./workflow-activities.md): the activity patterns.
- [Workflow runs](./workflow-runs.md): the rules for a run, from start to end.
- [Workflow repos](./workflow-repos.md): the workflow folder and repository layout.
- [Workflow testing](./workflow-testing.md): which test catches which workflow risk.
- [Workflow review](./workflow-review.md): what a reviewer of a workflow change checks that no tool can.
