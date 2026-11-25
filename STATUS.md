# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-25

**Projekt (dieses Repo):** Milestone 2 ist gemergt: Seitenvorlagen `schaufenster_mitglied_a` und `_b` (Titel und URL für Mitglieder gesperrt), Mitglieder-Übersicht mit Branchenfilter und Karte, SEO mit LocalBusiness. Dokumentiert in `docs/mitglieder-templates.md`.
**Bundle `wsc/sulu-schaufenster-bundle`** (Repo `Sulu-Bundles/wsc_sulubundle_schaufenster`, dort `STATUS.md` und `docs/einrichtung-projekt.md`): Mitglieder anlegen mit Seite, Rolle, Ordner, Benutzer und Einladung, CSV-Import, "Meine Organisation" und "Meine Seite" für Mitglieder, Löschen mit allem, Pausieren und Fortsetzen, Prüfpflicht (Entwurf statt Veröffentlichen, Mail an die Admins, Hinweis "Zu prüfen" in der Mitglieder-Liste), Titel und URL folgen dem Namen (alte URL leitet mit 301 weiter). Im Browser geprüft: Anlegen, Pausieren, Prüfpflicht, Löschen mit Aufzählung, Hinweis in der Liste.
**Einbindung im Projekt:** Noch nicht in `composer.json` auf `main`. Im lokalen DDEV liegt das Bundle als Pfad-Kopie (Branch `local/ddev-schaufenster`, nicht für `main`), samt `config/packages/wsc_schaufenster.yaml`, `config/routes/wsc_schaufenster.yaml` und den Werten in `.env`/`.env.local` (`WSC_SCHAUFENSTER_MEMBERS_PARENT_PAGE`, `WSC_SCHAUFENSTER_MAIL_SENDER`, `WSC_SCHAUFENSTER_NOTIFY_ADDRESS`).
**Nächster Schritt:** Entscheidung, wie das Bundle ins Projekt kommt (siehe Blocker), dann Milestone 3 abschließen (reduzierter Admin, bebilderte Kurzanleitung) und Milestone 4 (Kontaktformular je Mitglied).
**Blocker / Offene Fragen:**
- **Bundle einbinden:** Das Bundle-Repo ist privat, `composer` im DDEV hat dafür keine Zugangsdaten (`could not read Username`). Entweder Repo öffentlich wie die anderen WSC-Bundles, oder ein Zugangstoken für Composer, dazu ein Release-Tag (z. B. `v2026-11-1`) und ein `vcs`-Eintrag in `composer.json`.
- Milestone 1: GitHub-Repo für dieses Projekt (#33), KAS-Daten (#3), Logo, Farben, Schriften (#2), Absender und SPF/DKIM (#34), Repo je Verein (#4), Domain für Küps.
- Vor Go-live: Theme auf getaggtes `^3.0` umstellen und den Locale-Bug neu prüfen.
- Die Admin-Rolle braucht je Installation von Hand das Recht "Schaufenster → Mitglieder" (`docs/einrichtung-projekt.md` im Bundle).
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen. Das Bundle bringt eine eigene Migration für die Tabelle `wsc_schaufenster_mitglieder` mit, vor dem Einbinden auf einer frischen Datenbank prüfen.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
