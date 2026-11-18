# Installation

Alle Befehle, um das Projekt lokal (DDEV) aufzusetzen und auf dem
All-Inkl-Webspace zu installieren. Projektüberblick und Entscheidungen stehen
in `Projekt.md`, der aktuelle Arbeitsstand in `STATUS.md`.

> **Stand 2026-10-23:** Die lokale Einrichtung ist Schritt für Schritt geprüft.
> Der Abschnitt „Frisch geklont“ und der Abschnitt „Produktion“ sind das
> Zielbild und noch nicht von Anfang bis Ende durchgespielt.

## Voraussetzungen

- DDEV mit Docker
- `openssl` auf dem Rechner (für die MCP-Schlüssel)
- Zugriff auf das Forgejo-Repo

Alle `ddev`-Befehle laufen im Projektverzeichnis:

```bash
cd ~/Entwicklungsumgebung/Forgejo/Komplett-Projekte/SuluProjekt_<Name>
```

## 0. Neues Projekt aus der Vorlage

Die Vorlage läuft mit neutralen Standardwerten. Für ein neues Projekt zuerst
ein leeres Repo `SuluProjekt_<Name>` in Forgejo anlegen, dann:

```bash
git clone https://git.web-seo-consulting.eu/Komplett-Projekte/SuluProjekt_Vorlage.git SuluProjekt_<Name>
cd SuluProjekt_<Name>
git remote rename origin vorlage
git remote add origin https://git.web-seo-consulting.eu/Komplett-Projekte/SuluProjekt_<Name>.git
git config remote.vorlage.tagOpt --no-tags
git tag -d $(git tag)
```

Die Vorlage bleibt als Gegenstelle `vorlage` erhalten. Darüber kommen später
Sulu-, Symfony- und Bundle-Updates ins Projekt, siehe `docs/vorlage-updates.md`.

Vor dem ersten `ddev start` diese Stellen auf das Projekt umstellen:

| Datei | Wert in der Vorlage |
|---|---|
| `composer.json` | `name: wsc/sulu-vorlage` und `description`, danach `composer update --lock` (nur der Hash in der `composer.lock` ändert sich) |
| `.ddev/config.yaml` | `name: sulu-vorlage` (ergibt die Dev-Domain `<name>.ddev.site`) |
| `.env.dev` | `SULU_MCP_SERVER_URL` und `DEFAULT_URI` auf die Dev-Domain |
| `config/webspaces/website.xml` | Name `Website`, Key `website`, Theme `wsc/website`, Domains `example.com` und `sulu-vorlage.ddev.site`. Die Datei nach dem Key benennen. |
| `themes/wsc-website/theme.json` | `wsc/website`, den Ordner passend umbenennen |
| `public/robots.txt` | Sitemap-URL `https://example.com/sitemap.xml` |
| `.forgejo/workflows/ci.yml`, `.github/dependabot.yml`, `.github/workflows/release.yml` | Kopf- und Fußzeile `Sulu-Vorlage` |
| `.idea/modules.xml` | `SuluProjekt_Vorlage.iml` |
| `.env.docker.dist` (nur Docker) | `COMPOSE_PROJECT_NAME`, `TRAEFIK_ROUTER`, Domains `example.com` |
| `docker-compose.yml` (nur Docker) | Image-Name-Fallback `sulu-vorlage` |
| `docs/deployment.md` (nur Shared Hosting) | Platzhalter `<account>`, `<projekt>`, `<ssh-alias>`, `<domain>` |
| `Projekt.md`, `STATUS.md` | Projektbeschreibung, Hosting-Ziel und Arbeitsstand |

Kontrolle, dass nichts vergessen wurde (darf danach nur noch Treffer in `docs/installation.md` zeigen):

```bash
git grep -n -i "sulu-vorlage\|example\.com\|wsc/website\|Sulu-Vorlage"
```

## 1. Lokal: Projekt holen und DDEV starten

```bash
git clone https://git.web-seo-consulting.eu/Komplett-Projekte/SuluProjekt_<Name>.git
cd SuluProjekt_<Name>
ddev start
```

