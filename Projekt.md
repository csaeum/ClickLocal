# Projekt: WunschSchreiner

Neuaufbau der Website **https://wunschschreiner.eu/** (Schreinerei: Bauelemente,
Schlafzimmer, Zirbenholz, individuelle Unikate) als Sulu-CMS-Projekt.

Technische Basis ist eine Kopie der bestehenden WSC-Sulu-Projekte
(`SuluProjekt_Wurstmanufaktur-Sell`, `SuluProjekt_MeineWebseiten`). Sie wird auf
die **aktuellen Paketversionen** gebracht und um das **SuluMcpBundle** ergänzt.

**Wichtigster Unterschied zu den Vorlagen:** Die Produktivseite läuft **nicht in
Docker**, sondern auf einem **All-Inkl-Webspace** (Shared Hosting). Dockerfile,
`docker/`, `docker-compose.yml` und `.env.docker.dist` werden daher **nicht**
übernommen.

## Domain / Webspace

| Domain | Webspace-Key | Theme | Locale | Dev-URL (DDEV) |
|---|---|---|---|---|
| wunschschreiner.eu | `wunschschreiner` | `wsc/wunschschreiner` | `de` | https://wunschschreiner.ddev.site |

Ein einziger Webspace, `config/webspaces/wunschschreiner.xml`, mit den Umgebungen
`dev`/`test`/`stage`/`prod`.

## Stack (Stand Paketprüfung 2026-10-22)

