---
description: Builds a monthly spending report from the home budget database, with totals per category, the biggest expenses and a comparison with the previous month. Use when the user asks for a spending report, a monthly summary or how much they spent in a given month.
argument-hint: "[YYYY-MM]"
arguments: [month]
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/report-data.mjs *)
---

## Months with data

!`node ${CLAUDE_SKILL_DIR}/scripts/report-data.mjs --months`

## Steps

1. Choose the month (YYYY-MM). Month argument: "$month". If it is empty, take the month from the user's request, or use the latest month above. Only the months above have data.
2. Run `node ${CLAUDE_SKILL_DIR}/scripts/report-data.mjs <YYYY-MM>` as a separate command. It prints JSON. Amounts are in grosze: divide by 100 and write them as PLN with two decimals.
3. Read [templates/report.md](templates/report.md) and fill it in. Keep its headings and order, sort categories by amount, and write 2–3 short notes based only on the data.
4. Save the report with the Write tool as `reports/<YYYY-MM>.md` in the project root.
5. Reply with the file path and two sentences: the total compared with the previous month, and the biggest category.