DDEV schreibt beim Start eine eigene `.env.local` mit DB- und Mailer-Daten.
`APP_ENV=dev` kommt aus `.ddev/config.yaml`. Die Dev-Werte für `APP_SECRET`,
`OAUTH_*` und `SULU_MCP_SERVER_URL` stehen in `.env.dev` (keine Geheimnisse).

## 2. Lokal: PHP-Abhängigkeiten

```bash
ddev composer install
```

## 3. Lokal: MCP-Schlüssel erzeugen

Der MCP-Server (OAuth) signiert seine Tokens mit einem RSA-Schlüsselpaar. Ohne
Schlüssel antwortet `/admin/mcp` mit „Invalid key supplied“.

Im eigenen Terminal (nicht im DDEV, `openssl` fragt die Passphrase ab):

```bash
mkdir -p config/jwt
openssl genrsa -aes128 -out config/jwt/private.pem 4096
openssl rsa -in config/jwt/private.pem -pubout -out config/jwt/public.pem
```

- Passphrase lokal: **`ddev-local-oauth-passphrase-not-a-secret`**. Sie muss
  exakt dem Wert `OAUTH_PASSPHRASE` in `.env.dev` entsprechen. Der erste Befehl
  fragt zweimal, der zweite einmal.
- `config/jwt/*.pem` steht in `.gitignore` und kommt nie ins Repo.

Prüfen, ob Passphrase und Schlüsselpaar zusammenpassen:

```bash
openssl pkey -in config/jwt/private.pem -passin pass:ddev-local-oauth-passphrase-not-a-secret -pubout \
  | cmp - config/jwt/public.pem && echo "Schlüssel OK"
```

## 4. Lokal: Datenbank anlegen

**Neue, leere Datenbank (frisch geklont):** `sulu:build` legt das komplette
Schema aus dem Mapping an, inklusive aller Bundle-Tabellen. Danach werden alle
Migrationen nur als ausgeführt markiert, weil ihre Tabellen schon existieren.

```bash
ddev exec bin/adminconsole sulu:build dev
ddev exec bin/adminconsole doctrine:migrations:sync-metadata-storage   # legt die Migrations-Tabelle an
ddev exec bin/adminconsole doctrine:migrations:version --add --all --no-interaction
ddev exec bin/adminconsole doctrine:schema:validate   # muss "in sync" melden
```

Danach ein Theme anlegen, dem Webspace zuweisen und kompilieren:

```bash
ddev exec bin/adminconsole iw-sulu:theme:install corporate --webspace=website
ddev exec bin/adminconsole iw-sulu:theme:compile
```

`theme:install` kompiliert zwar selbst, das Ergebnis lädt die Schriften aber
noch von `fonts.googleapis.com`. Erst das zweite `theme:compile` stellt den
`@import` auf die selbst gehostete Kopie unter `/iw-theme/fonts/` um. Prüfen:
`ddev exec bin/adminconsole iw:tailwind-theme:check` muss „All critical checks
passed“ melden.

**Bestehende Datenbank (nach `git pull`):** nur neue Migrationen ausführen.

```bash
ddev exec bin/adminconsole doctrine:migrations:migrate --no-interaction
ddev exec bin/adminconsole doctrine:schema:validate
```

Vor größeren Migrationen einen Snapshot anlegen:

```bash
ddev snapshot --name=vor-migration
# zurück: ddev snapshot restore vor-migration
```

## 5. Lokal: Assets bauen

Website (Webpack Encore, Tailwind 4, Theme-Bundle):

```bash
ddev npm install
ddev npm run build
```

Sulu-Admin (enthält die Theme-Verwaltung des Tailwind-Bundles):

```bash
ddev exec "cd assets/admin && npm install && npm run build"
ddev exec bin/adminconsole sulu:admin:validate-build   # "JS Build is up to date"
```

