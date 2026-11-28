# Home Budget: etapy projektu

Każdy folder to stan projektu kursu po lekcji, która go zmieniła.
Znajdź w tabeli lekcję, od której chcesz zacząć, i skopiuj folder z kolumny „Zacznij tutaj”. Jeśli przechodzisz cały kurs, zacznij od [`starter`](../starter).

## Zacznij tutaj

| Rozdział                     | Lekcja                                      | Zacznij tutaj                                |
|------------------------------|---------------------------------------------|----------------------------------------------|
| Wstęp i instalacja           | Konfiguracja                                | [`starter`](../starter)                      |
| Podstawy pracy z Claude Code | Tryby pracy                                 | [`starter`](../starter)                      |
| Podstawy pracy z Claude Code | Zarządzanie uprawnieniami                   | [`starter`](../starter)                      |
| Budowanie projektu           | Jak Claude Code „widzi” projekt – CLAUDE.md | [`starter`](../starter)                      |
| Budowanie projektu           | Automatyczne commit messages                | [`claude-md`](claude-md)                     |
| Budowanie projektu           | Modyfikacja kodu                            | [`claude-md`](claude-md)                     |
| Budowanie projektu           | Automatyzacja pracy                         | [`modyfikacja-kodu`](modyfikacja-kodu)       |
| MCP - Model Context Protocol | MCP - konfiguracja                          | [`automatyzacja-pracy`](automatyzacja-pracy) |
| MCP - Model Context Protocol | Użycie MCP w projekcie                      | [`mcp-konfiguracja`](mcp-konfiguracja)       |
| Skills, agenty i hooki       | Skills - użycie                             | [`mcp-uzycie`](mcp-uzycie)                   |
| Skills, agenty i hooki       | Subagenty - użycie                          | [`skills-uzycie`](skills-uzycie)             |
| Skills, agenty i hooki       | Praca równoległa                            | [`subagents-uzycie`](subagents-uzycie)       |
| Skills, agenty i hooki       | Hooki                                       | [`subagents-uzycie`](subagents-uzycie)       |
| Pluginy                      | Instalacja i użycie pluginów                | [`hooks`](hooks)                             |
| Pozostałe funkcje            | Reguły (Rules)                              | [`plugins-uzycie`](plugins-uzycie)           |
| Pozostałe funkcje            | Worktree                                    | [`rules`](rules)                             |
| Kolejne rozdziały            | lekcje, w których pracujemy na projekcie    | [`worktree`](worktree)                       |

## Foldery

| Folder                                       | Stan po lekcji                              | Co dodaje                                                                                                                                                                                                                                                 |
|----------------------------------------------|---------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`starter`](../starter)                      | –                                           | projekt startowy (TanStack Start), punkt wyjścia kursu                                                                                                                                                                                                    |
| [`claude-md`](claude-md)                     | Jak Claude Code „widzi” projekt – CLAUDE.md | `CLAUDE.md` wygenerowany przez `/init` oraz sekcja Git                                                                                                                                                                                                    |
| [`modyfikacja-kodu`](modyfikacja-kodu)       | Modyfikacja kodu                            | dashboard wydatków: tabele kategorii i wydatków, migracja, przykładowe dane, formularz „Add expense”, opis biznesowy w `CLAUDE.md`                                                                                                                        |
| [`automatyzacja-pracy`](automatyzacja-pracy) | Automatyzacja pracy                         | skille `/commit` i `/create-pr` w `.claude/skills/`, liczba wydatków w karcie podsumowania                                                                                                                                                                |
| [`mcp-konfiguracja`](mcp-konfiguracja)       | MCP - konfiguracja                          | serwer `context7` w `.mcp.json`, sekcja „MCP servers” w `CLAUDE.md`                                                                                                                                                                                       |
| [`mcp-uzycie`](mcp-uzycie)                   | Użycie MCP w projekcie                      | podstrona `/categories` (dodawanie, zmiana nazwy i koloru, usuwanie kategorii bez wydatków), testy walidacji                                                                                                                                              |
| [`skills-uzycie`](skills-uzycie)             | Skills - użycie                             | skille `expenses-report` (raport wydatków ze skryptem i szablonem) i `frontend-design` (z `anthropics/skills`) w `.claude/skills/`, nowy wygląd `/categories`                                                                                             |
| [`subagents-uzycie`](subagents-uzycie)       | Subagenty - użycie                          | agenci `design-reviewer` i `security-reviewer` (z `model: opus` i skillem `owasp-security`) w `.claude/agents/`, skill `owasp-security` w `.claude/skills/`                                                                                               |
| [`hooks`](hooks)                             | Hooki                                       | hooki w `.claude/settings.json`: `PreToolUse` blokuje edycję plików generowanych (`src/routeTree.gen.ts`, migracje w `drizzle/`), `PostToolUse` formatuje edytowany plik Biome; skrypty w `.claude/hooks/`                                                |
| [`plugins-uzycie`](plugins-uzycie)           | Instalacja i użycie pluginów                | workflow CI w `.github/workflows/ci.yml` (lint Biome, testy, build), plugin `devops-skills@akin-ozer` włączony w `.claude/settings.json`                                                                                                                  |
| [`rules`](rules)                             | Reguły (Rules)                              | reguły z polem `paths` w `.claude/rules/` (`charts.md`, `i18n.md`) zamiast sekcji o wykresach i tłumaczeniach w `CLAUDE.md`                                                                                                                               |
| [`worktree`](worktree)                       | Worktree                                    | `.claude/worktrees/` w `.gitignore`, `.worktreeinclude` (kopiuje `.env.local` i `dev.db` do nowego worktree), podtytuł dashboardu w czasie teraźniejszym (zmiana zrobiona w worktree); `worktree.baseRef: "head"` w `.claude/settings.local.json.example` |

