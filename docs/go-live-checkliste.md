# Go-live-Checkliste (je Installation)

Reihenfolge für eine neue Installation, zum Beispiel Küps. Abhaken im Issue oder in einer Kopie dieser Liste, nicht hier.
Ablauf des Deployments selbst: `docs/deployment.md`. Dort steht auch, dass `./deploy.sh` die Migrationen mit
`doctrine:migrations:migrate` ausführt. **Das Skript also erst nach der Bestätigung unten starten.**

## 1. Vorher entscheiden (Milestone 1)

- [ ] Domain, KAS-Account, Datenbank, SSH-Zugang (`.env.deploy`), Mail-Postfach mit SPF und DKIM
- [ ] Logo, Farben, Schriften (#2), Repo je Verein (#4)
- [ ] Beim Umschalten von `stage` auf `prod`: `APP_ENV=prod`, `DEFAULT_URI` und `SULU_MCP_SERVER_URL` in `.env.local`, Domain in `config/webspaces/website.xml` (statt `example.com`), danach Cache leeren
- [ ] `public/robots.txt`: Zeile `Sitemap:` zeigt noch auf `https://example.com/sitemap.xml`, auf die echte Domain ändern (die Datei ist statisch). Auf der Stage ist das harmlos, dort setzt `APP_ENV=stage` den Header `noindex`.
- [ ] Nach dem Umschalten prüfen: kein `X-Robots-Tag: noindex` mehr, `<meta name="robots" content="index,follow">`, Sitemap mit der echten Domain (`docs/deployment.md`, Abschnitt 7)
- [ ] Cron-URL im KAS auf `https://<domain>/cron/task-run/<CRON_TOKEN>` umstellen, `www.` und die Stage-Domain leiten per 301 weiter, `http://` auf `https://` (`docs/deployment.md`, Abschnitt 7)
- [ ] Testmitglieder, Test-Slides und Testmonitore löschen, echte Mitglieder erst einladen, wenn `DEFAULT_URI` stimmt (Einladungsmails enthalten diese Adresse)
- [ ] Theme auf getaggtes `^3.0` umstellen und den Locale-Bug im Theme-Bundle neu prüfen (`Projekt.md`)
- [ ] Text der Nutzungsbedingungen juristisch geprüft und eingetragen, `WSC_SCHAUFENSTER_TERMS_URL` gesetzt (#41)
- [ ] `composer audit` ist sauber (sonst erst `composer update`, siehe CI)

## 1a. Zusätzliche Variablen in der `.env.local` (Schaufenster-Bundle)

Der Block für die `.env.local` in `docs/deployment.md`, Abschnitt 3, kennt diese Variablen nicht. Ohne sie bricht **Mitglied anlegen** mit „Die Einrichtung ist unvollständig“ ab:

- [ ] Elternseite anlegen: im Admin **Webspaces → Website** die Seite `Mitglieder` mit der Vorlage **Mitglieder-Übersicht** (`schaufenster_mitglieder_uebersicht`) anlegen und **veröffentlichen**
- [ ] UUID aus der Adresszeile kopieren (beim Bearbeiten der Seite der letzte Teil von `…/#/webspaces/website/pages/de/<uuid>`)
- [ ] In `.env.local` auf dem Server ergänzen: `WSC_SCHAUFENSTER_MEMBERS_PARENT_PAGE="<uuid>"` und `WSC_SCHAUFENSTER_MAIL_SENDER="<absender>"` (das Sende-Postfach, dasselbe wie `SULU_ADMIN_EMAIL`)
- [ ] Optional: `WSC_SCHAUFENSTER_NOTIFY_ADDRESS` (Sammeladresse für „Zu prüfen“) und `WSC_SCHAUFENSTER_TERMS_URL` (Seite mit den Nutzungsbedingungen, #41)
- [ ] `php84 bin/adminconsole cache:clear` und `php84 bin/websiteconsole cache:clear`

Die UUID gilt nur für diese Installation. Beim Go-live auf derselben Datenbank bleibt sie gleich.

## 2. Migrationen (nur nach ausdrücklicher Bestätigung)

Auf einer frischen Live-Datenbank laufen alle Bundle-Migrationen (`Version20261125120000` bis `Version20261215120000`) in einem Schritt. Die letzten drei sind bisher nur im DDEV gelaufen:

| Migration | Wirkung |
|---|---|
| `Version20261130180000` | legt `wsc_schaufenster_protokoll` an (Protokoll der Freigaben und Sperren) |
| `Version20261204100000` | Spalte `expired_notified_at` an den Slides, abgelaufene Slides bekommen `NOW()` |
| `Version20261215120000` | Spalte `outage_notified_at` an den Monitoren, bereits offline Monitore bekommen `NOW()` |

- [ ] Sicherung der Datenbank gemacht
- [ ] Bestätigung von Christian liegt vor
- [ ] `bin/adminconsole doctrine:migrations:migrate` ausgeführt, danach `doctrine:migrations:status` ohne "New"

## 3. Rechte und Rollen (je Installation von Hand im Admin)

- [ ] Admin-Rolle: "Schaufenster → Mitglieder", "Admin-Slides", "Slides prüfen", "Seiten prüfen", "Protokoll"
- [ ] Bestehende Mitglieder-Rollen: "Meine Slides" und "Meine Anfragen" ergänzen (neue Rechte kommen nicht von selbst)
- [ ] Einladung eines Test-Mitglieds: Mail kommt an, Passwort setzen und Anmeldung klappen
- [ ] `TRUSTED_HOSTS` in `.env.local` auf die Live-Domain (mit und ohne `www.`) setzen, sonst sperrt Sulu „Passwort vergessen“ (501) oder jede Seite antwortet mit 400
- [ ] Anmeldung mit 2FA und Passwort-Reset im Admin einmal durchspielen (Sulu 3.0.13), die Reset-Mail kommt mit englischem Text (Betreff „Reset your Sulu password“)

## 4. Server

- [ ] PHP-Zeitzone `Europe/Berlin`
- [ ] Cronjobs im KAS (nur URLs, `CRON_TOKEN` muss gesetzt sein):
  - `https://<domain>/cron/task-run/<CRON_TOKEN>` minütlich (Sulu-Automation, Zeitsteuerung)
  - `https://<domain>/cron/schaufenster/<CRON_TOKEN>` alle 15 Minuten (Ablauf-Hinweise, Sammel-Mail „Zu prüfen“, Mail bei Monitor-Ausfall, Löschfrist der Formular-Einträge)
- [ ] Nach jedem Einbinden einer neuen Bundle-Version: `bin/console cache:clear` und `bin/adminconsole cache:clear`
- [ ] Route der Monitore unter `https://<domain>/monitor/<kennung>` prüfen (keine Subdomains nötig)
- [ ] Backups von Datenbank und Uploads mit Aufbewahrungsfrist

## 5. Abnahme

- [ ] Testmitglied anlegen: Die Organisation vorher als Admin unter **Kontakte → Organisationen** anlegen (nicht über „Meine Organisation“, das ist nur für Mitglieder und meldet Admins „Keine Berechtigung“), dann **Mitglieder → Neu**
- [ ] Testmitglied: Seite bearbeiten, Slide hochladen, Vorschau, Prüfpflicht, Pausieren, Löschen
- [ ] Monitor am echten Gerät (Raspberry Pi) laufen lassen: Wechsel, Neuladen nach 30 Minuten, Fortsetzen bei langen Playlists (#75), Ausfall-Mail
- [ ] Impressum und Datenschutz vorhanden, Cookie-Einwilligung nur wo nötig
