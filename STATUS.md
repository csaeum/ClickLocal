## Aktueller Stand — 2026-10-23

**Aktives Issue:** noch keins. Issues sind nicht angelegt, der Fahrplan steht in
`Projekt.md` unter „Umsetzungsschritte“.

**Erledigt diese Sitzung:** Projekt-Setup-Check komplett: GitHub-Push-Mirror
(privat), Forgejo-CI (`.forgejo/workflows/ci.yml`, Gegenprobe rot bestanden),
GitHub-Release-Workflow (CodeQL nur bei Tag `v*`), `dependabot.yml` und
Dependabot alerts. Alles auf `feature/ci-setup` (baut auf `feature/sulu-setup` auf).

**Nächster Schritt:** Umsetzungsschritt 4 auf `feature/ci-setup` (oder
`feature/sulu-setup` per Fast-Forward nachziehen):
`ddev composer require itech-world/sulu-tailwind-theme-bundle:dev-feat/3.0.0`.
Danach `package.json` und die Webpack-Encore-Konfiguration aus
`SuluProjekt_Wurstmanufaktur-Sell` übernehmen und in `.github/dependabot.yml`
das npm-Verzeichnis `/` ergänzen. Anschließend einzeln: Form-, Automation-,
Theme-, Redirect- und MCP-Bundle.

**Blocker / Offene Fragen:**
- Ist `pdo_sqlite` auf All-Inkl verfügbar (SEAL Loupe Adapter)? Per SSH mit
  `php -m` prüfen.
- Welcher Befehl muss für die Automation-Tasks per KAS-Cronjob laufen?
- Läuft der MCP-Server (Streamable HTTP + OAuth) auf dem All-Inkl-Webspace?

**Stolperfallen:**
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
