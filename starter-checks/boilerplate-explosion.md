---
name: Boilerplate Explosion
description: Flags trivial operations spread across unnecessary classes, functions, or files
intelligence: low
---

Review changed production code for trivial operations split into extra layers that a reader must navigate without gaining a reusable boundary.

## When to Check

Only when the PR introduces or materially increases indirection around a small operation. Inspect existing layers to understand what readers now have to traverse.

## Flag

- A new one-use wrapper or a changed call path that adds a one-use hop just to forward arguments or rename a single expression
- A new class/file for logic that fits clearly and locally at its only call site
- Newly repetitive setup objects that could be a small data structure or loop

## Do Not Flag

- Existing indirection whose use and cost are unaffected by the edit
- A boundary used by more than one caller
- Extracted logic that gives a testable, security, persistence, or integration seam
- Code following an established framework registration pattern

## Severity

- **Error**: New ceremony readers must traverse to understand a simple operation
- **Warning**: A likely one-use wrapper that can be inlined without losing a useful boundary
