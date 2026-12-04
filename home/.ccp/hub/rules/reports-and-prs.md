# Reports and PRs

**Scope:** work reports (the final reply on a task, a written report) and PR
descriptions. PR text also follows [writing-tone.md](writing-tone.md).

- **Why over what.** Give the reason, the trade-off and the risk. Reviewers read
  the diff for the what. Name a file or function only when it guides the review.
- **Plain style.** Write about 60% of the way to ASD-STE100: short sentences,
  active voice, common words, one term per meaning. Never name the style in the
  output, in code, or in comments.
- **Before and after.** Show the old and the new behavior on the same input.
  For UI, use a screenshot, GIF or video. For CLI and API, use the output or the
  request and response. For data or performance, use numbers.
- **Diagrams.** Make a diagram for a report file or PR with the
  `diagram-design` skill. Export it to PNG or SVG. In a terminal reply, a small
  inline diagram is enough.
- **Images in a PR.** Host each image or video with `artifact-server` and link
  it, or commit it to the PR branch. Never leave a local path in the PR.
- **PR length.** The PR description is under 100 words, not counting images,
  diagrams and code blocks.