**Reihenfolge:** Erst die Website, dann den Admin bauen. `npm run build` der
Website leert `public/build` und damit auch `public/build/admin`. Fehlt der
Admin-Build, bleibt `/admin/` leer (`/build/admin/main.….js` liefert 404).
Nach Änderungen an den `file:`-Paketen im Admin (z. B. den Admin-JS-Paketen
der WSC-Bundles) `rm -rf assets/admin/node_modules/<paket>` und neu
installieren, npm legt `file:`-Abhängigkeiten als Kopie ab.

npm 11 meldet blockierte Install-Scripts für `core-js` und
`@fortawesome/fontawesome-free`. Die nicht freigeben, sie zeigen nur Hinweistexte.

## 6. Lokal: Cache leeren und prüfen

```bash
ddev exec bin/adminconsole cache:clear
ddev exec bin/websiteconsole cache:clear
```

| Aufruf | erwartet |
|---|---|
| https://sulu-vorlage.ddev.site/ | 200 |
| https://sulu-vorlage.ddev.site/admin/ | 200 (Login) |
| `/.well-known/oauth-protected-resource/admin/mcp` | 200 |
| `POST /admin/mcp` ohne Token | 401 mit `WWW-Authenticate: Bearer …` |

```bash
curl -sk -X POST -o /dev/null -w '%{http_code}\n' https://sulu-vorlage.ddev.site/admin/mcp
```

Den Admin-Benutzer gibt es nach `sulu:build dev`. Seiner Rolle im Admin unter
Kontakte → Personen → Berechtigungen die Sprache `de` zuweisen, sonst fehlen im
Webspace `website` die Rechte (Rollen gelten pro Sprache).

Die Artikeltypen des Tailwind-Bundles (Blogbeitrag, Nachrichten, Veranstaltung)
bringen eigene Berechtigungen mit (`sulu.article.articles_publications`,
`…_news`, `…_events`). Sie stehen in derselben Rollen-Ansicht unter „Artikel“
und müssen der Rolle einmal gegeben werden.

Die WSC-Bundles bringen Webspace-Berechtigungen mit: Consent
(`wsc.cookie_consent.webspaces.website`, dazu `wsc.cookie_consent.cookies` für
die Cookie-Liste) und walkerOS (`wsc.walkeros.webspaces.website`).
Sie erscheinen im Admin unter Einstellungen → Benutzerrollen → Rolle → Webspaces
als zwei Zeilen „webspaces.website“ und müssen der Rolle einmal gegeben werden
(Ansehen und Bearbeiten), sonst fehlen im Webspace die Tabs „Cookie Consent“
und „WalkerOS“. Danach den Admin neu laden. Die Bundle-Migrationen (Tabellen
für Cookies, Consent- und walkerOS-Einstellungen) laufen mit
`bin/adminconsole doctrine:migrations:migrate` mit, in der Entwicklung nur nach
Bestätigung.

Ohne Admin-Benutzer Rolle vor Benutzer anlegen:

```bash
ddev exec bin/adminconsole sulu:security:role:create
ddev exec bin/adminconsole sulu:security:user:create
```

## 7. Lokal: Qualitätsprüfungen (wie in der CI)

```bash
ddev composer lint-php-cs
ddev composer phpstan
ddev exec vendor/bin/rector process --dry-run
ddev composer lint-twig-cs
ddev composer audit
```

## 8. Neue Bundles oder Entity-Änderungen: Migration erzeugen

Immer mit Namespace, sonst landet die Datei in `vendor/sulu/sulu/…`:

```bash
ddev exec bin/adminconsole doctrine:migrations:diff --namespace=DoctrineMigrations
# Datei in migrations/ prüfen, dann:
ddev exec bin/adminconsole doctrine:migrations:migrate --no-interaction
```

Nach Änderungen am Routing beide Kernel prüfen:

```bash
ddev exec bin/adminconsole debug:router
ddev exec bin/websiteconsole debug:router
```

---

## Produktion: All-Inkl-Webspace

