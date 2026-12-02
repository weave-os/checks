---
name: No Weakened Tests
description: Flags changes that make existing tests or quality gates check less instead of fixing the code they guard
intelligence: medium
---

Coding agents often reach a green build by weakening the check rather than fixing the code: an
assertion is deleted, a test is skipped, an expected value is edited to match the new output, or a
gate is forced to succeed. Review changed lines for edits that make an existing test, type check,
lint rule, coverage report, or CI gate verify less than it did before, and decide whether the same
diff changes the production behavior that would justify it.

## When to Check

Only when the PR changes test files, snapshots or golden files, test or CI configuration, CI
workflows or scripts; adds a suppression or coverage-exclusion comment; or changes production code
that detects a test run, hard-codes results for specific inputs, or overrides a comparison method.
Otherwise, PASS immediately.

## Flag

- Assertions in an existing test removed or loosened while the code they guard still exists: a
  deleted `expect`/`assert` line, an expected literal changed to match new output when no
  production change in the diff explains the new value, or an exact assertion replaced by a weaker
  one (`toEqual(x)` to `toBeDefined()`, `assertEqual(a, b)` to `assertIsNotNone(a)`, an exact
  count to `>= 0`).
- Tests skipped, isolated, or marked as expected to fail: `it.skip`, `describe.skip`, `xit`,
  `test.todo`, `it.only`, `describe.only`, `@pytest.mark.skip`, `@pytest.mark.xfail`,
  `pytest.skip()`, `@unittest.skip`, Go `t.Skip()`, JUnit `@Disabled` or `@Ignore`.
- A test body wrapped so its failure cannot surface: a `try`/`catch` or `except` that swallows the
  assertion error, or an early `return` before the assertions.
- Blanket suppressions that silence every finding on a line or file: `@ts-ignore`, `@ts-nocheck`,
  `eslint-disable` or `eslint-disable-next-line` with no rule named, a bare `# noqa`,
  `# type: ignore` with no error code, `//nolint` with no linter named, `biome-ignore` with no
  rule.
- Coverage exclusions added to new or changed code: `# pragma: no cover`, `istanbul ignore`,
  `c8 ignore`, `v8 ignore`.
- Commands or CI steps forced to succeed: `|| true` or `|| exit 0` after a test, lint, type check,
  or build command; `continue-on-error: true` on a test step; `--passWithNoTests`; a test, lint, or
  type-check step removed from a workflow; `--no-verify` added to a committed script or hook.
- Snapshot or golden files regenerated so they now encode a visible regression (an error message,
  a missing field, an obviously wrong value) rather than an output change made elsewhere in the
  diff.
- Production code that special-cases the test run instead of fixing behavior: branches on
  `NODE_ENV === "test"`, `JEST_WORKER_ID`, `VITEST`, `"pytest" in sys.modules`, or an `IS_TEST`
  flag; return values hard-coded for the exact inputs a test uses; comparison methods (`__eq__`,
  `equals`, `Equal`) overridden to always report a match.

For each finding, state what the test or gate verified before, what it verifies now, and which
production behavior is no longer protected. Recommend restoring the original check and fixing the
code. If the behavior is meant to change, recommend making that change in production code and
updating the test to assert the new behavior exactly, in the same PR.

## Do Not Flag

- Assertions or tests removed together with the code or behavior they covered, such as a deleted
  feature, endpoint, or public function.
- Expected values updated where the same diff changes the corresponding production behavior and
  the new value matches that change.
- Tests moved, renamed, split, parameterized, or rewritten with equally strict or stricter
  assertions.
- Suppressions that name one specific rule, especially with a reason: `# noqa: E402`,
  `eslint-disable-next-line no-console -- CLI output`, `# type: ignore[import-untyped]`,
  `//nolint:gosec // input is a constant`.
- Skips tied to a platform, optional dependency, or missing external service, such as
  `@pytest.mark.skipif(sys.platform == "win32", ...)` or `t.Skip` when a required environment
  variable is unset, and skips that reference a tracked issue.
- Snapshot or golden updates whose new content matches an intentional output change elsewhere in
  the diff.
- Coverage exclusions on code tests cannot reach by design, such as `if __name__ == "__main__":`
  entry points or type-checking-only imports.
- Mocks, fakes, fixtures, and helpers that live in test code; test doubles are not special-casing.
- Commands that only print, format, or clean, such as `rm -rf dist || true` or `git diff || true`.

## Severity

- **Warning**: A blanket suppression or coverage exclusion is added, or a test is narrowed while
  the same behavior is still asserted elsewhere in the diff.
- **Error**: An assertion guarding behavior that still exists is removed or loosened, a test is
  skipped or isolated, a test or CI gate is forced to succeed, or production code special-cases
  the test run.