Pliki pochodzą z nagrań, więc części napisane przez Claude (na przykład `CLAUDE.md`) będą się różnić od tego, co dostaniesz we własnej sesji. Traktuj je jako przykładowy stan, a nie wzorzec do porównywania.

Skopiowanie etapu do nowego repozytorium:

```
git clone --depth 1 https://github.com/pnowy/claude-course.git
cp -r claude-course/home-budget/claude-md home-budget
cd home-budget
echo "DATABASE_URL=\"dev.db\"" >> .env.local
npm install
git init
```

Od etapu `modyfikacja-kodu` utwórz bazę i załaduj przykładowe dane poleceniem `npm run db:migrate && npm run db:seed`.

Od etapu `mcp-konfiguracja` serwer bazy `db` jest w zakresie local (poza repozytorium), więc dodaj go u siebie w katalogu projektu:

```
claude mcp add db -- npx -y @bytebase/dbhub@1.6.0 --dsn "sqlite://$PWD/dev.db"
```

Od etapu `mcp-uzycie` zgody na narzędzia serwera `db` z nagrania leżą w pliku `.claude/settings.local.json.example`. Prawdziwy plik `.claude/settings.local.json` jest prywatny i nie trafia do repozytorium. Claude Code tworzy go sam, gdy w oknie zgody wybierzesz „Yes, and don't ask again”. Przykład służy tylko do porównania. Jeśli skopiujesz go jako `settings.local.json`, pominiesz pytanie o zgodę na serwer `context7`.

Od etapu `hooks` skrypty hooków wymagają narzędzia `jq` (na macOS `brew install jq`). Po skopiowaniu etapu sprawdź, że są wykonywalne: `chmod +x .claude/hooks/*.sh`.

Od etapu `plugins-uzycie` projekt włącza plugin `devops-skills`. Plugin trzeba zainstalować u siebie: `claude plugin marketplace add akin-ozer/cc-devops-skills`, a potem `claude plugin install devops-skills@akin-ozer --scope project`.

---

# Home Budget: project stages

Each folder is a snapshot of the course project after a lesson that changed it.
Find the lesson you want to begin with and copy the folder from the "Start here" column. If you follow the whole course, start from [`starter`](../starter).

## Start here

| Chapter                       | Lesson                                       | Start here                                   |
|-------------------------------|----------------------------------------------|----------------------------------------------|
| Introduction and installation | Configuration                                | [`starter`](../starter)                      |
| Claude Code basics            | Work modes                                   | [`starter`](../starter)                      |
| Claude Code basics            | Permissions management                       | [`starter`](../starter)                      |
| Building a project            | How Claude Code "sees" a project – CLAUDE.md | [`starter`](../starter)                      |
| Building a project            | Automatic commit messages                    | [`claude-md`](claude-md)                     |
| Building a project            | Code modification                            | [`claude-md`](claude-md)                     |
| Building a project            | Work automation                              | [`modyfikacja-kodu`](modyfikacja-kodu)       |
| MCP - Model Context Protocol  | MCP - configuration                          | [`automatyzacja-pracy`](automatyzacja-pracy) |
| MCP - Model Context Protocol  | MCP usage in a project                       | [`mcp-konfiguracja`](mcp-konfiguracja)       |
| Skills, agents and hooks      | Skills – usage                               | [`mcp-uzycie`](mcp-uzycie)                   |
| Skills, agents and hooks      | Subagents – usage                            | [`skills-uzycie`](skills-uzycie)             |
| Skills, agents and hooks      | Working in parallel                          | [`subagents-uzycie`](subagents-uzycie)       |
| Skills, agents and hooks      | Hooks                                        | [`subagents-uzycie`](subagents-uzycie)       |
| Plugins                       | Plugins – installation and usage             | [`hooks`](hooks)                             |
| Other features                | Rules                                        | [`plugins-uzycie`](plugins-uzycie)           |
| Other features                | Worktree                                     | [`rules`](rules)                             |
| Later chapters                | lessons that work on the project             | [`worktree`](worktree)                       |

