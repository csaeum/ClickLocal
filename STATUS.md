## Aktueller Stand — 2026-10-23

**Aktives Issue:** noch keins. Issues sind nicht angelegt, der Fahrplan steht in
`Projekt.md` unter „Umsetzungsschritte“.

**Erledigt diese Sitzung:** Projekt-Setup-Check komplett (GitHub-Mirror,
Forgejo-CI mit Gegenprobe, GitHub-Release-Workflow, Dependabot). Danach
Umsetzungsschritt 4 begonnen: Tailwind-Theme-Bundle `dev-feat/3.0.0`
(Commit `11d964a`) installiert, Migration für die Bundle-Tabellen angelegt und
lokal ausgeführt, Website- und Admin-Assets gebaut. Arbeits-Branch ist
`feature/sulu-setup`.

**Nächster Schritt:** Auf `feature/mcp-bundle` ist das MCP-Bundle installiert
und lokal getestet: Claude Code verbindet sich per OAuth (Client per
Client-ID-Metadata-Dokument, Consent im Sulu-Admin), und der Login erzwingt 2FA
(mit Passwort allein liefert `/admin/mcp/authorize` 401 `2fa_required`).
Jetzt `feature/mcp-bundle` in `feature/sulu-setup` übernehmen und mit Schritt 6
weitermachen (Webspace `wunschschreiner`, Theme). Alle Installationsbefehle
stehen in `docs/installation.md`.

**Blocker / Offene Fragen:**
- Ist `pdo_sqlite` auf All-Inkl verfügbar (SEAL Loupe Adapter)? Per SSH mit
  `php -m` prüfen.
- Läuft der MCP-Server (Streamable HTTP + OAuth) auf dem All-Inkl-Webspace?

**Stolperfallen:**
- `config/routes.yaml` des Symfony-7.4-Skeletons lud mit `routing.controllers`
  auch Bundle-Controller ohne Prefix (MCP-Register/Consent landeten unter
  `/mcp/…`). Jetzt wird nur `src/Controller/` geladen und das Tailwind-Bundle
  explizit importiert. Nach Routing-Änderungen `debug:router` beider Kernel
  vergleichen.
- `doctrine:migrations:diff` immer mit `--namespace=DoctrineMigrations`.
  Ohne die Option schreibt Doctrine die Datei in einen Sulu-Migrationspfad
  unter `vendor/sulu/sulu/…`.
- Die 8 Sulu-Core-Migrationen (Article, Page, Snippet, Route, Media) laufen
  auf einer per `sulu:build` angelegten DB ohne SQL durch. Auf dem Server
  laufen sie beim ersten `migrations:migrate` mit.
- `npm audit` in `assets/admin`: 3 moderate (`postcss-selector-parser` über
  `postcss-calc`/`postcss-nested` aus dem Sulu-Skeleton). Betrifft nur den
  lokalen Build. Kein `npm audit fix --force`, warten bis Sulu die Versionen
  anhebt.
- npm 11 blockiert Install-Scripts. `core-js` und `@fortawesome/fontawesome-free`
  bewusst nicht freigegeben (nur Hinweistexte).
- Semgrep `p/php` + `p/security-audit` erkennen `eval($_GET[…])` nicht, daher
  zusätzlich `p/phpcs-security-audit`. Fehlalarme nur mit `nosemgrep` + Grund
  (Twig: `{# nosemgrep: … #}` in der Zeile davor).
- CI-Image `php:8.4-cli` hat `memory_limit=128M`; Sulus `cache:clear` in den
  `auto-scripts` braucht mehr (in `ci.yml` auf 1G gesetzt).
- DDEV (`type: symfony`) erzeugt beim Start eine eigene `.env.local` mit den
  DB- und Mailer-Daten. `APP_ENV=dev` steht deshalb nicht dort, sondern in
  `.ddev/config.yaml` unter `web_environment`. Die `.env` des Skeletons hat
  `APP_ENV=prod`.
- Die Skeleton-Dateien `compose.yaml`, `compose.override.yaml` und `README.md`
  wurden bewusst nicht übernommen, weil wir kein Docker nutzen.
- Lokal gibt es noch den Skeleton-Webspace `website` (`config/webspaces/website.xml`).
  Er wird später durch `wunschschreiner` ersetzt. Danach den Sulu-Webspace-Cache
  löschen und `sulu:page:initialize` erneut ausführen.

## Streng beachten (prüft kein Test)

- Die Produktion läuft auf dem **All-Inkl-Webspace, nicht in Docker**. Keine
  Docker-Dateien aus den Vorlagen übernehmen.
