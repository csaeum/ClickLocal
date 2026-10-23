## Aktueller Stand — 2026-10-22

**Aktives Issue:** noch keins. Issues sind nicht angelegt, der Fahrplan steht in
`Projekt.md` unter „Umsetzungsschritte“.

**Erledigt diese Sitzung:** `Projekt.md` erstellt, DDEV eingerichtet (PHP 8.4,
MariaDB 10.6 wie All-Inkl, Node 24) und das Sulu-Skeleton 3.0.10 (Symfony 7.4)
auf `feature/sulu-setup` installiert. Lokale DB per `sulu:build dev` aufgebaut,
Admin-Login lokal geprüft.

**Nächster Schritt:** Umsetzungsschritt 4. Auf `feature/sulu-setup` das
Tailwind-Theme-Bundle installieren:
`ddev composer require itech-world/sulu-tailwind-theme-bundle:dev-feat/3.0.0`.
Danach `package.json` und die Webpack-Encore-Konfiguration aus
`SuluProjekt_Wurstmanufaktur-Sell` übernehmen. Anschließend einzeln: Form-,
Automation-, Theme-, Redirect- und MCP-Bundle.

**Blocker / Offene Fragen:**
- Ist `pdo_sqlite` auf All-Inkl verfügbar (SEAL Loupe Adapter)? Per SSH mit
  `php -m` prüfen.
- Welcher Befehl muss für die Automation-Tasks per KAS-Cronjob laufen?
- Läuft der MCP-Server (Streamable HTTP + OAuth) auf dem All-Inkl-Webspace?
- Projekt-Setup-Check ist offen: GitHub-Mirror, `.forgejo/workflows/`,
  GitHub-Release-Workflow und Dependabot fehlen noch.

**Stolperfallen:**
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