Der konkrete, auf All-Inkl getestete Ablauf (KAS, SSH, Build, Übertragung,
Prüfung, Go-live) steht in `docs/deployment.md`. Für den Betrieb als
Docker-Stack statt auf Shared Hosting gilt `docs/docker.md`.

Ziel laut `Projekt.md`: kein Docker, kein Node auf dem Server, PHP 8.4,
Document-Root zeigt auf `…/<projekt>/public`.

### P1. Build lokal oder in der CI erzeugen

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
(cd assets/admin && npm ci && npm run build)
```

### P2. Auf den Webspace übertragen

```bash
rsync -az --delete \
  --exclude var/ --exclude public/uploads/ --exclude .env.local \
  --exclude config/jwt/ --exclude node_modules/ --exclude assets/admin/node_modules/ \
  ./ <ssh-user>@<host>:<pfad>/<projekt>/
```

### P3. Einmalig auf dem Server: `.env.local`

Per SSH im Projektverzeichnis `.env.local` anlegen. Alle Geheimnisse sind
eigene Zufallswerte, nie die Dev-Werte aus `.env.dev`:

```dotenv
APP_ENV=prod
APP_SECRET=<zufällig, z. B. openssl rand -hex 32>
DATABASE_URL="mysql://<user>:<passwort>@<host>:3306/<db>?serverVersion=10.6.23-MariaDB&charset=utf8mb4"
MAILER_DSN=<smtp-dsn>
SULU_MCP_SERVER_URL=https://example.com
DEFAULT_URI=https://example.com
OAUTH_PASSPHRASE=<zufällig, z. B. openssl rand -hex 32>
OAUTH_ENCRYPTION_KEY=<zufällig, z. B. openssl rand -hex 32>
CRON_TOKEN=<zufällig, z. B. openssl rand -hex 32>
```

- `serverVersion` muss vollständig sein (`10.6.23-MariaDB`), sonst schlägt
  `cache:clear` mit `InvalidPlatformVersion` fehl.
- Ohne `APP_SECRET` bricht Sulu ab („Key cannot be empty“).
- Passwörter in `DATABASE_URL` und `MAILER_DSN` stehen in einer URL.
  Sonderzeichen außer `_`, `-`, `.` und `~` dort URL-kodieren, z. B. `/` als
  `%2F`, `@` als `%40`, `:` als `%3A`, `#` als `%23`. Sonst bricht jede Seite
  mit 500 ab, beim Mailer mit „The mailer DSN is invalid“. Am einfachsten
  Passwörter mit `_` als einzigem Sonderzeichen erzeugen
  (`docs/deployment.md`, Abschnitt 1).
- `CRON_TOKEN` schaltet die Cron-URL frei (P7). Ohne den Wert liefert sie 404.
- `DEFAULT_URI` muss mit `https://` beginnen. Der Sitemap-Dump legt seine
  Dateien nach diesem Schema ab, mit `http://` findet Sulu sie bei
  HTTPS-Aufrufen nicht.

### P4. Einmalig auf dem Server: MCP-Schlüssel

Wie lokal (Schritt 3), aber mit der Passphrase aus `OAUTH_PASSPHRASE` der
Server-`.env.local`:

```bash
mkdir -p config/jwt
openssl genrsa -aes128 -out config/jwt/private.pem 4096
openssl rsa -in config/jwt/private.pem -pubout -out config/jwt/public.pem
chmod 600 config/jwt/private.pem
```

### P5. Einmalig auf dem Server: Datenbank

**Erstinstallation**, gleiches Vorgehen wie lokal: Schema aus dem Mapping
anlegen, Migrationen nur markieren.

```bash
bin/adminconsole sulu:build prod
bin/adminconsole doctrine:migrations:sync-metadata-storage
bin/adminconsole doctrine:migrations:version --add --all --no-interaction
bin/adminconsole doctrine:schema:validate
```

