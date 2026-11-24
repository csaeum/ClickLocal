# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-24

**Aktives Issue:** #1 — Projekt aus SuluProjekt_Vorlage ableiten und in DDEV starten
**Erledigt diese Sitzung:** `main` ist der unveränderte Stand der Vorlage (Remote `vorlage`). Auf `feature/projekt-aus-vorlage` sind Namen, DDEV-Projekt, Dev-Domain, Theme (`wsc/schaufenster`) und Kopfzeilen angepasst, `Projekt.md` beschreibt das Schaufenster.
**Nächster Schritt:** `composer.lock`-Hash aktualisieren (`composer update --lock`), DDEV starten und nach `docs/installation.md` einrichten (Schlüssel, `sulu:build dev`, Assets, Theme), Prüfungen aus Abschnitt 7 laufen lassen, danach Pull Request.
**Blocker / Offene Fragen:** Domain der Installation für Küps (bis dahin `example.com`), Absender-Mailadresse, KAS-Daten für `docs/deployment.md`.
**Stolperfallen:** Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
