#!/bin/bash
# PostToolUse (Edit|Write): Biome formatuje edytowany plik. Sukces: komunikat dla Ciebie (systemMessage); błąd: exit 2, diagnostyka trafia do Claude.
file=$(jq -r '.tool_input.file_path // empty')

if npx biome check --write --no-errors-on-unmatched "$file" >/dev/null 2>&1; then
  echo "{\"systemMessage\": \"Biome: ${file#"$CLAUDE_PROJECT_DIR"/} formatted and checked\"}"
  exit 0
fi
npx biome check --no-errors-on-unmatched "$file" >&2
exit 2
