# Mail-Versand

Einladung, Passwort-Reset, Kontaktformular, Freigabe-Ergebnisse und die Benachrichtigung der Admins hängen am Symfony Mailer.
Auf dem Shared Hosting gibt es keinen Messenger-Worker. In `config/packages/messenger.yaml` ist kein Transport und kein Routing konfiguriert, Mails werden deshalb synchron gesendet. Das so lassen.

## Konfiguration

| Variable | Bedeutung |
|---|---|
| `MAILER_DSN` | SMTP-Zugang des Hosters. Lokal im DDEV schreibt DDEV `smtp://127.0.0.1:1025` (Mailpit) in `.env.local`. |
| `SULU_ADMIN_EMAIL` | Absender aller Mails. Je Verein ein eigener Wert in der `.env.local` der Installation. Bei All-Inkl muss es das Sende-Postfach sein, fremde Absender lehnt der Server ab. |

Die Werte stehen pro Installation in der `.env.local` auf dem Server (`docs/deployment.md`, Abschnitt 3) und nie im Repo.

## Lokal prüfen (DDEV, Mailpit)

```bash
ddev exec bin/adminconsole mailer:test empfaenger@example.org --subject="Test" --body="Testmail"
ddev mailpit      # öffnet das Postfach im Browser
```

Geprüft am 2026-11-25: Die Testmail kommt in Mailpit an.

## Auf dem Server prüfen

```bash
php84 bin/adminconsole mailer:test <adresse> --from=sender@<domain>
```

Zusätzlich eine Testmail an Adressen bei mehreren Anbietern (Spam-Ordner prüfen), bevor die Installation live geht.

## SPF und DKIM

Ohne SPF und DKIM landen Mails von Vereinsdomains schnell im Spam. Beides wird im DNS der Absenderdomain und beim Hoster eingerichtet, nicht im Code:

- **SPF:** TXT-Eintrag der Domain mit dem Mail-Server des Hosters. Der genaue Wert steht in der Hilfe des Hosters und wird dort einmal je Domain geprüft.
- **DKIM:** Schlüssel im KAS für die Domain aktivieren und den ausgegebenen TXT-Eintrag im DNS setzen.
- Danach eine Testmail an eine Adresse senden, die Kopfzeilen anzeigt, und `spf=pass` und `dkim=pass` prüfen.

Die Schritte im KAS sind pro Installation einmal zu machen und stehen noch nicht im Detail hier. Beim ersten Verein (Küps) ergänzen.

## Fehler

- Das Kontaktformular meldet dem Besucher einen Fehler, wenn der Versand scheitert (wird mit dem Formular in Milestone 4 geprüft).
- Fehlgeschlagene Mails stehen im Log: In `prod` und `stage` schreibt Monolog nach `php://stderr`, also ins Apache-Fehlerlog (`docs/deployment.md`, Stolperfallen).
