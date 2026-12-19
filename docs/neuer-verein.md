# Neuer Verein

Jeder Verein bekommt eine **eigene Installation**: eigene Datenbank, eigener Webspace, eigene Domain. Der Code ist überall derselbe, die Unterschiede liegen in der Konfiguration.

> **Stand 2026-11-25:** Entwurf. Der Weg „eigenes Repo je Verein“ ist ein Vorschlag und noch nicht entschieden (siehe „Offen“). Das Bundle `wsc/sulu-schaufenster-bundle` hat noch keine Funktionen, die Punkte zu Kontingenten und globalen Einstellungen kommen mit Milestone 3 und 5.

## Was ist Konfiguration, was ist Code?

| Konfiguration (je Verein) | Wo | Code (für alle gleich) |
|---|---|---|
| Name der Gemeinschaft, Domains | `config/webspaces/website.xml` | Entities, Admin, Workflow, Slideshow im Bundle |
| Absender, SMTP, Datenbank, Geheimnisse | `.env.local` auf dem Server (`docs/deployment.md`, `docs/mail.md`) | Seiten-Templates, Blöcke |
| Logo, Farben, Schriften, Header, Footer | Theme-Einstellungen im Sulu-Admin | Theme-Bundle, Extrablocks |
| Standard-Kontingente X und Y, Prüfpflicht-Standard, Sammeladresse für Benachrichtigungen | globale Einstellungen im Sulu-Admin (kommt mit dem Bundle) | Prüf- und Freigabelogik |
| Monitore (Name, Intervall, Ausrichtung, Auflösung) | Sulu-Admin | Slideshow-Frontend |
| Mitglieder, Branchen | Sulu-Admin, CSV-Import | |
| Rechtstexte (Impressum, Datenschutz) | Seiten im Sulu-Admin | |

Was ein Verein ändern können soll, gehört in den Admin oder in die `.env.local`, nicht in Code und nicht in Dateien des Repos.

## Ablauf (Vorschlag)

1. Leeres Repo `SuluProjekt_<Verein>` in Forgejo anlegen.
2. Wie bei der Vorlage (`docs/installation.md`, Abschnitt 0), aber mit diesem Projekt als Quelle:

   ```bash
   git clone https://git.web-seo-consulting.eu/Komplett-Projekte/SuluProjekt_Schaufenster.git SuluProjekt_<Verein>
   cd SuluProjekt_<Verein>
   git remote rename origin schaufenster
   git remote add origin https://git.web-seo-consulting.eu/Komplett-Projekte/SuluProjekt_<Verein>.git
   git config remote.schaufenster.tagOpt --no-tags
   git tag -d $(git tag)
   ```

3. Die Werte der Tabelle in `docs/installation.md` (Abschnitt 0) auf den Verein umstellen: `composer.json`, DDEV-Name, Dev-Domain, Webspace-XML mit Domain, Theme-Name, `robots.txt`, Kopfzeilen von CI und Dependabot, `Projekt.md`, `STATUS.md`, `README.md`.
4. Hosting nach `docs/deployment.md` einrichten (KAS, SSH, `.env.local` mit `TRUSTED_HOSTS`, `ALTCHA_HMAC_KEY`, Cronjob).
5. Erstinstallation und Theme-Einstellungen, danach Mitglieder per CSV importieren.

## Updates

- **Bundle:** `composer update wsc/sulu-schaufenster-bundle` im Verein-Projekt, dann Migrationen und Deployment.
- **Projekt (Sulu, Symfony, Blöcke, CI, Doku):** `git fetch schaufenster && git merge schaufenster/main` auf einem eigenen Branch, wie in `docs/vorlage-updates.md` beschrieben. Das Schaufenster-Projekt holt seinerseits die Vorlage per `git merge vorlage/main`.

## Offen

- Eigenes Repo je Verein (Vorschlag oben) oder ein Branch je Verein im Schaufenster-Repo? Ein Branch je Verein mischt Vereinsdaten in dieses Repo und macht Merges unübersichtlich, deshalb der Vorschlag mit eigenem Repo.
- Ist Küps selbst das erste „Verein-Projekt“ (Ableitung von diesem Repo) oder läuft Küps direkt aus `SuluProjekt_Schaufenster`?
