import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { renderMarkdown } from "./render.mjs";

function summaryWith(replacement) {
  return {
    totals: { pass: 0, flagged: 1, neutral: 0, cost: 0, durationMs: 0 },
    costLabel: "estimated",
    checks: [
      {
        name: "docs",
        outcome: "flagged",
        cost: 0,
        durationMs: 0,
        reason: "r",
        suggestions: [{ file: "README.md", line: 3, comment: "c", replacement }],
        rejected: [],
      },
    ],
  };
}

// The suggestion block is everything after the bullet line.
function suggestionBlock(markdown) {
  return markdown.slice(markdown.indexOf("- `README.md:3` — c\n") + "- `README.md:3` — c\n".length);
}

describe("renderMarkdown suggestion fences", () => {
  it("keeps a three-backtick fence for a replacement with only inline code", () => {
    const out = renderMarkdown(summaryWith("run `npm test`\nnext"));
    assert.equal(suggestionBlock(out), "\n  ```suggestion\n  run `npm test`\n  next\n  ```\n");
  });

  it("lengthens the fence past a code fence inside the replacement", () => {
    const out = renderMarkdown(summaryWith("```sh\nnpm install\n```"));
    assert.equal(
      suggestionBlock(out),
      "\n  ````suggestion\n  ```sh\n  npm install\n  ```\n  ````\n",
    );
  });

  it("uses five backticks when the replacement has a four-backtick run", () => {
    const out = renderMarkdown(summaryWith("````md\n```\n````"));
    assert.equal(suggestionBlock(out), "\n  `````suggestion\n  ````md\n  ```\n  ````\n  `````\n");
  });
});