Falls die Datenbank stattdessen über `doctrine:migrations:migrate` aufgebaut
wird, vorher die drei Upgrade-Migrationen des Form-Bundles markieren. Sonst
entfernt `Version20260702120000` (Bug in `sulu/form-bundle` 3.0.1,
[Issue #441](https://github.com/sulu/SuluFormBundle/issues/441)) zwei Foreign
Keys von `fo_dynamics`:

```bash
for v in Version20260610110836 Version20260610170945 Version20260702120000; do
  bin/adminconsole doctrine:migrations:version "Sulu\\Bundle\\FormBundle\\Migrations\\$v" --add --no-interaction
done
```

Nach einer frischen Installation liefert der Webspace 404, bis die Seiten
initialisiert sind:

```bash
bin/adminconsole sulu:page:initialize
```

Theme anlegen wie lokal (Abschnitt 4), auch hier mit dem zweiten
`theme:compile`:

```bash
bin/adminconsole iw-sulu:theme:install corporate --webspace=website
bin/adminconsole iw-sulu:theme:compile
```

### P6. Bei jedem Deployment

```bash
bin/adminconsole doctrine:migrations:migrate --no-interaction
bin/adminconsole cache:clear
bin/websiteconsole cache:clear
bin/adminconsole iw-sulu:theme:fonts-download
bin/adminconsole iw-sulu:theme:compile
bin/websiteconsole fos:httpcache:clear
```

`iw-sulu:theme:fonts-download` meldet, wenn der Server Google nicht erreicht.
Dann lädt das Theme die Schriften weiter von `fonts.googleapis.com`.
`iw-sulu:theme:compile` baut das Theme-CSS mit dem aktuellen Stand des Bundles
neu. Es liegt in `var/cache/iw_sulu_tailwind_theme/`, das `cache:clear` nicht
anfasst.

`fos:httpcache:clear` leert den HTTP-Cache von Sulu (`var/share/<env>/http_cache`).
`cache:clear` lässt ihn stehen, ohne den Schritt liefert die Website bis zu
dessen Ablauf noch die alten Seiten aus.

Eine neue oder geänderte Webspace-XML übernimmt `cache:clear` nicht. Dann
zusätzlich `var/cache/<admin|website>/prod/sulu` löschen.

### P7. Einmalig im KAS: Cronjob

Für zeitgesteuertes Veröffentlichen (Automation-Bundle). Cronjobs im KAS
können nur eine URL aufrufen, keinen Konsolenbefehl. Deshalb führt die URL
`/cron/task-run/<CRON_TOKEN>` (`src/Controller/CronController.php`) dasselbe
aus wie `bin/adminconsole task:run`.

Cronjob anlegen:

| Feld | Wert |
|---|---|
| Protokoll / Pfad | `https://` + `<domain>/cron/task-run/<CRON_TOKEN aus .env.local>` |
| Ausführungsintervall | minütlich, alle `1` Minuten |
| HTTP Benutzer / Passwort | leer lassen (der Token schützt die URL) |
| E-Mail-Adresse | leer lassen, sonst kommt jede Minute eine Mail |

- Die Antwort ist `OK` (200). Ein falscher oder fehlender Token liefert 404,
  ein Fehler beim Ausführen 500 (Details im Fehlerlog, in `prod`/`stage` über `php://stderr`).
- Die Antwort wird nie gecacht (`no-store`), jeder Aufruf erreicht PHP.
- Der Token steht in der Cron-URL und damit in den Zugriffs-Logs des Servers.
  Bei Verdacht einfach in `.env.local` und im KAS durch einen neuen ersetzen.

Von Hand prüfen:

```bash
curl -s https://<domain>/cron/task-run/<CRON_TOKEN>    # OK
```

### P8. Sitemap

Sulu liefert `/sitemap.xml` (Index) und `/sitemaps/pages-1.xml` usw. ohne
weiteres Zutun aus und erzeugt sie beim Abruf. Ein Dump per Cron
(`sulu:website:dump-sitemap`) ist auf All-Inkl nicht möglich, weil KAS-Cronjobs
keine Konsolenbefehle ausführen, und auch nicht nötig.

- In der Google Search Console `https://example.com/sitemap.xml`
  einreichen. `public/robots.txt` verweist bereits darauf.
