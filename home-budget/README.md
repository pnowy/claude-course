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
| Kolejne rozdziały            | lekcje, w których pracujemy na projekcie    | [`mcp-konfiguracja`](mcp-konfiguracja)       |

## Foldery

| Folder                                       | Stan po lekcji                              | Co dodaje                                                                                                                          |
|----------------------------------------------|---------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| [`starter`](../starter)                      | –                                           | projekt startowy (TanStack Start), punkt wyjścia kursu                                                                             |
| [`claude-md`](claude-md)                     | Jak Claude Code „widzi” projekt – CLAUDE.md | `CLAUDE.md` wygenerowany przez `/init` oraz sekcja Git                                                                             |
| [`modyfikacja-kodu`](modyfikacja-kodu)       | Modyfikacja kodu                            | dashboard wydatków: tabele kategorii i wydatków, migracja, przykładowe dane, formularz „Add expense”, opis biznesowy w `CLAUDE.md` |
| [`automatyzacja-pracy`](automatyzacja-pracy) | Automatyzacja pracy                         | skille `/commit` i `/create-pr` w `.claude/skills/`, liczba wydatków w karcie podsumowania                                         |
| [`mcp-konfiguracja`](mcp-konfiguracja)       | MCP - konfiguracja                          | serwer `context7` w `.mcp.json`, sekcja „MCP servers” w `CLAUDE.md`                                                                |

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
| Later chapters                | lessons that work on the project             | [`mcp-konfiguracja`](mcp-konfiguracja)       |

## Folders

| Folder                                       | State after lesson                           | What it adds                                                                                                                       |
|----------------------------------------------|----------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------|
| [`starter`](../starter)                      | –                                            | starter project (TanStack Start), the course starting point                                                                        |
| [`claude-md`](claude-md)                     | How Claude Code "sees" a project – CLAUDE.md | `CLAUDE.md` generated by `/init` plus the Git section                                                                              |
| [`modyfikacja-kodu`](modyfikacja-kodu)       | Code modification                            | expense dashboard: categories and expenses tables, migration, sample data, "Add expense" form, business description in `CLAUDE.md` |
| [`automatyzacja-pracy`](automatyzacja-pracy) | Work automation                              | `/commit` and `/create-pr` skills in `.claude/skills/`, expense count in the summary card                                          |
| [`mcp-konfiguracja`](mcp-konfiguracja)       | MCP - configuration                          | `context7` server in `.mcp.json`, "MCP servers" section in `CLAUDE.md`                                                             |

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
