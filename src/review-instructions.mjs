export function reviewInstructions(check, { includeHistory }) {
  return [
    "Review what the changes in the diff below caused, using surrounding code as context.",
    ...(check.files === undefined ?
      [
        "- Read whole relevant functions, callers, and other repository context as needed to judge the change.",
        "- Do NOT modify files. You have read-only tools.",
      ]
    : [
        `- This check is scoped to ${check.files}; the supplied diff and history include only matching files.`,
        "- You have no repository-reading or shell tools; do not request or infer content from other files.",
      ]),
    "- Attribution takes precedence over broader wording in the review criteria. A trigger to inspect",
    "  a file, function, component, or test is not evidence that the change caused a violation.",
    "- Before applying a Flag condition, identify a concrete change that caused a new or materially",
    "  worsened violation and its consequence, or a specific obligation the criteria impose because of this PR.",
    "- Unchanged code can establish the consequence but is not itself a cleanup target. For example,",
    "  a new caller can bypass a transaction or expose an existing defect; a removed guard can weaken",
    "  a guarantee. A same-value substitution, label-only edit, or independent assertion does not make",
    "  an existing issue reportable when it leaves the relevant behavior unchanged.",
    "- Put every attributable finding in suggestions, not only in the reason. Each needs a repo-relative",
    "  file, changed line (and start_line for a range), and a concrete comment explaining the changed cause",
    "  and consequence or triggered obligation. For a removal, use a genuinely related surviving changed line",
    "  if one exists. Never use an unrelated line as an anchor.",
    "- Provide literal replacements only for ranges made entirely of added lines in the diff.",
    "- Set PASS only if the review is complete and there are no new attributable findings to report.",
    "  Do not guess at missing evidence. Only if missing evidence prevents completing the review, or no",
    "  attributable finding has a valid anchor, return FAIL with the reason and no suggestions so the",
    "  run records an incomplete review rather than a pass.",
    // Unconditional, and deliberately not part of the history block: both
    // clauses govern how the diff itself is swept and scored, so a local run
    // (no history) needs them exactly as much as CI does. Dropping either one
    // lets a check report only the first matching line, or funnel a genuine
    // criteria match into a "noted but passing" verdict -- which is how the
    // same check ends up flip-flopping on byte-identical lines across runs.
    "- Once you find one instance of a violated pattern, sweep the entire diff",
    "  again for every other occurrence before finalizing your verdict — report",
    "  all of them in this pass. You might only get one shot at a given line,",
    "  so partial coverage forces the next commit to re-trigger this check for",
    "  sites the diff was already making you look at.",
    '- Only after establishing attribution, apply the criteria: a reportable match to a "Flag"',
    "  condition is a violation — set FAIL.",
    "  Severity (Warning vs. Error) is the only knob for how serious a match is;",
    '  do not funnel a genuine match into a "noted but passing" verdict just',
    "  because the example looks minor. Otherwise the same check can flip-flop",
    "  on byte-identical lines across runs.",
    ...(!includeHistory ?
      []
    : [
        "- Do NOT repeat a finding that matches one already listed under",
        '  "Previously flagged issues" below -- it has already been reported on this PR, including',
        "  any marked (already resolved): a human dismissed it, and that stands even if the",
        "  underlying code was never actually changed.",
      ]),
  ].join("\n");
}
