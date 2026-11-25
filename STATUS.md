# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-25

**Aktives Issue:** Milestone 1 — #34 Mail, #3 Deployment, #4 eigene Installation je Verein, #2 Theme, #33 GitHub-Mirror
**Erledigt diese Sitzung:** Projekt aus der Vorlage abgeleitet und in `main` (PR #47, #48, CI grün, Issue #1 zu). Auf `feature/mail-und-konfiguration`: `deploy.sh` mit `.env.deploy.dist` (Build im Docker-Worktree, `upload` und `remote` nur mit `--go`), `docs/mail.md`, `docs/neuer-verein.md`. Im DDEV bzw. lokal geprüft: Testmail kommt in Mailpit an, `deploy.sh build` läuft durch (Composer ohne Dev-Pakete, Website- und Admin-Build), Theme-API antwortet für eine Rolle nur mit Sprache `de` ohne 403.
**Nächster Schritt:** PR dieses Branchs mergen. Danach braucht Milestone 1 Entscheidungen und Angaben von Christian (siehe unten), anschließend Milestone 2 und der Bundle-Bau.
**Blocker / Offene Fragen:** GitHub-Repo für dieses Projekt anlegen und Mirror eintragen (#33), KAS-Daten (Account, Domain, Subdomain-Wildcard) für `docs/deployment.md`, Logo, Farben und Schriften für das Theme, Absender-Mailadresse, SPF und DKIM, Repo je Verein oder Branch (`docs/neuer-verein.md`), Domain für Küps.
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. `composer audit` meldet 9 Advisories für `twig/twig` < 3.31.1 (heute gemeldet), In der Vorlage mit twig/twig 3.31.1 behoben (PR #20) und hier gemergt. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
