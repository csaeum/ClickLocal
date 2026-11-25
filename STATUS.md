# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-25

**Aktives Issue:** Milestone 2 — #5 und #6 (Seitentemplates, gebaut), #7 (Blöcke, Bestandsaufnahme in `docs/mitglieder-templates.md`), danach #8 (Übersichtsseite) und #35 (SEO)
**Erledigt diese Sitzung:** Milestone 1 weitgehend (PR #47 bis #49 gemergt). Auf `feature/mitglieder-templates`: Seitenvorlagen `schaufenster_mitglied_a` und `_b` mit gemeinsamem Feld-Fragment, Twig-Ansicht, `docs/mitglieder-templates.md`. Im DDEV per Admin-API geprüft: beide Templates laden, Frontend 200, ein `h1`, Blöcke an der richtigen Stelle, Ausgabe maskiert, Bilder als AVIF/WebP/Original. Twig-, PHP-CS-, PHPStan- und Container-Lint sauber. Testseiten `/mitglieder/baeckerei-muster` (A) und `/mitglieder/friseur-beispiel` (B) und eine Sammlung „Testmedien“ liegen nur in der lokalen Dev-Datenbank.
**Nächster Schritt:** PR mergen. Dann #8 (Mitglieder-Übersicht mit Branchenfilter) und #35 (SEO, LocalBusiness). Visuelle Prüfung in Handy- und Desktopbreite und das Admin-Formular stehen aus, weil auf diesem Rechner kein Browser für Playwright installiert ist.
**Blocker / Offene Fragen:** Milestone 1: GitHub-Repo für dieses Projekt (#33), KAS-Daten (#3), Logo, Farben, Schriften (#2), Absender und SPF/DKIM (#34), Repo je Verein (#4), Domain für Küps.
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. `composer audit` meldet 9 Advisories für `twig/twig` < 3.31.1 (heute gemeldet), In der Vorlage mit twig/twig 3.31.1 behoben (PR #20) und hier gemergt. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
