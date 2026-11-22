## Aktueller Stand — 2026-11-21

**Aktives Issue:** keins.
**Letzte Sitzung (2026-11-21/22):** PR #18 gemergt, Tag `v2026-11-2`. Danach fehlende
Tabellen-Migration fürs Tailwind-Bundle nachgezogen (siehe Stolperfallen). Der
Stand davor: alle Pakete
innerhalb der Constraints aktualisiert, Tailwind-Bundle von `b06d581` auf
`6b4078d` (Details in `README.md`). Bewusst ausgelassen: `doctrine-bundle` 3,
`doctrine-migrations-bundle` 4, `phpunit` 13, Symfony 8 und die Major-Sprünge im
Admin-Stack (React, MobX u. a.). Lokal im DDEV geprüft, PHPStan und die
CS-Fixer sind sauber.
**Davor:** Auf `feature/cookie-consent`: Consent-Bundle eingebunden (Banner,
Footer-Link), Composer- und npm-Updates innerhalb der Constraints, dazu die
Bundles `wsc/sulu-walkeros-bundle` und `wsc/sulubundle-tailwindthemeextrablocks`
(siehe `Projekt.md`, „Hinweise zu den WSC-Bundles“). Im DDEV geprüft: Platzhalter
für OSM, YouTube und die Mehrfach-Karte, Freigabe pro Dienst, Admin-Tabs
„Cookie Consent“ und „WalkerOS“, die fünf walkerOS-Migrationen laufen.
Die Testseite `/testseite` enthält YouTube, OSM und eine Karte mit zwei Pins.
Danach im DDEV geprüft (2026-11-18): Block `columns` (zwei Spalten
nebeneinander ab `md`), Banner beim Erstbesuch (nichts lädt vor der Entscheidung,
auch nicht bei „Nur notwendige“), walkerOS mit lokalem Stack: nach „Alle
akzeptieren“ lädt `walker.js`, `page view`, `scroll_*`, `engaged_*` und
`link outbound` kommen im Collector und in Matomo (Site 12) an. YouTube lädt
nach „Inhalt anzeigen“.
PR #17 (`feature/cookie-consent`) ist in `main`, Stand getaggt als `v2026-11-1`
(Paketstand in `README.md`).
**Nächster Schritt:** Die offenen Punkte unten klären. Die Vorlage in die Projekte
mergen bleibt zurückgestellt.
Offen: Video-Events von `walkeros-video.js` (Abspielen im YouTube-Frame),
Erstbesuch auch auf einem echten sauberen Profil, doppeltes `session start` im
Collector-Log klären (zwei Einträge im Abstand von 6 ms), Matomo-Timeout beim
ersten Push (5 s, der Besuch kam trotzdem an).
Adapter für `iw:consent-request`/`iw:consent-preferences` fehlt noch
(`wsc_sulubundle_orestbidacookieconsent#65`), bis dahin der Footer-Override.
**Nach dem Merge in die Projekte (einmalig, noch zurückgestellt):**
`iw-sulu:theme:compile` (altes Theme-CSS lädt sonst weiter Google Fonts), bei
Projekten mit Veranstaltungen `iw-sulu:theme:migrate-event-location --dry-run`,
dann ohne `--dry-run`.
Mit dem Bundle-Stand `6b4078d` kommen zwei Breaking Changes dazu (Ablauf in
`vendor/itech-world/sulu-tailwind-theme-bundle/doc/upgrade-3.0.0.md`):
`iw-sulu:theme:migrate-block-cards` (Blockkarten lesen nicht mehr den Tab
„Cards“, Aussehen sonst verändert) und bei Projekten mit Artikeln
`iw-sulu:theme:migrate-article-hero` (Untertitel von `subtitle` nach
`heroSubtitle`, sonst fehlt er und ein Speichern im Admin löscht den alten
Untertitel endgültig, also vor jeder Bearbeitung von Artikeln). Immer erst mit
`--dry-run`. Eigene Artikel-Templates mit `article-hero.xml` brauchen
`--template=<name>`. Danach das Theme neu kompilieren. Beide Commands wurden in
der Vorlage noch nicht ausgeführt.
Reihenfolge pro Projekt: `doctrine:migrations:migrate` (mit Bestätigung, enthält
die Tabelle `iw_sulu_tailwind_theme_media_origin`), dann
`migrate-article-hero`, `migrate-block-cards`, `iw-sulu:theme:compile`, zuletzt
Admin und Website prüfen (Blockkarten, Artikel-Köpfe, Bilder mit Credits).
**Blocker / Offene Fragen:** keine.

