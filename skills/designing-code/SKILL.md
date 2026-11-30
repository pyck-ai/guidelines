---
name: designing-code
description: "Use when designing or changing code structure: adding a module, type, API or abstraction, fixing a bug, replacing an API, or writing a migration, a retried operation, code with shared state or a sync of state between two systems across a trust boundary. Also when reviewing such a change. Applies the org rules for the smallest change, idempotent operations, boundary validation, poll plus doorbell sync, types, module dependencies and additive schema migrations."
metadata:
  harness: generic
  roles: [implement]
---

# Code design guideline

The guideline is [code-design.md](code-design.md) in this directory; for a bug fix or an API replacement it is
[changing-code.md](changing-code.md) as well. Read them in full and follow them.