| Paket | Version | Zweck |
|---|---|---|
| `sulu/sulu` (Basis: `sulu/skeleton` 3.0.10) | `~3.0.10` | CMS-Kern (Page, Article, Snippet, Route, Search/SEAL) |
| Symfony | `7.4.*` | Framework. Symfony 8 ist **nicht** möglich, weil das Tailwind-Bundle `symfony/framework-bundle ^7.0` verlangt. |
| `itech-world/sulu-tailwind-theme-bundle` ([steeven-th/SuluTailwindThemeBundle](https://github.com/steeven-th/SuluTailwindThemeBundle)) | `dev-feat/3.0.0` | Theme-Engine, Tailwind 4, Basis-Templates/Blöcke, SEO/JSON-LD. Entwicklungs-Branch von 3.0, wird hier bewusst getestet. |
| `sulu/form-bundle` | `^3.0.1` | Kontakt- und Newsletter-Formulare |
| `sulu/automation-bundle` | `^3.0.1` | Zeitgesteuertes Veröffentlichen/Depublizieren |
| `sulu/theme-bundle` | `^3.2.1` | Theme pro Webspace (`themes/wsc-wunschschreiner`) |
| `sulu/redirect-bundle` | `^3.0.1` | 301-Weiterleitungen (alte URLs → neue Struktur) |
| `sulu/mcp-bundle` | `~1.0.0-RC4` | MCP-Server (Inhalte per KI-Assistent pflegen, OAuth2) |
| PHP | `8.4` | lokal und auf All-Inkl gleich halten |
| MariaDB | `10.6` | All-Inkl läuft auf 10.6.23, DDEV nutzt dieselbe Hauptversion |
| Node | `24` | nur lokal/CI für den Asset-Build, **nicht** auf dem Server |

Weitere Pakete werden 1:1 aus der Vorlage übernommen: FOS HttpCache, Scheb 2FA,
stof Doctrine Extensions, SEAL Loupe Adapter, Webpack Encore + Stimulus und die
Dev-Tools PHPStan, Rector, PHP-CS-Fixer, Twig-CS-Fixer und PHPUnit.

### Hinweise zum Tailwind-Theme-Bundle (Branch `feat/3.0.0`)

- Das Projekt nutzt bewusst den Entwicklungs-Branch der kommenden Version 3.0,
  um ihn zu testen. Stand 2026-10-13, Commit `11d964a`, 539 Commits weiter als
  v2.4.1. Neu sind u. a. Farbverläufe, themenbasierte Fehlerseiten
  (404/403/410/500), Video-Consent und viele Fixes.
- Einbindung: `"itech-world/sulu-tailwind-theme-bundle": "dev-feat/3.0.0"`.
  `minimum-stability` bleibt `stable`, weil die Dev-Version direkt in der
  Projekt-`composer.json` angegeben ist.
- Die `composer.lock` hält den genauen Commit fest. Neue Commits kommen nur mit
  `composer update itech-world/sulu-tailwind-theme-bundle`.
- **Risiko:** Bis zum Release 3.0.0 können sich Template-Namen und
  Theme-Einstellungen noch ändern. Nach jedem Update des Bundles Admin und
  Website prüfen.
- Gefundene Fehler oder Verbesserungen als Issue bzw. PR an
  `steeven-th/SuluTailwindThemeBundle` melden.

### Hinweise zum SuluMcpBundle

- Es gibt noch **kein stabiles Release**, nur `1.0.0-RC4` vom 2026-10-21. Die
  genaue Version hält die `composer.lock` fest (RC4, Commit `aa7fac3`). In der
  `composer.json` steht `~1.0.0-RC4`, weil `composer validate --strict` (CI)
  exakte Constraints ablehnt. Neue RCs oder `1.0.x` kommen nur mit
  `composer update sulu/mcp-bundle`. Sobald `1.0.0` erscheint, wird darauf
  umgestellt.
- Abhängigkeiten: `symfony/mcp-bundle ^0.13`, `mcp/sdk ^0.8.1`,
  `league/oauth2-server-bundle ^1.2`, `nyholm/psr7`, `symfony/lock`.
- Die Flex-Recipe liegt in `recipes-contrib`. Dafür muss
  `extra.symfony.allow-contrib: true` gesetzt sein (ist in der Vorlage schon so).
- Manuell bleiben: RSA-Schlüsselpaar in `config/jwt/` (**nicht** in Git), die
  Env-Variablen `SULU_MCP_SERVER_URL`, `OAUTH_*`, die Konfiguration
  `league_oauth2_server.yaml` (nur Auth-Code- und Refresh-Token-Grant), die
  Migration und das Security-Setup.
- Jede MCP-Anfrage läuft als angemeldeter Sulu-Benutzer. Rechte gelten also wie
  im Admin.

## Templates & Snippets

Übernahme der generischen Bausteine aus der Vorlage:

- `config/templates/pages/default.xml`, `homepage.xml`
- `config/templates/articles/article.xml` (Blog/News, optional)
- Snippets `wsc_company` (Firmendaten → SEO/JSON-LD, Footer, Impressum),
  `wsc_footer`, `wsc_topbar`, `site_settings`

Projektspezifische Seitenstruktur (laut Bestandsseite): Startseite, Bauelemente,
Schlafzimmer, Zirbenholz, Kontakt, Datenschutz, Impressum. Dazu kommt ein
Newsletter-Formular, umgesetzt über das Form-Bundle.

## Lokale Entwicklung (DDEV)

Die `.ddev/`-Konfiguration liegt im Repo, wie bei den anderen Projekten.

- DDEV-Projektname: `wunschschreiner`
- `type: symfony`, `docroot: public`, PHP 8.4, `nginx-fpm`, Node 24, Composer 2
- Datenbank: MariaDB 10.6 (wie All-Inkl)

```bash
ddev start
ddev composer install
ddev npm install && ddev npm run build                        # Website-Assets
ddev exec "cd assets/admin && npm install && npm run build"   # Admin-UI
ddev exec bin/adminconsole sulu:build dev                     # DB + Initialdaten
```

Die DB-Zugangsdaten im Container sind `db/db` (Host `db`). Sie werden über
`.env.local` gesetzt, die nicht in Git kommt.

## Produktion: All-Inkl-Webspace

### Rahmenbedingungen von Shared Hosting

- **Keine** Docker-Container, **keine** dauerhaft laufenden Prozesse (kein
  `messenger:consume`-Worker, kein Varnish).
- PHP-Version wird im KAS pro Domain bzw. Verzeichnis gewählt → **8.4**.
- Das Document-Root der Domain zeigt im KAS auf `…/wunschschreiner/public`.
- **Kein Node auf dem Server:** Assets (`public/build`, Admin-Build) werden
  lokal oder in CI gebaut und mit hochgeladen.
- SSH ist im Tarif enthalten und wird für Deployment, `bin/adminconsole` und
  Migrationen genutzt.
- Cronjobs sind im KAS möglich. Darüber werden die Automation-Tasks angestoßen.
- Messenger-Transports bleiben `sync`. Der HTTP-Cache läuft über den
  Symfony-HttpCache im PHP-Prozess (FOS HttpCache) statt über Varnish.

### Deployment-Ablauf (Zielbild)

1. Lokal oder in CI einen Build erzeugen: `composer install --no-dev --optimize-autoloader`,
   `npm run build` und den Admin-Build.
2. Per `rsync` über SSH auf den Webspace übertragen. Dabei `var/`,
   `public/uploads/`, `.env.local` und `config/jwt/` ausschließen.
3. Auf dem Server per SSH:
   `bin/adminconsole doctrine:migrations:migrate`, `bin/adminconsole cache:clear`,
   `bin/websiteconsole cache:clear`.
4. Auf dem Server werden `.env.local` (`APP_ENV=prod`, `DATABASE_URL`, Mailer,
   `OAUTH_*`, `SULU_MCP_SERVER_URL`) und die JWT-Schlüssel **einmalig manuell**
   angelegt.

Details folgen in `docs/deployment.md`.

## Übernommene Stolperfallen (aus den Vorlagen)

- Die `serverVersion` in der `DATABASE_URL` muss vollständig sein (hier
  `10.6.23-MariaDB`), sonst schlägt `cache:clear` mit `InvalidPlatformVersion` fehl.
- Nach einer frischen Installation liefert der Webspace 404, bis
  `bin/adminconsole sulu:page:initialize` gelaufen ist.
- Eine neue oder geänderte Webspace-XML übernimmt `cache:clear` **nicht**. Den
  Sulu-Webspace-Cache (`var/cache/<admin|website>/<env>/sulu`) dann manuell löschen.
- Rollen vor dem ersten User anlegen: `sulu:security:role:create` vor
  `sulu:security:user:create`.

## Offene Punkte / zu klären

- [ ] All-Inkl: Sind PHP 8.4 und `pdo_sqlite` (für den SEAL Loupe Adapter) verfügbar?
- [x] Welcher Befehl muss per KAS-Cronjob laufen, damit die Automation-Tasks
      ausgeführt werden? → `bin/adminconsole task:run` (laut Doku des
      Automation-Bundles)
- [ ] MCP-Bundle auf Shared Hosting: Streamable HTTP und OAuth über
      Apache/All-Inkl testen.
- [ ] Inhalte/Medien der Bestandsseite übernehmen und Redirects für alte URLs
      im Redirect-Bundle pflegen.
- [ ] Vor dem Go-live das Tailwind-Theme-Bundle von `dev-feat/3.0.0` auf das
      getaggte Release `^3.0` umstellen.
- [x] Forgejo-Repo, GitHub-Push-Mirror, CI-Workflow (`.forgejo/workflows/`) und
      Dependabot gemäß Projekt-Setup-Check einrichten.

## Umsetzungsschritte

1. `Projekt.md` (dieses Dokument)
2. DDEV-Umgebung (`.ddev/config.yaml`)
3. Sulu-Skeleton 3.0.10 aufsetzen und Vorlagen-Dateien übernehmen (ohne Docker)
4. Bundles installieren: Tailwind-Theme, Form, Automation, Theme, Redirect
5. SuluMcpBundle installieren und konfigurieren
6. Webspace `wunschschreiner` und Theme `wsc-wunschschreiner` anlegen
7. Lokal verifizieren (Admin, Website, Formulare, MCP)
8. `docs/deployment.md` für All-Inkl schreiben und ersten Deploy testen
