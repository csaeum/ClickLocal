# STATUS – Schaufenster

> Beschreibt immer nur den **aktuellen Moment**. Geschichte steht in Git und in den Issues.
> Hintergrund: `Projekt.md`, Aufgaben: Forgejo-Issues (Milestones 1 bis 8).

## Aktueller Stand — 2026-11-25

**Projekt (dieses Repo):** Milestone 2 ist gemergt: Seitenvorlagen `schaufenster_mitglied_a` und `_b` (Titel und URL für Mitglieder gesperrt), Mitglieder-Übersicht mit Branchenfilter und Karte, SEO mit LocalBusiness. Dokumentiert in `docs/mitglieder-templates.md`.
**Bundle `wsc/sulu-schaufenster-bundle`** (Repo `Sulu-Bundles/wsc_sulubundle_schaufenster`, dort `STATUS.md` und `docs/einrichtung-projekt.md`): Mitglieder anlegen mit Seite, Rolle, Ordner, Benutzer und Einladung, CSV-Import, "Meine Organisation" und "Meine Seite" für Mitglieder, Löschen mit allem, Pausieren und Fortsetzen, Prüfpflicht (Entwurf statt Veröffentlichen, Mail an die Admins, Hinweis "Zu prüfen" in der Mitglieder-Liste), Kontaktformular je Mitglied (eigenes Formular, Mail nur an das Mitglied, Löschen mit allem), Titel und URL folgen dem Namen (alte URL leitet mit 301 weiter). Im Browser geprüft: Anlegen, Pausieren, Prüfpflicht, Löschen mit Aufzählung, Hinweis in der Liste.
**Einbindung im Projekt:** Bundle `^2026.11` ist per `vcs` eingebunden (Release `v2026-11-18`: Mitglieder, Kontaktformular, Monitore, Slides samt Kontingenten, „Meine Slides“ mit Vorschau und Upload-Bedingungen, Admin-Slides, Prüfansicht für Slides und Seiten mit Protokoll, Playlist und Slideshow mit Heartbeat). Das Template der Mitglieder-Seite zeigt das Formular.
**Nächster Schritt:** Milestone 5 abschließen: Admin-Slides (#42), Vorschau (#40) und Upload-Bedingungen (#41) sind gebaut. Offen in Milestone 5: Link auf die Bedingungsseite (#41), Caching der Slideshow (#20), Online-Anzeige in der Monitor-Liste (#39). Milestone 6 (Freigabe und Automation) läuft: Prüfansicht für Slides (#22, #23), Protokoll (#43) und Seiten (#38) sind gebaut. Zeitsteuerung (#25) ist gebaut (Wiederholung offen, Ablauf-Hinweis per Cron `schaufenster:slides:ablauf-melden`, PHP-Zeitzone Europe/Berlin). Zähler im Menü (#24) ist gebaut (Anzeige im Browser noch ungeprüft, keine Sammel-Mail über mehrere Mitglieder). Die Rechte „Admin-Slides“, „Slides prüfen“, „Seiten prüfen“ und „Protokoll“ bekommt die Admin-Rolle nicht von selbst, je Installation von Hand ergänzen. Die Slideshow läuft unter `/monitor/<kennung>` (Route in `config/routes/wsc_schaufenster.yaml`); Subdomains der Monitore bei All-Inkl sind noch zu klären.
**Blocker / Offene Fragen:**
- Milestone 1: GitHub-Repo für dieses Projekt (#33), KAS-Daten (#3), Logo, Farben, Schriften (#2), Absender und SPF/DKIM (#34), Repo je Verein (#4), Domain für Küps.
- Vor Go-live: Theme auf getaggtes `^3.0` umstellen und den Locale-Bug neu prüfen.
- Die Admin-Rolle braucht je Installation von Hand das Recht "Schaufenster → Mitglieder" (`docs/einrichtung-projekt.md` im Bundle).
**Stolperfallen:** `composer install` entfernt den Block `@wsc/sulubundle-tailwindthemeextrablocks` aus `assets/controllers.json`: mit `git checkout assets/controllers.json` zurücksetzen. Die Vorlage-eigenen Dateien (`src/`, `migrations/`, `config/packages/` usw.) nicht anfassen, sonst gibt es Merge-Konflikte. Migrationen nur nach ausdrücklicher Bestätigung ausführen. Das Bundle bringt eine eigene Migration für die Tabelle `wsc_schaufenster_mitglieder` mit, auf einer frischen Datenbank erst nach Bestätigung ausführen. Mitglieder, die vor `v2026-11-2` angelegt wurden, haben kein Kontaktformular (`form_id` leer). Ab `v2026-11-5` gibt es weitere Migrationen (Einstellungen, Monitore, Slides, Einstellungs-Spalte für die Slide-Prüfung, ab `v2026-11-13` Zeitpunkt der Rechte-Bestätigung), ebenfalls nur nach Bestätigung ausführen. Neues Recht „Meine Slides“ bekommen bestehende Mitglieder-Rollen nicht von selbst, die Rechte „Admin-Slides“, „Slides prüfen“ und „Protokoll“ bekommt die Admin-Rolle nicht von selbst. Neue Rechte (Meine Anfragen, Einstellungen) bekommen bestehende Rollen nicht von selbst, siehe `docs/einrichtung-projekt.md` im Bundle (Abschnitte 9 und 10). Für die Löschfrist der Formular-Einträge gehört der Cron `schaufenster:anfragen:aufraeumen --apply` auf den Server. Beide Repos sind öffentlich; Kundennamen in der Historie (`wunschschreiner.eu`) sind bewusst nicht umgeschrieben.

## Streng beachten (prüft kein Test)

- Quellcode nur unter `Forgejo/Komplett-Projekte/` bearbeiten, nie im DDEV-Verzeichnis unter `ddev/`.
- Migrationen nie ohne ausdrückliche Bestätigung ausführen.
- Jede neue Quelldatei bekommt den AGPL-Header.
- Webspace-Key bleibt `website`.
