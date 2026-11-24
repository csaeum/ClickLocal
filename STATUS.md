# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-24

**Aktives Issue:** #1 — Projekt aus SuluProjekt_Vorlage ableiten und in DDEV starten
**Erledigt diese Sitzung:** Projekt aus der Vorlage abgeleitet (Namen, DDEV `sulu-schaufenster`, Theme `wsc/schaufenster`). Im DDEV geprüft: `composer install`, MCP-Schlüssel, Website- und Admin-Build, `sulu:build dev`, Migrationen markiert, `schema:validate` in sync, `sulu:page:initialize`, Theme `corporate` installiert und kompiliert, Theme-Check grün. `/` 200, `/admin/` 200, OAuth-Metadaten 200, `POST /admin/mcp` 401. php-cs, PHPStan, Rector und twig-cs sauber.
**Nächster Schritt:** PR von `feature/projekt-aus-vorlage` mergen (Issue #1). Danach im Admin der Rolle „User“ die Sprache `de` geben (Benutzer `admin`, nur lokal), dann Milestone 2 (Mitglieder-Templates) und der Bundle-Bau.
**Blocker / Offene Fragen:** Domain der Installation für Küps (bis dahin `example.com`), Absender-Mailadresse, KAS-Daten für `docs/deployment.md`.
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. `composer audit` meldet 9 Advisories für `twig/twig` < 3.31.1 (heute gemeldet), In der Vorlage mit twig/twig 3.31.1 behoben (PR #20) und hier gemergt. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