- Kein Node auf dem Server. Assets werden immer lokal oder in CI gebaut.
- `config/jwt/*.pem` (MCP/OAuth-Schlüssel) und `.env.local` niemals committen.
- `APP_SECRET` ist in `.env` absichtlich leer, `.env.dev` enthält nur einen
  Dev-Platzhalter. Auf dem Server **immer** ein eigenes, zufälliges
  `APP_SECRET` in `.env.local` setzen, sonst bricht Sulu ab (leerer Key) bzw.
  nutzt einen öffentlich bekannten Wert.
- Das Tailwind-Theme-Bundle läuft auf dem Dev-Branch `feat/3.0.0`. Vor dem
  Go-live auf ein getaggtes `^3.0` umstellen.
- `serverVersion` in der Produktions-`DATABASE_URL`: `10.6.23-MariaDB`.
- **Erstes `migrations:migrate` auf dem Server:** Vorher die drei
  Upgrade-Migrationen des Form-Bundles als ausgeführt markieren, sonst entfernt
  `Version20260702120000` (Bug in `sulu/form-bundle` 3.0.1) die Foreign Keys
  `idUsersCreator`/`idUsersChanger` von `fo_dynamics`. Die drei Migrationen
  konvertieren nur Daten aus Form-Bundle 2.x, die es bei uns nicht gibt.
  Upstream gemeldet: https://github.com/sulu/SuluFormBundle/issues/441, Fix in
  https://github.com/sulu/SuluFormBundle/pull/442. Sobald ein Release mit dem
  Fix erscheint, entfällt dieser Workaround (dann hier entfernen).
  ```bash
  for v in Version20260610110836 Version20260610170945 Version20260702120000; do
    bin/adminconsole doctrine:migrations:version "Sulu\\Bundle\\FormBundle\\Migrations\\$v" --add --no-interaction
  done
  bin/adminconsole doctrine:migrations:migrate --no-interaction
  bin/adminconsole doctrine:schema:validate   # muss "in sync" melden
  ```
- KAS-Cronjob für die Automation-Tasks: `bin/adminconsole task:run`.
- Sitemap: Sulu lässt nur unveröffentlichte Seiten und Seiten mit „In Sitemap
  ausblenden“ weg, **nicht** Seiten mit `noindex`. Bei `noindex` im Reiter SEO
  immer auch „In Sitemap ausblenden“ setzen, sonst meldet die Search Console
  „Eingereichte URL als noindex markiert“.
- **MCP/OAuth auf dem Server:** `OAUTH_PASSPHRASE` und `OAUTH_ENCRYPTION_KEY`
  sind in `.env` leer, `.env.dev` enthält nur Dev-Platzhalter. Auf dem Server
  in `.env.local` eigene Zufallswerte setzen, dazu
  `SULU_MCP_SERVER_URL=https://wunschschreiner.eu`, und eigene Schlüssel in
  `config/jwt/` mit genau dieser Passphrase erzeugen.
- Die league-Routen (`/authorize`, `/token`, `/device-code`) sind bewusst nicht
  eingebunden. MCP nutzt nur `/admin/mcp/…`. Bei einem Recipe-Update von
  `league/oauth2-server-bundle` darf `config/routes/league_oauth2_server.yaml`
  nicht wieder auftauchen.
- **MCP-Zugriff durch Pipelines (BildWerk, Kaiguru):**
  - Jede Pipeline bekommt einen eigenen technischen Sulu-Benutzer mit
    eingeschränkter Rolle (nur Webspace `wunschschreiner` und die nötigen
    Inhaltsarten, kein Löschen, keine Benutzerverwaltung), nie `admin`. Die
    MCP-Scopes sind grob (`mcp:tools` = alle eingeschalteten Tools), die
    Sulu-Rolle ist die eigentliche Grenze.
  - Tools nur deterministisch mit festen Parametern aufrufen, kein freier
    KI-Agent mit MCP-Zugriff. Kaiguru verarbeitet fremde, gecrawlte Inhalte
    (Prompt-Injection).
  - Keine Rechte auf Snippets: `wsc_footer.footer_newsletter_html` wird
    ungefiltert (`|raw`) auf jeder Seite ausgegeben (bewusst, für den
    Keila-Code).
  - Nur Entwürfe anlegen. `dangerous_tools.publish` bleibt `false`, denn die
    Schalter gelten für alle MCP-Clients, auch für Claude Code und claude.ai.
  - Wird `dangerous_tools.media_upload` eingeschaltet, dann
    `media_upload.allowed_hosts` auf den BildWerk-Host begrenzen.
  - Das Refresh-Token der Pipeline (gültig 1 Monat) nur als Secret ablegen,
    nie in Workflow-JSON oder Git. Im Notfall in `oauth2_refresh_token`
    `revoked=1` setzen.
- Der lokale `admin` hat 2FA per E-Mail (Code in Mailpit, `ddev launch -m`) und
  das Standard-Passwort `admin` aus `sulu:build dev`. Auf dem Server immer ein
  eigenes Passwort und 2FA.
