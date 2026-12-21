# Umstellung von „Schaufenster“ auf „ClickLocal“ (Projekt)

Das Projekt heißt seit 2026-12 **ClickLocal** (Issue #87). Diese Anleitung gilt für jede bestehende Installation
(DDEV, Stage, Live). Der Teil für das Bundle (Tabellen, Rechte, Namespace-SQL) steht in
`docs/umbenennung-clicklocal.md` im Bundle `wsc_sulubundle_clicklocal`. Frische Installationen brauchen nichts davon.

## Was sich im Projekt ändert

| Alt | Neu |
|---|---|
| Paket `wsc/sulu-schaufenster`, `wsc/sulu-schaufenster-bundle` | `wsc/sulu-clicklocal`, `wsc/sulu-clicklocal-bundle` |
| Repo `SuluProjekt_Schaufenster` | `SuluProjekt_ClickLocal` |
| `config/packages/wsc_schaufenster.yaml`, `config/routes/wsc_schaufenster.yaml` | `…/wsc_clicklocal.yaml` |
| Seiten-Templates `schaufenster_mitglied_a`, `_b`, `schaufenster_mitglieder_uebersicht` (XML und Twig) | `clicklocal_…` |
| Fragmente `schaufenster-mitglied-*.xml` | `clicklocal-mitglied-*.xml` |
| Theme `wsc/schaufenster` (`themes/wsc-schaufenster`) | `wsc/clicklocal` (`themes/wsc-clicklocal`) |
| Umgebungsvariablen `WSC_SCHAUFENSTER_*` | `WSC_CLICKLOCAL_*` |
| DDEV-Name `sulu-schaufenster`, URL `https://sulu-schaufenster.ddev.site` | `sulu-clicklocal`, `https://sulu-clicklocal.ddev.site` |
| Befehle `schaufenster:*` | `clicklocal:*` |
| Cron-Adresse `/cron/schaufenster/<CRON_TOKEN>` | `/cron/clicklocal/<CRON_TOKEN>` |

## Umgebungsvariablen umbenennen

In der `.env.local` jeder Installation (lokal, Stage, Live) nur den **Namen** ändern, der Wert bleibt:

| Alt | Neu |
|---|---|
| `WSC_SCHAUFENSTER_MAIL_SENDER` | `WSC_CLICKLOCAL_MAIL_SENDER` |
| `WSC_SCHAUFENSTER_MEMBERS_PARENT_PAGE` | `WSC_CLICKLOCAL_MEMBERS_PARENT_PAGE` |
| `WSC_SCHAUFENSTER_TERMS_URL` (falls gesetzt) | `WSC_CLICKLOCAL_TERMS_URL` |
| `WSC_SCHAUFENSTER_NOTIFY_ADDRESS` (falls gesetzt) | `WSC_CLICKLOCAL_NOTIFY_ADDRESS` |

Ohne diese Umbenennung sind die Werte leer: Mitglieder lassen sich nicht anlegen („Die Einrichtung ist unvollständig“).

## DDEV umziehen

DDEV bindet Projektname und Datenbank aneinander. Nach der Änderung von `name:` in `.ddev/config.yaml` verweigert
DDEV jeden Befehl, bis das Projekt neu angemeldet ist. Die Datenbank wandert per Dump mit:

```bash
ddev export-db --file=/tmp/clicklocal-vor-umbenennung.sql.gz      # solange das alte Projekt noch läuft
ddev stop --unlist sulu-schaufenster
ddev start                                                           # legt sulu-clicklocal mit leerer Datenbank an
ddev import-db --file=/tmp/clicklocal-vor-umbenennung.sql.gz
ddev composer install
```

Danach in der `.env.local` die Variablen umbenennen (siehe oben) und den Namespace der Bundle-Migrationen anpassen
(einmalig, **vor** `doctrine:migrations:migrate`):

```bash
ddev mysql -e "UPDATE doctrine_migration_versions SET version = REPLACE(version, 'WSC\\\\SuluSchaufenster\\\\Migrations', 'WSC\\\\SuluClickLocal\\\\Migrations');"
ddev exec bin/console doctrine:migrations:migrate     # nur nach Bestätigung
ddev exec bin/console cache:clear
ddev exec bin/adminconsole cache:clear
ddev exec bin/websiteconsole cache:clear
```

Die alte URL `sulu-schaufenster.ddev.site` verschwindet. Lesezeichen, die PhpStorm-Datenquelle und der Eintrag
in `.env.dev` (`DEFAULT_URI`, `TRUSTED_HOSTS`) zeigen auf die neue URL.

## Stage und Live

Reihenfolge, jeder Schritt einzeln und mit Bestätigung:

1. **Datenbank sichern** (Dump auf dem Server). Ohne Sicherung nicht fortfahren.
2. **Deploy:** `./deploy.sh build`, dann `./deploy.sh upload --go`.
3. **`.env.local` auf dem Server:** die Variablen umbenennen (Tabelle oben).
4. **Namespace-SQL** (siehe Bundle-Anleitung, Schritt 4) auf der Datenbank der Installation ausführen.
5. **Migration:** `php84 bin/console doctrine:migrations:migrate`, nur nach ausdrücklicher Bestätigung.
6. **Caches:** `php84 bin/console cache:clear`, `bin/adminconsole cache:clear`, `bin/websiteconsole cache:clear`,
   `bin/websiteconsole fos:httpcache:clear`, `bin/adminconsole assets:install public`.
7. **KAS-Cronjob:** die URL von `/cron/schaufenster/<CRON_TOKEN>` auf `/cron/clicklocal/<CRON_TOKEN>` ändern
   (alle 15 Minuten). `/cron/task-run/<CRON_TOKEN>` (jede Minute) und die Monitor-Adressen bleiben gleich.
8. **Prüfen:** Anmeldung, Admin-Rolle (Block **ClickLocal** mit allen Haken), „Meine Seite“ eines Mitglieds,
   Mitglieder-Übersicht, Monitor-Adresse, Kontaktformular, Cron-Adresse (`OK`).
