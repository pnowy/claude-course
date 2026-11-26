---
description: Push the current branch and open a GitHub pull request to main with a summary, changes and a test plan
disable-model-invocation: true
argument-hint: "[draft] [issue number]"
allowed-tools: Bash(git *) Bash(gh pr *)
---

## Current state

- Branch: !`git branch --show-current`
- Commits on this branch: !`git log --oneline main..HEAD`

## Task

Open a pull request from the current branch to `main`.

1. Stop if the branch is `main` or has no commits ahead of `main`.
2. Read the full change with `git diff main...HEAD`.
3. Write the title in the Conventional Commits format, for example `feat: add monthly expense dashboard`.
4. Write the body with these sections:
   - `## Summary`: what the pull request does and why, in two or three sentences.
   - `## Changes`: the key changes as a bullet list, grouped by area, not a list of files.
   - `## Test plan`: how to check the change.
5. Push the branch with `git push -u origin HEAD`.
6. Create the pull request with `gh pr create --base main --title "..." --body "..."`.
   - If the arguments contain "draft", add `--draft`.
   - If the arguments contain an issue number such as #12, add `Closes #12` to the summary.
7. Reply with the pull request URL.

Arguments: $ARGUMENTS