**Stolperfallen:**
- Das Tailwind-Bundle bringt ab `6b4078d` eine eigene Tabelle mit
  (`iw_sulu_tailwind_theme_media_origin`, Bildherkunft für Credits und KI-Label),
  aber keine Migration. Sie liegt als `migrations/Version20261122105728.php` in
  der Vorlage. Ohne sie rendern Bilder ohne Label, es gibt keinen Fehler, aber
  `doctrine:schema:validate` meldet das Schema als nicht in sync. Bei künftigen
  Bundle-Updates `doctrine:schema:update --dump-sql` prüfen (nur lesen) und bei
  Bedarf mit `doctrine:migrations:diff --namespace=DoctrineMigrations` eine
  Migration erzeugen.
- `composer update` entfernt aus `assets/controllers.json` den Eintrag
  `@wsc/sulubundle-tailwindthemeextrablocks` (`locations_map`, `lazy`). Das
  Symfony-UX-Sync räumt ihn weg, sodass die Karte (Block `locations`) ohne
  Stimulus-Controller bliebe. Nach jedem `composer update` `git diff
  assets/controllers.json` prüfen und den Eintrag per `git checkout
  assets/controllers.json` wiederherstellen. Der Webpack-Build ändert die
  Datei nicht.
- `npm run build` der Website leert `public/build/admin`. Danach den Admin neu
  bauen (`cd assets/admin && npm run build`), sonst ist `/admin/` leer.
- Neue Webspace-Berechtigungen der WSC-Bundles müssen der Rolle im Admin einmal
  gegeben werden, sonst fehlen die Tabs „Cookie Consent“ und „WalkerOS“
  (`docs/installation.md`, Abschnitt 6).
- Der Standard-Import des Consent-Bundles (`wsc:cookie-consent:import-defaults`)
  läuft nur auf leeren Tabellen. In einer Bestandsinstallation fehlen
  `walkeros`, OpenStreetMap und CARTO, und ohne `walkeros` gibt es im Banner keine
  Kategorie „Analyse“. Den Dienst im Admin mit dem technischen Namen `walkeros`
  anlegen (Texte aus `vendor/wsc/sulu-orestbida-cookie-consent-bundle/src/Resources/data/default-cookies.json`)
  und dem Webspace zuordnen. Im DDEV wurde er per SQL aus dieser Datei nachgetragen.
- „Alle akzeptieren“ im Banner schaltet die Platzhalter des Themes nicht frei
  (Adapter fehlt, `wsc_sulubundle_orestbidacookieconsent#65`). Jeder Fremdinhalt
  braucht weiter „Inhalt anzeigen“.
- walkerOS lokal testen: Stack mit `lokal/lokal.sh up`, dabei die Herkunft der
  Seite per Shell-Variable setzen, sonst verwirft der Flow die Events:
  `MATOMO_ORIGIN=https://sulu-vorlage.ddev.site META_1_ORIGIN=… PINTEREST_1_ORIGIN=… lokal/lokal.sh up`
  (die `env.lokal` des Stack-Repos steht auf `sulu-bundles.ddev.site`). Im Admin-Tab
  „WalkerOS“ Tagging „On“ und `http://localhost:18081/walker.js` eintragen.
- `composer update` bricht am Ende mit „Could not authenticate against
  github.com“ ab (Flex-Rezepte). Pakete und Lock-Datei sind trotzdem in Ordnung.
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
- `npm audit` in `assets/admin`: 2 moderate (`glob` 10 / `minimatch` 9,
  `glob` ist direkte Abhängigkeit aus dem Sulu-Skeleton). Betrifft nur den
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
  wurden bewusst nicht übernommen. Der eigene Docker-Stack steht in
  `docker-compose*.yml` (siehe `docs/docker.md`).
