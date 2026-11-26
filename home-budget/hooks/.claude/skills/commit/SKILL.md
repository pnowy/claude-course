---
description: Commit the current changes as Conventional Commits, splitting unrelated changes into separate commits
disable-model-invocation: true
argument-hint: "[extra instructions]"
allowed-tools: Bash(git *)
---

## Current state

- Branch: !`git branch --show-current`
- Changed files: !`git status --short`

## Task

Commit the current changes following the Git section of CLAUDE.md.

1. Review the changes with `git diff` and `git diff --staged`. Understand what changed and why, not only which files.
2. If the changes cover unrelated concerns, split them into separate commits: stage and commit each group on its own.
3. Write each message in the Conventional Commits format: type, optional scope, a subject in the imperative mood, at most 72 characters. Add a body only when the reason is not obvious from the subject.
4. Never use `--no-verify` and never push.
5. Finish with a short list of the new commits.

Extra instructions from the user: $ARGUMENTS
