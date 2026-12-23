# ClickLocal

> Sulu-CMS-Projekt für Vereine, Werbegemeinschaften und Institutionen: Mitglieder-Seiten, Kontaktformulare und Monitor-Slideshow für Werbung.

Erster Einsatz: Werbegemeinschaft Küps (https://einkaufen-kueps.de/)
Repo: `Komplett-Projekte/SuluProjekt_ClickLocal`
Basis: `Komplett-Projekte/SuluProjekt_Vorlage` (siehe Abschnitt 4)

---

## 1. Ziel

Ein wiederverwendbares Sulu-Projekt, mit dem eine Gemeinschaft (Verein, Werbegemeinschaft, Institution) ihre Mitglieder im Internet darstellt. Jedes Mitglied pflegt seine eigene Seite selbst. Zusätzlich laufen Monitore (z. B. in Schaufenstern oder Rathaus), auf denen die Mitglieder per Bild-Slides werben.

**Mehrfach einsetzbar:** Jeder Verein bekommt eine **eigene Installation** (eigene Datenbank, eigener Webspace, eigene Domain). Der Code ist derselbe, Unterschiede liegen in der Konfiguration (Name, Logo, Farben, Kontingente, Adressen). Updates kommen per `git merge` aus diesem Repo bzw. der Vorlage.

## 2. Rollen

| Rolle | Rechte |
|---|---|
| Admin | Darf alles (Seiten, Mitglieder, Monitore, Slides, Blog, Rechtliches, Freigaben) |
| Mitglied | Darf nur die eigene Seite, das eigene Kontaktformular und die eigenen Slide-Bilder bearbeiten |
| Besucher | Öffentliche Website, Kontaktformular |

## 3. Funktionen

### 3.1 Mitglieder-Seiten
- Jedes Mitglied bekommt eine eigene Seite unterhalb von z. B. `/mitglieder/<name>`.
- Struktur wird vom Admin vorgegeben: **1–2 Seitentemplates (Layouts)**.
- Innerhalb des Layouts befüllt das Mitglied die Content-Blöcke selbst (Text, Bild, Galerie, Öffnungszeiten, Karte, Links usw.).
- Block-Auswahl pro Template begrenzt, damit das Design stabil bleibt.
- Mitglieder-Übersichtsseite (Liste/Kacheln, Filter nach Branche, optional Karte mit dem Block `locations`).
- **Freigabe wie bei Slides:** Standard ist „Mitglied darf direkt veröffentlichen“. Bei gesetztem Flag „Prüfung erforderlich“ darf das Mitglied nur Entwürfe speichern, Admins werden benachrichtigt und veröffentlichen (Umsetzung über das Sulu-Recht „live“, im Detail beim Issue klären).
- Beim Anlegen eines Mitglieds wird automatisch alles Nötige erzeugt (Seite, Rolle mit Rechten nur auf die eigene Seite, Kontaktformular, Sulu-User), per Event-Subscriber. Das Mitglied bekommt eine Einladungs-Mail und kann sein Passwort selbst setzen und zurücksetzen.
- **Deaktivieren:** Ein Mitglied kann pausiert werden. Seite geht offline, Slides werden aus den Monitoren genommen, Login gesperrt, nichts wird gelöscht.
- **Löschen:** Beim Löschen eines Mitglieds wird alles mitgelöscht (Seite, Rolle, User, Formular samt Einträgen, Slides, Bilddateien inkl. generierter Thumbnails). Vorher Sicherheitsabfrage, die auflistet, was gelöscht wird.
- **Import:** Mitglieder lassen sich per CSV anlegen (Start in Küps mit vielen Mitgliedern).

### 3.2 Kontaktformular pro Mitglied
- Jedes Mitglied hat ein eigenes Kontaktformular auf seiner Seite.
- Mails aus diesem Formular gehen an die E-Mail-Adresse des jeweiligen Mitglieds.
- Spam-Schutz (Honeypot/Zeitprüfung, DSGVO-konform ohne Google), Einwilligungs-Checkbox, Speicherung optional mit automatischer Löschfrist.

### 3.3 Monitor-Slideshow
- Auf den Monitoren laufen die Slides **aller** Mitglieder. Ein Mitglied darf aber nur **seine eigenen** Slides bearbeiten oder austauschen.
- **Kontingente:**
  - **X** = Anzahl Slides, die ein Mitglied insgesamt hochladen darf (Standard 100).
  - **Y** = Anzahl Slides, die ein Mitglied pro Monitor gleichzeitig veröffentlichen darf (Standard 5).
  - Beide überschreibbar pro Mitglied, Y zusätzlich pro Monitor.
- Monitore rufen eine feste URL auf dem Pfad der Hauptdomain auf, z. B. `https://domain.de/monitor/<kennung>` (keine eigenen Subdomains, entschieden am 2026-12-19).
- Alle **5 Sekunden** wechselt der Slide (Intervall pro Monitor konfigurierbar).
- Es können **beliebig viele Monitore** angelegt werden (Admin). Ein Monitor hat Name, Kennung, Intervall, **Ausrichtung** (Quer-/Hochformat) und **Auflösung**. Daraus ergeben sich Bildvorgaben und Zuschnitt.
- **Admin-Slides:** Die Gemeinschaft kann eigene Slides schalten (z. B. Weihnachtsmarkt, Sponsoren), die keinem Mitglied gehören. Für sie gelten **weder X noch Y**, sie brauchen keine Freigabe und werden nur von Admins bearbeitet.
- Das Mitglied wählt pro Slide, auf welchen Monitoren sie läuft (im Rahmen von Y) und sieht vor der Veröffentlichung eine **Vorschau**.
- Slides sind per **Automation** aktivierbar bzw. deaktivierbar (zeitgesteuert, von–bis).
- **Freigabe-Workflow:**
  - Status einer Slide: `entwurf` → `zur_pruefung` → `freigegeben` bzw. `abgelehnt` (mit Begründung).
  - Nur `freigegebene` Slides laufen auf den Monitoren.
  - Standard: automatische Freigabe (global und pro Mitglied über das Flag „Prüfung erforderlich“ umschaltbar).
  - Bei Prüfpflicht gehen neue oder geänderte Slides auf `zur_pruefung` und lösen eine **Benachrichtigung an die Admins** aus: **E-Mail und Hinweis im Sulu-Admin**.
  - Ändert ein Mitglied eine bereits freigegebene Slide, fällt sie bei Prüfpflicht zurück auf `zur_pruefung`.
  - Admin kann jede Slide jederzeit sperren. Freigaben und Sperren werden protokolliert (wer, wann).
- **Upload-Bedingungen:** Beim Hochladen bestätigt das Mitglied die Bildrechte und, falls Personen abgebildet sind, deren Einwilligung (Nutzungsbedingungen).
- Vollbild-Ansicht, ohne Navigation, automatischer Reload bei Änderungen, robust bei Netzausfall, Fallback-Slide wenn nichts läuft.
- **Monitor-Status:** Admin sieht, wann sich ein Monitor zuletzt gemeldet hat (Heartbeat).

### 3.4 Allgemeine Inhalte
- Impressum, Datenschutz
- Blog / News (Artikeltypen des Theme-Bundles)
- Weitere freie Seiten (Startseite, Über uns, Veranstaltungen usw.)
- SEO: Sitemap, Meta-Daten, Open Graph, strukturierte Daten `LocalBusiness` für Mitglieder-Seiten
- Cookie-Einwilligung nur, wo nötig (OSM-Karten, YouTube) über das Consent-Bundle. walkerOS-Tagging standardmäßig aus.

### 3.5 Rechte
- Mitglieder sehen und bearbeiten ausschließlich ihre eigenen Seiten und Slide-Bilder.
- Admin hat Zugriff auf alles.
- Der Sulu-Admin ist für Laien komplex: Mitglieder bekommen einen **reduzierten Admin** (nur eigene Seite, eigene Slides, eigene Formular-Einträge) und eine bebilderte Kurzanleitung.

## 4. Technischer Ansatz

**Basis ist `SuluProjekt_Vorlage`.** Das Projekt entsteht nach `docs/installation.md`, Abschnitt 0 („Neues Projekt aus der Vorlage“). Gemeinsame Änderungen (Sulu, Symfony, Bundles, CI, Doku) kommen per `git merge vorlage/main`, siehe `docs/vorlage-updates.md` der Vorlage.

| Thema | Entscheidung |
|---|---|
| CMS | Sulu 3.x (Vorlage: `~3.0.11`), Symfony 7.4, PHP 8.4 |
| Datenbank | MariaDB. Auf All-Inkl 10.6, DDEV nutzt dieselbe Hauptversion (Vorlage-Vorgabe) |
| Theme | `itech-world/sulu-tailwind-theme-bundle` ([steeven-th/SuluTailwindThemeBundle](https://github.com/steeven-th/SuluTailwindThemeBundle)), Vorlage nutzt `dev-feat/3.0.0`. Vor Go-live auf getaggtes `^3.0` umstellen. |
| Zusatzblöcke | `wsc/sulubundle-tailwindthemeextrablocks` (`columns`, `locations`) |
| Cookie-Banner | `wsc/sulu-orestbida-cookie-consent-bundle` |
| Tracking | `wsc/sulu-walkeros-bundle` (standardmäßig aus, pro Webspace im Admin schaltbar) |
| Formulare | `sulu/form-bundle` ^3.0.1, pro Mitglied ein Formular mit eigenem Empfänger |
| Automation | `sulu/automation-bundle` ^3.0.1, Cron über das KAS des Hosters |
| Slides/Monitore/Mitglieder | Eigenes Bundle `WSC_SuluBundle_ClickLocal` (Repo unter `Sulu-Bundles/`, Namespace `WSC\SuluClickLocal`) mit Entities, Admin-Ansicht, Freigabe-Workflow, Benachrichtigungen und Slideshow-Controller samt kleinem JS-Slider. Das Projekt bindet es per Composer ein und hält nur Konfiguration, Templates und Theme. |
| Monitor-Adressen | `https://domain.de/monitor/<kennung>`: Die Kennung des Monitors steht im Pfad, eine Route im Bundle liefert die Slideshow. Keine Subdomains, deshalb keine KAS-Einträge und nur ein TLS-Zertifikat (Entscheidung 2026-12-19). |
| Admin-Benachrichtigung | E-Mail an **alle Benutzer mit Admin-Rolle** (keine feste Adresse), zusätzlich Hinweis im Sulu-Admin. Optional eine zusätzliche Sammeladresse in den Einstellungen. |
| Hosting | **Webspace per SSH** (Shared Hosting; Küps: All-Inkl), Deployment mit `rsync` und SSH-Befehlen. Kein Docker, kein Node, kein dauerhafter Prozess auf dem Server. Docker/Traefik aus der Vorlage bleibt optional. |
| Entwicklung | DDEV lokal, Quellcode in `Forgejo/Komplett-Projekte/`, DDEV-Kopie unter `ddev/` nur zum Testen |
| Git | Forgejo primär, privater Push-Mirror nach GitHub, CI auf dem Forgejo-Runner |
| Lizenz | AGPL v3 |
| Vendor-Prefix | WSC |

### Regeln für neue Blöcke
Neue Blöcke werden zuerst gegen die vorhandenen des Theme-Bundles und der Extrablocks geprüft. Ist ein Block allgemein brauchbar, kommt er nach `wsc_sulubundle_tailwindthemeextrablocks`. Nur wirklich ClickLocal-spezifische Blöcke (z. B. Mitglieder-Kacheln) bleiben in diesem Repo bzw. im ClickLocal-Bundle.

### Bekannte Eigenheiten
- **Locale-Bug im Theme-Bundle** (hartcodiertes `en` führt bei rein deutschen Webspaces zu 403): Geprüft am 2026-11-24. Auf `feat/3.0.0` (Commit `6b4078d`, von der Vorlage genutzt) **behoben**, auf `main` und im Stable-Release `v2.4.1` **noch vorhanden**. Beim Umstieg auf das getaggte `^3.0` neu prüfen.
- Auf dem Shared Hosting gibt es keinen Messenger-Worker und kein Varnish: Mails werden synchron gesendet, der HTTP-Cache läuft über den Symfony-HttpCache.

## 5. Datenmodell (grob)

- `Mitglied` (Name, Kontakt-E-Mail, Branche, verknüpfte Seite, verknüpfter Sulu-User, Status aktiv/pausiert, `maxSlides` (X, optional), `maxSlidesProMonitor` (Y, optional), `pruefungErforderlich`)
- `Monitor` (Name, Kennung (im Pfad), Intervall, Ausrichtung, Auflösung, `maxSlidesProMitglied` (Y, optional), aktiv, zuletzt gesehen)
- `Slide` (Mitglied, **leer bei Admin-Slides**, Bild, Titel, Status, Ablehnungsgrund, geprüft von/am, Rechte-Bestätigung, aktiv, gültig von/bis)
- `SlideMonitor` (Slide, Monitor, Reihenfolge): Zuordnung, auf welchem Monitor die Slide läuft
- Protokoll der Freigaben und Sperren (Objekt, Aktion, Benutzer, Zeitpunkt)
- Löschkaskade: `Mitglied` → `Slide` → `SlideMonitor` sowie Bilddateien, Seite, Rolle, User, Formular

## 6. Nicht-funktionale Anforderungen

- DSGVO-konform, Hosting in der EU, keine unnötigen externen Dienste
- Mehrfach einsetzbar durch eigene Installation je Verein, Konfiguration statt Code-Anpassung
- Einfache Bedienung für technisch unerfahrene Mitglieder
- Bilder werden automatisch skaliert und optimiert
- Barrierefreiheit der öffentlichen Seiten (BFSG, WCAG 2.1 AA als Ziel)
- Backups von Datenbank und Uploads mit definierter Aufbewahrungsfrist, damit gelöschte Mitglieder nicht dauerhaft in Backups bleiben
- Mailversand über SMTP mit SPF und DKIM
- Definition of Done: Jede Aufgabe wird vor „fertig“ im DDEV geprüft

## 7. Offene Punkte

- [ ] Automation der Slides im Detail (Wiederholung, Zeitzone Europe/Berlin, Hinweis bei Ablauf)
- [ ] Wie werden Mitglieder angelegt (Admin manuell oder Selbstregistrierung)? Aktuell: Admin manuell plus CSV-Import
- [ ] Domain der ersten Installation (Küps)

Entschieden: Freigabe-Workflow, Kontingente (X = 100, Y = 5), Löschkaskade, Deaktivieren, Benachrichtigung per E-Mail und im Admin an alle Admins, eigene Installation je Verein, Hosting per SSH auf Webspace (Küps: All-Inkl), Monitore über den Pfad `/monitor/<kennung>` der Hauptdomain (keine Subdomains), Admin-Slides ohne X/Y-Grenzen, Entities und Slideshow in eigenem Bundle `WSC_SuluBundle_ClickLocal`.

## 8. Meilensteine

Die Meilensteine und Aufgaben stehen als Milestones und Issues in Forgejo. Dort wird der Fortschritt geführt, hier nur die Reihenfolge:

1. Projekt-Setup
2. Mitglieder-Templates und Blöcke
3. Mitglieder und Rechte
4. Kontaktformular pro Mitglied
5. Monitor- und Slide-Verwaltung
6. Freigabe-Workflow und Automation
7. Allgemeine Inhalte
8. Test und Livegang

## 9. Stand der Vorlage und Projektwerte

Stack, Bundles und Stolperfallen der Vorlage stehen in deren `Projekt.md`
(`Komplett-Projekte/SuluProjekt_Vorlage`). Updates kommen per `git merge vorlage/main`
(`docs/vorlage-updates.md`). Wer welche Dateien ändert, regelt die Tabelle dort: Das Projekt ändert
Webspace, Theme, Domains, `Projekt.md`, `STATUS.md` und eigene Dateien, alles Gemeinsame kommt aus der Vorlage.

| Domain | Webspace-Key | Theme | Locale | Dev-URL (DDEV) |
|---|---|---|---|---|
| example.com (Platzhalter bis die Domain feststeht) | `website` | `wsc/clicklocal` | `de` | https://sulu-clicklocal.ddev.site |

- Ein Webspace, `config/webspaces/website.xml`. Der Key `website` bleibt bewusst von der Vorlage übernommen, damit deren Doku und Merges passen.
- DDEV-Projektname: `sulu-clicklocal`, Datenbank MariaDB 10.6 (wie All-Inkl).
- Hosting-Ziel: Shared Hosting (All-Inkl), Ablauf in `docs/deployment.md`. Docker aus der Vorlage bleibt ungenutzt.
- Das eigene Bundle `wsc/sulu-clicklocal-bundle` (Repo `Sulu-Bundles/wsc_sulubundle_clicklocal`) wird per Composer eingebunden, sobald es Inhalt hat. Es ist dann ein projektspezifisches Paket (siehe Konflikt-Hinweis in `docs/vorlage-updates.md`).

## 10. Dokumentation und Projektstand

Abweichung von den globalen Regeln (`base.md`, `git.md`): Das **Wiki** (http://doku.clicklocal.de, MCP-Server `dokuclicklocal`) ist die einzige Quelle für Dokumentation und Projektstand.

- **Im Wiki:** Handbücher (`mitglieder/`, `admin/`), Betrieb (`betrieb/`), Rechtliches (`rechtliches/`) und der Projektstand unter `intern/status`. Der Bereich `intern/` ist nicht öffentlich und wird bei Änderungen an den Seitenregeln neu gegen einen Gast-Abruf geprüft.
- **Im Repo bleibt nur technische Doku:** `docs/` (Installation, Deployment, Docker, Vorlage-Updates, Seiten-Templates, Snippets), `README.md`, `SECURITY.md`, `Projekt.md`, `AGENTS.md`. Dokumentation, die im Wiki steht, wird nicht zusätzlich im Repo abgelegt.
- **Sitzungsbeginn:** `intern/status` im Wiki lesen (ersetzt `STATUS.md`, die nur noch auf das Wiki verweist).
- **Sitzungsende:** `intern/status` aktualisieren (nur der aktuelle Moment, Regeln wie in `base.md` zu `STATUS.md`).
- **Schreiben im Wiki:** erst suchen, bestehende Seite ändern statt neue anlegen, Begründung angeben, Seitenversion mitgeben. Seiten löschen nur auf Zuruf. Keine Passwörter, Tokens oder Kundendaten, auch nicht im internen Bereich.
