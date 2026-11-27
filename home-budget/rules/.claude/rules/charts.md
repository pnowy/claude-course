---
paths:
  - "src/components/budget/*Chart*.tsx"
  - "src/components/budget/chartUtils.tsx"
  - "src/components/ui/chart.tsx"
---

# Charts

- Use the shadcn/ui Chart component (`src/components/ui/chart.tsx`, Recharts underneath): `ChartContainer` + `ChartConfig`, `ChartTooltip`/`ChartTooltipContent`, `ChartLegend`/`ChartLegendContent`.
- Category series are keyed `cat-<id>`, and their colours come from `categories.color` through `--color-cat-<id>` (see `src/components/budget/chartUtils.tsx`).
- Biome rules that the vendored shadcn code violates are switched off for `src/components/ui/**` in `biome.json`.