## Folders

| Folder                                       | State after lesson                           | What it adds                                                                                                                                                                                                                                          |
|----------------------------------------------|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`starter`](../starter)                      | –                                            | starter project (TanStack Start), the course starting point                                                                                                                                                                                           |
| [`claude-md`](claude-md)                     | How Claude Code "sees" a project – CLAUDE.md | `CLAUDE.md` generated by `/init` plus the Git section                                                                                                                                                                                                 |
| [`modyfikacja-kodu`](modyfikacja-kodu)       | Code modification                            | expense dashboard: categories and expenses tables, migration, sample data, "Add expense" form, business description in `CLAUDE.md`                                                                                                                    |
| [`automatyzacja-pracy`](automatyzacja-pracy) | Work automation                              | `/commit` and `/create-pr` skills in `.claude/skills/`, expense count in the summary card                                                                                                                                                             |
| [`mcp-konfiguracja`](mcp-konfiguracja)       | MCP - configuration                          | `context7` server in `.mcp.json`, "MCP servers" section in `CLAUDE.md`                                                                                                                                                                                |
| [`mcp-uzycie`](mcp-uzycie)                   | MCP usage in a project                       | `/categories` page (add, rename, recolour, delete categories without expenses), validation tests                                                                                                                                                      |
| [`skills-uzycie`](skills-uzycie)             | Skills – usage                               | `expenses-report` (spending report with a script and a template) and `frontend-design` (from `anthropics/skills`) skills in `.claude/skills/`, restyled `/categories` page                                                                            |
| [`subagents-uzycie`](subagents-uzycie)       | Subagents – usage                            | `design-reviewer` and `security-reviewer` agents (with `model: opus` and the `owasp-security` skill) in `.claude/agents/`, `owasp-security` skill in `.claude/skills/`                                                                                |
| [`hooks`](hooks)                             | Hooks                                        | hooks in `.claude/settings.json`: `PreToolUse` blocks edits to generated files (`src/routeTree.gen.ts`, migrations in `drizzle/`), `PostToolUse` formats the edited file with Biome; scripts in `.claude/hooks/`                                      |
| [`plugins-uzycie`](plugins-uzycie)           | Plugins – installation and usage             | CI workflow in `.github/workflows/ci.yml` (Biome lint, tests, build), `devops-skills@akin-ozer` plugin enabled in `.claude/settings.json`                                                                                                             |
| [`rules`](rules)                             | Rules                                        | rules with a `paths` field in `.claude/rules/` (`charts.md`, `i18n.md`) instead of the chart and translation sections in `CLAUDE.md`                                                                                                                  |
| [`worktree`](worktree)                       | Worktree                                     | `.claude/worktrees/` in `.gitignore`, `.worktreeinclude` (copies `.env.local` and `dev.db` into a new worktree), dashboard subtitle in the present tense (changed in a worktree); `worktree.baseRef: "head"` in `.claude/settings.local.json.example` |

The files come from the recordings, so the parts written by Claude (for example `CLAUDE.md`) will differ from what you get in your own session. Treat them as an example state, not as a reference to compare against.

To copy a stage into a fresh repository:

```
git clone --depth 1 https://github.com/pnowy/claude-course.git
cp -r claude-course/home-budget/claude-md home-budget
cd home-budget
echo "DATABASE_URL=\"dev.db\"" >> .env.local
npm install
git init
```

From the `modyfikacja-kodu` stage on, create the database and load the sample data with `npm run db:migrate && npm run db:seed`.

From the `mcp-konfiguracja` stage on, the `db` database server is in local scope (outside the repository), so add it yourself in the project directory:

```
claude mcp add db -- npx -y @bytebase/dbhub@1.6.0 --dsn "sqlite://$PWD/dev.db"
```

From the `mcp-uzycie` stage on, the `db` tool approvals from the recording are in `.claude/settings.local.json.example`. The real `.claude/settings.local.json` is private and stays out of the repository. Claude Code creates it when you choose "Yes, and don't ask again" in the approval prompt. The example is for comparison only. If you copy it to `settings.local.json`, you skip the approval prompt for the `context7` server.

From the `hooks` stage on, the hook scripts need `jq` (on macOS `brew install jq`). After copying the stage, make sure they are executable: `chmod +x .claude/hooks/*.sh`.

From the `plugins-uzycie` stage on, the project enables the `devops-skills` plugin. Install the plugin on your machine: `claude plugin marketplace add akin-ozer/cc-devops-skills`, then `claude plugin install devops-skills@akin-ozer --scope project`.
