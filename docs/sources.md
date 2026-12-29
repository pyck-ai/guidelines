---
public: true
---
# Sources

Where the rules, text and files of this repository come from. Adapted work names the
commit it was taken from; evidence quotes the sentence a rule rests on and the date it
was read. A source that later changes its wording does not change a rule here; a change
here is a reviewed pull request.

## Adapted work

Some guideline docs adapt rules from open source projects. The sources are not vendored: each rule is reworded for pyck-ai. Links name a commit where one is known, so the text they point to does not change. Where no commit is given, the link follows the default branch.

| Project | Author | Commit | Licence | Licence file |
| --- | --- | --- | --- | --- |
| [cursor/plugins](https://github.com/cursor/plugins) | poteto (pstack) and the Cursor team (cursor-team-kit, thermos, agent-compatibility) | `ddf824a` | MIT | |
| [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) | Anthropic | `a0b04d9` | Apache-2.0 | |
| [raroque/vibe-security-skill](https://github.com/raroque/vibe-security-skill) | Chris Raroque | `850938f` | MIT | |
| [garrytan/gstack](https://github.com/garrytan/gstack) | Garry Tan | `6237994` | MIT | |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | Dietrich Gebert | `09c434a` | MIT | |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Addy Osmani | `aeac41d` | MIT | |
| [mattpocock/skills](https://github.com/mattpocock/skills) | Matt Pocock | `5beb35b` | MIT | |
| [humanlayer/skills](https://github.com/humanlayer/skills) | Dex Horthy | branch `main` | MIT | |

What each project supplies:

- **cursor/plugins**:
  - `pstack`, the principles and the `technical-writing` skill (author Lauren Tan): <https://github.com/cursor/plugins/tree/ddf824a/pstack>
  - `cursor-team-kit`, the `make-pr-easy-to-review` skill: <https://github.com/cursor/plugins/tree/ddf824a/cursor-team-kit>
  - `thermos`, the thermo-nuclear review skills: <https://github.com/cursor/plugins/tree/ddf824a/thermos>
  - `agent-compatibility`, the `check-agent-compatibility` skill: <https://github.com/cursor/plugins/tree/ddf824a/agent-compatibility>
- **anthropics/claude-plugins-official**: ideas only; no text is copied.
  - The `security-guidance` plugin: <https://github.com/anthropics/claude-plugins-official/tree/a0b04d9/plugins/security-guidance>
  - The `code-review` plugin: <https://github.com/anthropics/claude-plugins-official/tree/a0b04d9/plugins/code-review>
- **raroque/vibe-security-skill**: ideas only; no text is copied.
  - The `vibe-security` skill: <https://github.com/raroque/vibe-security-skill/tree/850938f/vibe-security>
- **garrytan/gstack** (gstack):
  - The `review`, `document-release`, `document-generate` and `land-and-deploy` skills.
  - The `devex-review` and `plan-devex-review` skills.
  - The `canary` skill.
- **DietrichGebert/ponytail** (ponytail):
  - The `ponytail` skill.
  - The `ponytail-review` skill.
  - The `ponytail-debt` skill.
- **addyosmani/agent-skills**:
  - The `deprecation-and-migration`, `api-and-interface-design`, `code-review-and-quality`, `security-and-hardening`, `documentation-and-adrs`, `incremental-implementation`, `constraint-driven-development`, `spec-driven-development`, `observability-and-instrumentation`, `performance-optimization` and `shipping-and-launch` skills: <https://github.com/addyosmani/agent-skills/tree/aeac41d/skills>
- **mattpocock/skills**:
  - The `pr` skill.
  - The `domain-modeling` skill: <https://github.com/mattpocock/skills/tree/5beb35b/skills/engineering/domain-modeling>
- **humanlayer/skills**:
  - The `show-me` skill: <https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md>
  - The `design-control-loop` skill: <https://github.com/humanlayer/skills/blob/main/plugins/design-control-loop/skills/design-control-loop/SKILL.md>
  - The `improve-claude-md` skill: <https://github.com/humanlayer/skills/blob/main/plugins/improve-claude-md/skills/improve-claude-md/SKILL.md>
  - The `narrow-react-prop-types` skill: <https://github.com/humanlayer/skills/blob/main/plugins/narrow-react-prop-types/skills/narrow-react-prop-types/SKILL.md>

### [templates/AGENTS.md](../templates/AGENTS.md)

- The no-snippets and action-first rules in the comments: the `improve-claude-md` skill (humanlayer/skills, `main`).

### [docs/code-design.md](./code-design.md)

- Several rules: pstack principles (Cursor plugins, `ddf824a`).
- The reuse ladder, the never-cut list and the `shortcut:` comment: the `ponytail` skill (ponytail, `09c434a`).
- The idempotency key steps: the `api-and-interface-design` skill (addyosmani/agent-skills, `aeac41d`).
- The one-way module dependencies: the `spec-driven-development` skill (addyosmani/agent-skills, `aeac41d`).
- The domain term rule: the `domain-modeling` skill (mattpocock/skills, `5beb35b`).
- The optionality rule: the `narrow-react-prop-types` skill (humanlayer/skills, `main`).
- The TypeScript brand rule and example: the `typescript-best-practices` skill (Cursor plugins `pstack`, `ddf824a`).
- The error rule: the error contract of the `plan-devex-review` skill (gstack, `6237994`). Ideas only.

### [docs/changing-code.md](./changing-code.md)

- Several rules: pstack principles (Cursor plugins, `ddf824a`).
- The additive schema phases: the `deprecation-and-migration` skill (addyosmani/agent-skills, `aeac41d`).

### [docs/testing.md](./testing.md)

- Several rules: pstack principles (Cursor plugins, `ddf824a`).
- The check the tests cannot bend: the `constraint-driven-development` skill (addyosmani/agent-skills, `aeac41d`).

### [docs/code-review.md](./code-review.md)

- The certainty rules and the docs check: the `review` and `document-release` skills (gstack, `6237994`).
- The numbered findings, the "If we skip it" line and the marked-shortcut rule: the `ponytail-review` and `ponytail-debt` skills (ponytail, `09c434a`).
- The mutation check and the dependency upgrade checks: the `code-review-and-quality` skill (addyosmani/agent-skills, `aeac41d`).
- The rule to drop findings on untouched lines and findings that CI already reports: the `code-review` plugin (anthropics/claude-plugins-official, `a0b04d9`). Ideas only.

### [docs/security-review.md](./security-review.md)

- The review lens: the thermo-nuclear review skills (Cursor plugins `thermos`, `ddf824a`).
- The GitHub Actions script injection point: the `security-guidance` plugin (anthropics/claude-plugins-official, `a0b04d9`). Ideas only.
- The rate limit and client-bundled prefix points: the `vibe-security` skill (raroque/vibe-security-skill, `850938f`). Ideas only.
- The gate integrity list: the `review` skill (gstack, `6237994`).
- The scale check: the `ponytail-review` skill (ponytail, `09c434a`).
- The writer-of-the-value, derived-path, model-output and leaked-secret points: the `security-and-hardening` skill (addyosmani/agent-skills, `aeac41d`).
- The cache key and metric label points: the `performance-optimization` skill and the observability checklist (addyosmani/agent-skills, `aeac41d`).

### [docs/quality-review.md](./quality-review.md)

- The review lens: the thermo-nuclear review skills (Cursor plugins `thermos`, `ddf824a`).
- The test-convenience clause on optionality: the `narrow-react-prop-types` skill (humanlayer/skills, `main`).

### [docs/git.md](./git.md)

- The subject, body and wrapping rules follow Tim Pope's [A Note About Git Commit Messages](https://tbaggery.com/2008/04/19/a-note-about-git-commit-messages.html). No text is adapted; the rules are reworded for pyck-ai.
- One logical change per commit: the `incremental-implementation` skill (addyosmani/agent-skills, `aeac41d`).

### [docs/technical-writing.md](./technical-writing.md)

- The four layers, the rhythm rules and the two plain-word rules: the `technical-writing` skill (Cursor plugins `pstack`, `ddf824a`).
- Write the reference first: the `document-generate` skill (gstack, `6237994`).
- Never cut a qualifier: the `documentation-and-adrs` skill (addyosmani/agent-skills, `aeac41d`).
- The views and their examples: the `show-me` skill (humanlayer/skills, `main`).

### [docs/observability.md](./observability.md)

- The whole doc, reworded and without code: the `observability-and-instrumentation` skill and its observability checklist (addyosmani/agent-skills, `aeac41d`).

### [docs/adrs.md](./adrs.md)

- When to write an ADR, the convention-first check, the rejected-alternatives section and the supersede rule: the `documentation-and-adrs` skill (addyosmani/agent-skills, `aeac41d`).
- The three-part test for when an ADR is worth writing: the `ADR-FORMAT.md` of the `domain-modeling` skill (mattpocock/skills, `5beb35b`).

### [docs/releases.md](./releases.md)

- The rule that a merge, a green build or a reachable URL does not show a deploy, and the report of one state with its evidence: the `land-and-deploy` skill (gstack, `6237994`).
- The green, yellow and red states and the four rollback fields: the `shipping-and-launch` skill (addyosmani/agent-skills, `aeac41d`).
- The check values recorded before a deploy and the second reading before a rollback: the `canary` skill (gstack, `6237994`). Ideas only.

### [docs/ci.md](./ci.md)

- The thresholds section: the `constraint-driven-development` skill (addyosmani/agent-skills, `aeac41d`).
- The local-run rule for bot and agent workflows: the `design-control-loop` skill (humanlayer/skills, `main`).

### [docs/readme.md](./readme.md)

- The section names follow the [backstage/backstage README](https://github.com/backstage/backstage/blob/master/README.md). No text is adapted. Badges above the heading are pyck-ai's own convention; backstage puts them below it.
- The cold-start audit: the `check-agent-compatibility` skill (Cursor plugins `agent-compatibility`, `ddf824a`).
- The error step of the cold-start audit: the `devex-review` skill (gstack, `6237994`). Ideas only.

### [docs/pull-requests.md](./pull-requests.md)

- The commit-order and tree-comparison rules: the `make-pr-easy-to-review` skill (Cursor plugins `cursor-team-kit`, `ddf824a`).
- The summary views and the door line: the `pr` skill (mattpocock/skills, `5beb35b`).
- The Summary section of that skill comes from the `show-me` skill (humanlayer/skills, `main`).

## Evidence

### [README.md](../README.md)

The table of tools under Getting started.

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| opencode, rules | [OpenCode docs, Instructions](https://opencode.ai/docs/rules/) | "Use the `instructions` array to add files, glob patterns, or HTTP(S) URLs alongside discovered `AGENTS.md` files:" | 2026-12-29 |
| opencode, skills | [OpenCode docs, Skills](https://opencode.ai/docs/skills/), "Global compatibility" row | "`~/.claude/skills`, `~/.agents/skills`" | 2026-12-29 |
| pi, rules | [pi docs, Configuration](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md) | "User-level configuration lives in the agent directory, which defaults to `~/.pi/agent`." | 2026-12-29 |
| pi, rules | [pi docs, Configuration](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md) | "Pi loads them from the agent directory, the working directory, and its parent directories." | 2026-12-29 |
| pi, skills | [pi docs, Skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md) | "Pi also supports the Agent Skills locations `~/.agents/skills/` and `.agents/skills/`." | 2026-12-29 |
| Claude Code, rules | [Claude Code docs, Memory](https://code.claude.com/docs/en/memory) | "CLAUDE.md files can import additional files using `@path/to/import` syntax." | 2026-12-29 |
| Claude Code, skills | [Claude Code docs, Skills](https://code.claude.com/docs/en/skills), Personal row | "`~/.claude/skills/<skill-name>/SKILL.md`" | 2026-12-29 |
| Claude Code, linked skills | [Claude Code docs, Skills](https://code.claude.com/docs/en/skills) | "Claude Code reads `SKILL.md` from the target and loads the skill once even if several locations point at the same target." | 2026-12-29 |
| Codex, rules | [OpenAI docs, Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | "In your Codex home directory (defaults to `~/.codex`, unless you set `CODEX_HOME`), Codex reads `AGENTS.override.md` if it exists. Otherwise, Codex reads `AGENTS.md`." | 2026-12-29 |
| Codex, skills | [OpenAI docs, Build skills](https://learn.chatgpt.com/docs/build-skills), `USER` row | "`$HOME/.agents/skills`" | 2026-12-29 |
| Codex, linked skills | [OpenAI docs, Build skills](https://learn.chatgpt.com/docs/build-skills) | "Codex supports symlinked skill folders and follows the symlink target when scanning these locations." | 2026-12-29 |
| Cursor, name | [Cursor home page](https://cursor.com/) | "Cursor is now Grok Build" | 2026-12-29 |
| Cursor, rules | [Grok Build docs, Rules](https://docs.grok.com/build/agents-window/rules) | "User Rules are global preferences defined in **Customize → Rules** that apply across all projects." | 2026-12-29 |
| Cursor, skills | [Grok Build docs, Agent skills](https://docs.grok.com/build/agents-window/skills) | "`~/.agents/skills/` is the only directory both surfaces read, so put a skill there when you want it in both." | 2026-12-29 |
| GitHub Copilot, rules | [GitHub Docs, Adding custom instructions for Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions), `$HOME/.copilot/copilot-instructions.md` row | "User-level instructions that apply across repositories." | 2026-12-29 |
| GitHub Copilot, skills | [GitHub Docs, About agent skills](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | "Personal skills, stored in your home directory and shared across projects (`~/.copilot/skills` or `~/.agents/skills`)" | 2026-12-29 |
| Any other tool, skills | [Agent Skills, Adding skills support](https://agentskills.io/client-implementation/adding-skills-support) | "The `.agents/skills/` paths have emerged as a widely-adopted convention for cross-client skill sharing." | 2026-12-29 |

### [docs/pull-requests.md](./pull-requests.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Size target | [Google eng-practices, Small CLs](https://google.github.io/eng-practices/review/developer/small-cls.html) | "100 lines is usually a reasonable size for a CL, and 1000 lines is usually too large, but it’s up to the judgment of your reviewer." | 2026-11-06 |
| Size target | [Shopify engineering, Great code reviews](https://shopify.engineering/great-code-reviews) | "Internally, for our data engineering work, the guideline is around 200-300 lines of code affected. If we go above this threshold, we almost always break up the work into smaller blocks." | 2026-11-06 |
| Size target | [Microsoft Engineering Fundamentals Playbook, code review process guidance](https://github.com/microsoft/code-with-engineering-playbook/blob/main/docs/code-reviews/process-guidance/README.md) | "It's easy to say a developer can review few hundred lines of code, but when the code surpasses certain amount of lines, the effectiveness of defects discovery will decrease and there is a lesser chance of doing a good review." | 2026-11-07 |
| Size target | [Chromium, Contributing](https://chromium.googlesource.com/chromium/src/+/main/docs/contributing.md) | "Patches should be a reasonable size to review. Review time often increases exponentially with patch size." | 2026-11-07 |
| Mechanical changes | [Sadowski et al., Modern Code Review: A Case Study at Google, ICSE-SEIP 2018](https://sback.it/publications/icse2018seip.pdf) | "Changes larger than this often contain auto-generated code or large deletions, resulting in a lower average number of comments." | 2026-11-06 |
| Mechanical changes | [Stripe, Migrating to TypeScript](https://stripe.dev/blog/migrating-to-typescript) | "In a single pull request, we converted more than 3.7 million lines of code." | 2026-11-07 |
| Idle PRs | [Maddila et al., Nudge: Accelerating Overdue Pull Requests Towards Completion (Microsoft Research)](https://arxiv.org/abs/2011.12468) | "a randomized trial on 147 repositories in use at Microsoft, Nudge was able to reduce pull request resolution time by 60% for 8,500 pull requests, when compared to overdue pull requests for which Nudge did not send a notification." | 2026-11-06 |
| Idle PRs | [trunkbaseddevelopment.com, Short-lived feature branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/) | "the branch should only last a couple of days. Any longer than two days, and there is a risk of the branch becoming a long-lived feature branch (the antithesis of trunk-based development)." | 2026-11-06 |
| Toggle slices | [Spotify engineering, How we release the Spotify app](https://engineering.atspotify.com/2025/04/how-we-release-the-spotify-app-part-1) | "At Spotify, we practice trunk-based development, meaning developers merge their code into the main branch as soon as it's tested and reviewed." | 2026-11-07 |
| Agents plan PRs | [DORA, 2024 report](https://services.google.com/fh/files/misc/2024_final_dora_report.pdf) | "DORA has consistently shown that larger changes are slower and more prone to creating instability." | 2026-11-06 |
| Agents plan PRs | [Microsoft .NET blog, Ten months with CCA in dotnet/runtime](https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/) | "The lesson is that task scope matters more than size: a well-scoped task that produces 50 lines succeeds more reliably than a vague one that produces 200." | 2026-11-06 |
| Better PR | [storytold/craft-contrib, house rules](https://github.com/storytold/craft-contrib/blob/main/standards/house-rules-core.md) | "If another fixes the same thing, close yours when it is better or equal, and say why." | 2026-11-16 |
| Screenshots | [GitHub Docs, Attaching files with GitHub CLI](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli) | "GitHub CLI uploads the file to GitHub and writes the resulting URL into the body of your issue, pull request, or comment, so it renders inline just as it would if you attached it in your browser." | 2026-12-02 |

### [docs/code-review.md](./code-review.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Response time | [Google eng-practices, Speed of Code Reviews](https://google.github.io/eng-practices/review/reviewer/speed.html) | "One business day is the maximum time it should take to respond to a code review request (i.e., first thing the next morning)." | 2026-11-06 |
| Response time | [GitLab handbook, Code Review Guidelines](https://handbook.gitlab.com/handbook/engineering/workflow/code-review/) | "From GitLab team members: Review-response SLO < 2 business days" | 2026-11-06 |
| Response time | [Mozilla, Firefox code reviews](https://firefox-source-docs.mozilla.org/contributing/reviews.html) | "We expect reviews to happen within a business day or two, and most of them do." | 2026-11-07 |

### [docs/ci-runners.md](./ci-runners.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Job containers: container root is the runner user | [Podman docs, podman-run(1), `--user`](https://docs.podman.io/en/latest/markdown/podman-run.1.html) | "In rootless containers, for example, a user namespace is always used, and root in the container by default corresponds to the UID and GID of the user invoking Podman." | 2026-12-22 |

### [docs/issues.md](./issues.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Starting work | [storytold/craft-contrib, house rules](https://github.com/storytold/craft-contrib/blob/main/standards/house-rules-core.md) | "Before writing code, read the issue comments, search pull requests for `#N` and the keywords, and check recent commits on `main`." | 2026-11-16 |

### [docs/testing.md](./testing.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Bug fixes, revert step | [Trail of Bits, A patching playbook built from 500+ merged fixes](https://blog.trailofbits.com/2026/12/08/a-patching-playbook-built-from-500-merged-fixes/) | "Accept the patch only when the test fails on the baseline, passes on the patched tree, and fails again after the patch is reverted." | 2026-12-13 |

### [docs/code-design.md](./code-design.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Guard reasons | [storytold/craft-contrib, house rules](https://github.com/storytold/craft-contrib/blob/main/standards/house-rules-core.md) | "A check that looks removable says what it prevents. Read that before changing it." | 2026-11-16 |
| Keep a glossary | [Matt Pocock, Watch me ship a 21,000-line feature with mattpocock/skills](https://www.youtube.com/watch?v=jVBlkOF8sHk) (YouTube auto-generated captions) | "Scenario testing is a really great way of kind of testing your domain language" | 2026-11-19 |
| Duration fields | [Google AIP-142, Time and duration](https://google.aip.dev/142) | "For integers, include the meaning (examples: `time`, `duration`, `delay`, `latency`) **and** the unit of measurement (valid values: `seconds`, `millis`, `micros`, `nanos`) as a final suffix." | 2026-11-20 |

### [docs/changing-code.md](./changing-code.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| No `CASCADE` when dropping a retired column | [PostgreSQL docs, ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) | "You will need to say CASCADE if anything outside the table depends on the column, for example, foreign key references or views." | 2026-12-22 |

### [docs/git.md](./git.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Merge by rebase | [GitHub Docs, About merge methods on GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github) | "When using the **Rebase and Merge** option on a pull request, it's important to note that the commits in the head branch are added to the base branch without commit signature verification." | 2026-11-12 |
| Merge by rebase | [GitHub Docs, About merge methods on GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github) | "A workaround for this is to rebase and merge locally, and then push the changes to the pull request's base branch." | 2026-11-12 |

### [docs/workflows.md](./workflows.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Repeat | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "However, the Activity may be executed multiple times and may even partially complete more than once during this process." | 2026-11-19 |
| Repeat | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "The Activity function completes successfully, but the Worker crashes just before it notifies the Temporal Service." | 2026-11-19 |
| One effect per activity | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "To maintain idempotency, design your Activities to be more granular." | 2026-11-19 |
| Values from the workflow | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "You can use a combination of the Workflow Run ID and the Activity ID as an idempotency key since this is guaranteed to be consistent across retry attempts but unique among Workflow Executions." | 2026-11-19 |

### [docs/workflow-activities.md](./workflow-activities.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Trailing list of runs | [Temporal docs, Visibility](https://docs.temporal.io/visibility) | "Treat Visibility as eventually consistent and avoid depending on a fixed or guaranteed delay." | 2026-11-19 |
| No retry loop on a 429 | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "You should typically not write retry logic manually within your Activity Definition." | 2026-11-23 |
| Retry after the server's delay | [Temporal docs, Delayed Retry](https://docs.temporal.io/design-patterns/delayed-retry) | "Throw an `ApplicationFailure` with `nextRetryDelay` set inside the Activity to delay the next retry for a fixed time." | 2026-11-23 |
| Idempotency key from the run | [Temporal docs, Activity Definition](https://docs.temporal.io/activity-definition) | "You can use a combination of the Workflow Run ID and the Activity ID as an idempotency key" | 2026-11-23 |

### [docs/workflow-runs.md](./workflow-runs.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| One run per record | [Temporal docs, Visibility](https://docs.temporal.io/visibility) | "To check whether a specific workflow exists, start it and handle the already-started result, or look it up by ID with `DescribeWorkflowExecution`." | 2026-11-19 |
| A terminated run cannot restart itself | [Temporal docs, Cancellation and Termination](https://docs.temporal.io/encyclopedia/workflow/cancellation-and-termination) | "The Workflow Execution is closed immediately and Workflow code never sees the request, so no cleanup runs." | 2026-12-07 |
| Keepalive Schedule with overlap Skip | [Temporal docs, Schedule](https://docs.temporal.io/schedule) | "The Overlap Policy controls what happens when it is time to start a Workflow Execution but a previously started Workflow Execution is still running." | 2026-12-07 |

### [docs/workflow-testing.md](./workflow-testing.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Replay tests in CI | [Temporal docs, Go testing suite](https://docs.temporal.io/develop/go/best-practices/testing-suite) | "Fail CI if any error is encountered during replay" | 2026-11-23 |
| The test mix | [Temporal docs, .NET testing suite](https://docs.temporal.io/develop/dotnet/best-practices/testing-suite) | "We generally recommend writing the majority of your tests as integration tests" | 2026-11-23 |
| The static check misses some cases | [workflowcheck README](https://github.com/temporalio/sdk-go/blob/main/contrib/tools/workflowcheck/README.md) | "This will not catch all cases of non-determinism such as global var mutation." | 2026-11-23 |

### [docs/workflow-review.md](./workflow-review.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| Version gate for a changed workflow | [Temporal docs, Safe deployments](https://docs.temporal.io/develop/safe-deployments) | "Changes to your Workflow code that qualify as non-deterministic need to be protected by either using Worker Versioning" | 2026-11-23 |
| Check that the tests are valid | [Google engineering practices, What to look for](https://google.github.io/eng-practices/review/reviewer/looking-for.html) | "Tests do not test themselves" | 2026-11-23 |
| One business day to reply | [Google engineering practices, Speed of code reviews](https://google.github.io/eng-practices/review/reviewer/speed.html) | "One business day is the maximum time it should take to respond to a code review request" | 2026-11-23 |

### [docs/training-videos.md](./training-videos.md)

| Rule | Source | Quote | Read on |
| --- | --- | --- | --- |
| HyperFrames is free at any company size | [HyperFrames, What is HyperFrames](https://hyperframes.heygen.com/faq) | "HyperFrames is free and open source under Apache 2.0." | 2026-12-04 |
| Scenes stay React, drawn per frame | [HyperFrames, Frame sources](https://hyperframes.heygen.com/guides/frame-sources) | "HyperFrames can drive scene code that exposes a function of time without converting it to GSAP." | 2026-12-04 |
| No pause tags | [ElevenLabs, Best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices) | "Eleven v4 and Eleven v3 do not support SSML break tags." | 2026-12-03 |
| The whole script in one request | [ElevenLabs, Models API](https://elevenlabs.io/docs/api-reference/models/list), response of `GET /v1/models` for `eleven_v4` | "maximum_text_length_per_request": 100000 | 2026-12-04 |

## Assets

| File | Source | Notes |
| --- | --- | --- |
| `templates/training-video/public/fonts/Geist-Variable.woff2` | <https://www.npmjs.com/package/geist> | `dist/fonts/geist-sans/Geist-Variable.woff2` of the `geist` package 1.9.2, unchanged; SIL Open Font License 1.1, licence copied to `templates/training-video/public/fonts/OFL.txt` |
| `templates/training-video/public/fonts/GeistMono-Variable.woff2` | <https://www.npmjs.com/package/geist> | `dist/fonts/geist-mono/GeistMono-Variable.woff2` of the `geist` package 1.9.2, unchanged; same licence |
| `templates/training-video/public/sfx/beep.wav` | made here | two sine tones, 2600 Hz for 0.09 s and 3300 Hz for 0.12 s, made with ffmpeg |
