# budget-spent

Mod z lekcji o modach. Dodaje polecenie `/spent`, które pokazuje sumę wydatków z bieżącego miesiąca z bazy `dev.db` projektu budżetu domowego, bez udziału modelu. Kod napisał Claude ze skillem `plugin-authoring` (Claude Code 2.1.322).

Uruchomienie na jedną sesję:

```bash
claude --plugin-dir /ścieżka/do/claude-course/mods/budget-spent
```

Ścieżka do bazy to opcja `dbPath` w `.claude-plugin/plugin.json` (domyślnie ścieżka z nagrania, `/home/ubuntu/code/home-budget/dev.db`). Zmień ją na ścieżkę do `dev.db` w swoim etapie projektu. Wymaga Node.js 22 (wbudowany `node:sqlite`). Katalog `.claude-plugin/types/` z deklaracjami typów Claude Code tworzy sam, nie ma go w repozytorium.

Mod działa z Twoimi uprawnieniami. Przed uruchomieniem przejrzyj `hooks/register.ts` albo sprawdź go poleceniem `claude plugin validate`.

---

The mod from the lesson about mods. It adds a `/spent` command that shows this month's total spending from the home budget `dev.db`, with no Claude turn. Claude wrote it with the `plugin-authoring` skill (Claude Code 2.1.322).

Run it for one session:

```bash
claude --plugin-dir /path/to/claude-course/mods/budget-spent
```

The database path is the `dbPath` option in `.claude-plugin/plugin.json` (by default the path from the recording, `/home/ubuntu/code/home-budget/dev.db`). Change it to the `dev.db` of your project stage. Needs Node.js 22 (built-in `node:sqlite`). Claude Code creates the `.claude-plugin/types/` directory with its type declarations itself; it is not in the repository.

The mod runs with your permissions. Review `hooks/register.ts` or check it with `claude plugin validate` before you run it.
