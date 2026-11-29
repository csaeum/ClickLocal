# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-25

**Projekt (dieses Repo):** Milestone 2 ist gemergt: Seitenvorlagen `schaufenster_mitglied_a` und `_b` (Titel und URL für Mitglieder gesperrt), Mitglieder-Übersicht mit Branchenfilter und Karte, SEO mit LocalBusiness. Dokumentiert in `docs/mitglieder-templates.md`.
**Bundle `wsc/sulu-schaufenster-bundle`** (Repo `Sulu-Bundles/wsc_sulubundle_schaufenster`, dort `STATUS.md` und `docs/einrichtung-projekt.md`): Mitglieder anlegen mit Seite, Rolle, Ordner, Benutzer und Einladung, CSV-Import, "Meine Organisation" und "Meine Seite" für Mitglieder, Löschen mit allem, Pausieren und Fortsetzen, Prüfpflicht (Entwurf statt Veröffentlichen, Mail an die Admins, Hinweis "Zu prüfen" in der Mitglieder-Liste), Kontaktformular je Mitglied (eigenes Formular, Mail nur an das Mitglied, Löschen mit allem), Titel und URL folgen dem Namen (alte URL leitet mit 301 weiter). Im Browser geprüft: Anlegen, Pausieren, Prüfpflicht, Löschen mit Aufzählung, Hinweis in der Liste.
**Einbindung im Projekt:** Bundle `^2026.11` ist per `vcs` eingebunden (Release `v2026-11-6`: Kontaktformular je Mitglied, „Meine Anfragen“, Löschfrist, Zeitprüfung gegen Spam, Einstellungen „Allgemein“, Monitor-Verwaltung). Das Template der Mitglieder-Seite zeigt das Formular.
**Nächster Schritt:** Milestone 4 abschließen: „Meine Anfragen“ für Mitglieder (das Form-Bundle kennt nur ein globales Recht), Löschfrist für Einträge, Zeitprüfung gegen Spam. Danach Milestone 3 (reduzierter Admin, bebilderte Kurzanleitung).
**Blocker / Offene Fragen:**
- Milestone 1: GitHub-Repo für dieses Projekt (#33), KAS-Daten (#3), Logo, Farben, Schriften (#2), Absender und SPF/DKIM (#34), Repo je Verein (#4), Domain für Küps.
- Vor Go-live: Theme auf getaggtes `^3.0` umstellen und den Locale-Bug neu prüfen.
- Die Admin-Rolle braucht je Installation von Hand das Recht "Schaufenster → Mitglieder" (`docs/einrichtung-projekt.md` im Bundle).
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen. Das Bundle bringt eine eigene Migration für die Tabelle `wsc_schaufenster_mitglieder` mit, auf einer frischen Datenbank erst nach Bestätigung ausführen. Mitglieder, die vor `v2026-11-2` angelegt wurden, haben kein Kontaktformular (`form_id` leer). Ab `v2026-11-5` gibt es eine zweite Migration (`wsc_schaufenster_einstellungen`), ebenfalls nur nach Bestätigung ausführen. Ab `v2026-11-6` gibt es eine dritte (`wsc_schaufenster_monitore`), ebenso. Neue Rechte (Meine Anfragen, Einstellungen, Monitore) bekommen bestehende Rollen nicht von selbst, siehe `docs/einrichtung-projekt.md` im Bundle (Abschnitte 9 und 10). Für die Löschfrist der Formular-Einträge gehört der Cron `schaufenster:anfragen:aufraeumen --apply` auf den Server. Beide Repos sind öffentlich; Kundennamen in der Historie (`wunschschreiner.eu`) sind bewusst nicht umgeschrieben.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