- Docker: Der Container läuft als `www-data` (uid 82). Die MCP-Schlüssel in
  `JWT_DIR` müssen uid 82 gehören, sonst kann er den privaten Schlüssel nicht
  lesen.

## Streng beachten (prüft kein Test)

- Zwei Hosting-Ziele: **Shared Hosting** (z. B. All-Inkl, `docs/installation.md`,
  `docs/deployment.md`)
  oder **Docker** hinter Traefik (`docs/docker.md`). Pro Projekt in `Projekt.md`
  festhalten, welches gilt.
- Kein Node auf dem Shared Hosting. Assets werden lokal, in CI oder im
  Docker-Build gebaut.
- `.env.docker` niemals committen (steht in `.gitignore` und `.dockerignore`).
- `config/jwt/*.pem` (MCP/OAuth-Schlüssel) und `.env.local` niemals committen.
- `APP_SECRET` ist in `.env` absichtlich leer, `.env.dev` enthält nur einen
  Dev-Platzhalter. Auf dem Server **immer** ein eigenes, zufälliges
  `APP_SECRET` in `.env.local` setzen, sonst bricht Sulu ab (leerer Key) bzw.
  nutzt einen öffentlich bekannten Wert.
- Das Tailwind-Theme-Bundle läuft auf dem Dev-Branch `feat/3.0.0`. Vor dem
  Go-live auf ein getaggtes `^3.0` umstellen.
- `templates/bundles/ItechWorldSuluTailwindThemeBundle/footer/_columns.html.twig`
  und `…/footer/_footer_copyright.html.twig` sind Kopien aus Bundle-Commit
  `b06d581` (bis `6b4078d` unverändert, geprüft 2026-11-21). Nach jedem Bundle-Update gegen die gleichnamigen Dateien unter
  `vendor/…/templates/footer/` vergleichen.
- Icons kommen aus dem Theme-Bundle (Feldtyp `iw_theme_icon_picker`,
  Heroicons oder Bild aus der Medienbibliothek). Kein FontAwesome einbinden.
  So geht es in eigenen Snippets: `docs/snippets.md`.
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
- KAS-Cronjob für die Automation-Tasks: Cron-URL `/cron/task-run/<CRON_TOKEN>`
  (KAS kann keine Konsolenbefehle). `CRON_TOKEN` nur in `.env.local` und im KAS.
  Ablauf auf All-Inkl inkl. Go-live: `docs/deployment.md`.
- Sitemap: Sulu lässt nur unveröffentlichte Seiten und Seiten mit „In Sitemap
  ausblenden“ weg, **nicht** Seiten mit `noindex`. Bei `noindex` im Reiter SEO
  immer auch „In Sitemap ausblenden“ setzen, sonst meldet die Search Console
  „Eingereichte URL als noindex markiert“.
- **MCP/OAuth auf dem Server:** `OAUTH_PASSPHRASE` und `OAUTH_ENCRYPTION_KEY`
  sind in `.env` leer, `.env.dev` enthält nur Dev-Platzhalter. Auf dem Server
  in `.env.local` eigene Zufallswerte setzen, dazu
  `SULU_MCP_SERVER_URL=https://<domain>`, und eigene Schlüssel in
  `config/jwt/` mit genau dieser Passphrase erzeugen.
- Die league-Routen (`/authorize`, `/token`, `/device-code`) sind bewusst nicht
  eingebunden. MCP nutzt nur `/admin/mcp/…`. Bei einem Recipe-Update von
  `league/oauth2-server-bundle` darf `config/routes/league_oauth2_server.yaml`
  nicht wieder auftauchen.
- **MCP-Zugriff durch Pipelines (BildWerk, Kaiguru):**
  - Jede Pipeline bekommt einen eigenen technischen Sulu-Benutzer mit
    eingeschränkter Rolle (nur der Webspace des Projekts und die nötigen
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
