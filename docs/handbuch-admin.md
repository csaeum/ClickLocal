# Handbuch für Admins

Für alle, die die Installation einer Gemeinschaft betreuen: Mitglieder anlegen, Monitore einrichten, Slides und
Seiten prüfen, Einstellungen pflegen. Die technische Einrichtung des Servers steht in `docs/deployment.md`,
das Handbuch für Mitglieder in `docs/handbuch-mitglieder.md`.

> Stand: 2026-12-19. Bilder zu den einzelnen Schritten folgen (Issue #30).
> Genauere technische Beschreibungen der Funktionen: `docs/einrichtung-projekt.md` im Bundle
> (`Sulu-Bundles/wsc_sulubundle_schaufenster`).

## 1. Einmalig einrichten

Auf jeder neuen Installation (auch auf einer Stage) sind diese Schritte nötig. Ohne sie bricht „Mitglied anlegen“ ab.

1. **Elternseite „Mitglieder“ anlegen** (Webspaces → Website), Vorlage **Mitglieder-Übersicht**, und **veröffentlichen**
   (nicht nur als Entwurf speichern). Die UUID steht in der Adresszeile (`…/pages/de/<uuid>`).
2. **Umgebungsvariablen** in der `.env.local` des Servers setzen (Cache danach leeren):
   - `WSC_SCHAUFENSTER_MEMBERS_PARENT_PAGE="<uuid>"`
   - `WSC_SCHAUFENSTER_MAIL_SENDER="<absender>"`: das Sende-Postfach, dasselbe wie `SULU_ADMIN_EMAIL`. Es muss
     beim Hoster als Absender erlaubt sein, SPF und DKIM müssen zur Domain passen.
   - `TRUSTED_HOSTS`: erlaubte Hostnamen als Regex, z. B. `'^(www\.)?domain\.de$'`. Ohne diesen Wert funktioniert
     „Passwort vergessen“ nicht (Fehler 501), mit einem falschen Wert antwortet jede Seite mit 400.
   - `ALTCHA_HMAC_KEY`: Zufallswert für das Captcha der Kontaktformulare (`php84 -r 'echo bin2hex(random_bytes(32));'`).
   - `CRON_TOKEN`: Zufallswert für die Cron-Adressen (Abschnitt 11).
3. **Caches leeren:** `php84 bin/console cache:clear`, `bin/adminconsole cache:clear`, `bin/websiteconsole cache:clear`.
4. **Rechte der Admin-Rolle** ergänzen (Abschnitt 2).
5. **Branchen anlegen** (Abschnitt 8).

## 2. Rechte der Admin-Rolle

Neue Rechte vergibt Sulu nicht von selbst. Unter **Einstellungen → Benutzerrollen** die Admin-Rolle öffnen und im Block
**Schaufenster** setzen, dann speichern und neu laden:

| Recht | Menüpunkt |
|---|---|
| Mitglieder (Ansehen, Hinzufügen, Bearbeiten, Löschen) | Mitglieder |
| Monitore | Monitore |
| Admin-Slides | Admin-Slides |
| Slides prüfen (Ansehen, Bearbeiten) | Slides prüfen |
| Seiten prüfen (Ansehen, Bearbeiten) | Seiten prüfen |
| Protokoll (Ansehen) | Protokoll |
| Einstellungen (Ansehen, Bearbeiten) | Einstellungen |

Alle Punkte erscheinen im Admin unter dem Hauptpunkt **ClickLocal**. Er ist nur sichtbar, wenn mindestens ein
Recht gesetzt ist.

**Wichtig:** „Meine Organisation“, „Meine Seite“, „Meine Slides“ und „Meine Anfragen“ gehören zum Mitglied des
angemeldeten Benutzers. Ein Admin ohne Mitglied bekommt dort „Keine Berechtigung“. Das ist kein Fehler.

**Rollen bestehender Mitglieder:** Neue Rechte („Meine Anfragen“, „Meine Slides“) bekommt die Rolle eines neu
angelegten Mitglieds automatisch, die Rolle eines älteren Mitglieds nicht. Dort unter Benutzerrollen einmal von Hand
ergänzen.

## 3. Mitglied anlegen

1. **Kontakte → Organisationen → Hinzufügen:** Die Organisation anlegen (nicht über „Meine Organisation“).
2. **ClickLocal → Mitglieder → Neu:** Organisation und Kontaktperson wählen, speichern.

Beim Speichern entstehen automatisch Seite (`/mitglieder/<name>`), Medien-Ordner, Rolle, Benutzer, Kontaktformular
und die **Einladungs-Mail**. Das Mitglied bekommt nur Rechte auf die eigene Seite, die eigenen Slides und die eigenen Anfragen.

- **Einladung erneut senden:** im Formular des Mitglieds in der Werkzeugleiste. Sie geht an alle Benutzer des Mitglieds,
  die sich noch nie angemeldet haben, mit neuem Link (der alte wird ungültig). Wer sich schon angemeldet hat, nutzt
  „Passwort vergessen“.
- Schlägt nur die Mail fehl, bleibt das Mitglied bestehen. Dann „Einladung erneut senden“.
- Die Einladung ist 14 Tage gültig.

## 4. Viele Mitglieder per CSV importieren

Zum Start mit vielen Mitgliedern. Beide Befehle zeigen ohne `--apply` nur einen Bericht und ändern nichts.

**Datei:** UTF-8 („CSV UTF-8“ in Excel), Trennzeichen `;` oder `,`, erste Zeile ist die Kopfzeile, höchstens 2000 Zeilen.

| Spalte | Pflicht | Inhalt |
|---|---|---|
| `name` (oder `Firmenname`, `Firma`, `Organisation`) | ja | Name der Organisation |
| `email` (oder `E-Mail`, `Mail`) | ja | E-Mail der Kontaktperson (= Benutzername) |
| `vorname`, `nachname` | ja | Kontaktperson (gibt es eine Firmenspalte, zählt `Name` als Nachname) |
| `branche` | nein | Name einer Branche, mehrere mit dem senkrechten Strich (&#124;) trennen |

```bash
# 1. Bericht (ändert nichts)
php84 bin/adminconsole schaufenster:mitglieder:import mitglieder.csv
# 2. Anlegen, Einladungen zurückhalten
php84 bin/adminconsole schaufenster:mitglieder:import mitglieder.csv --apply --no-mail
# 3. Später alle Einladungen gemeinsam senden (erst Liste, dann mit --apply)
php84 bin/adminconsole schaufenster:mitglieder:einladungen-senden
php84 bin/adminconsole schaufenster:mitglieder:einladungen-senden --apply
```

- Geprüft werden Pflichtfelder, gültige E-Mail, Doppelte (in der Datei und in der Datenbank) und unbekannte Branchen.
  Eine unbekannte Branche wird **nicht** angelegt, das machst du vorher unter Kategorien.
- Solange Zeilen fehlerhaft sind, legt `--apply` nichts an. Mit `--skip-errors` werden nur die richtigen Zeilen angelegt.
- Der gesammelte Versand erreicht **alle**, die sich noch nie angemeldet haben, auch solche, die schon eine Mail bekamen.
  Jede Person bekommt einen neuen Link.

## 5. Mitglied pausieren, fortsetzen und löschen

**Pausieren** (Status „pausiert“ im Formular): Die Seite geht offline (404, aus der Sitemap), die Slides laufen
nicht mehr, der Login ist gesperrt. **Nichts wird gelöscht.** Beim Zurückstellen auf „aktiv“ kommt alles zurück.
Hatte ein Mitglied mit Prüfpflicht beim Pausieren noch ungeprüfte Änderungen im Entwurf, geht die Seite nicht von selbst
online: Prüfe den Entwurf und veröffentliche ihn.

**Löschen:** Mitglied öffnen oder in der Liste markieren, „Löschen“. Das Bestätigungsfenster listet auf, was
mitgelöscht wird (Seite, Benutzer, Rolle, Medien-Ordner mit Anzahl der Dateien, Organisation, Kontaktpersonen,
Kontaktformular mit Einträgen, Slides und Protokoll). **Das kann nicht rückgängig gemacht werden.**
Auf der Konsole: `bin/adminconsole schaufenster:mitglied:loeschen <ID>` zeigt nur die Liste, mit `--apply` wird gelöscht.

**Backups:** Gelöschte Daten stehen weiter in älteren Sicherungen. Die Aufbewahrungsfrist der Sicherungen muss
festgelegt und in der Datenschutzerklärung genannt werden (Issue #46). Wird eine Sicherung zurückgespielt, müssen
bereits gelöschte Mitglieder erneut gelöscht werden.

## 6. „Prüfung erforderlich“ und Freigaben

Das Häkchen **Prüfung erforderlich** beim Mitglied (oder allgemein unter Einstellungen) bewirkt:

**Seiten (Menü „Seiten prüfen“):**
- Das Mitglied kann seine Seite nur als **Entwurf** speichern (das Recht „Veröffentlichen“ ist entzogen).
- Alle berechtigten Admins bekommen eine Mail „Zu prüfen“. In der Mitglieder-Liste zeigt die Spalte „Zu prüfen“ offene Entwürfe.
- Im Menü **Seiten prüfen** siehst du die offenen Entwürfe zuerst. **Veröffentlichen** führt Sulus Veröffentlichen aus.
  **Ablehnen** verlangt eine Begründung, der Entwurf bleibt erhalten (Stand „Abgelehnt, wartet auf Änderung“, bis das Mitglied
  erneut speichert). Das Mitglied bekommt jeweils eine Mail.

**Slides (Menü „Slides prüfen“):**
- Neue oder geänderte Slides gehen „in Prüfung“, die offenen stehen oben. Die Zahl steht im Menü, z. B. „Slides prüfen (3)“
  (sie aktualisiert sich nach dem Neuladen der Seite).
- **Freigeben** (auch um eine Sperre aufzuheben), **Ablehnen** (nur bei Slides in Prüfung) und **Sperren** (laufende Slides)
  verlangen bei Ablehnen und Sperren eine Begründung. Das Mitglied bekommt eine Mail mit dem Ergebnis.
- Jede Entscheidung steht im **Protokoll** (wer, wann, warum). Es lässt sich nicht bearbeiten oder löschen.
- Mails an die Admins: höchstens eine alle 15 Minuten, der Rest kommt als Sammel-Mail (braucht den Cronjob, Abschnitt 11).

Die Prüfpflicht gilt, sobald **eine** der beiden Einstellungen (beim Mitglied oder allgemein) aktiv ist. Ein Mitglied lässt
sich nicht von einer allgemeinen Prüfpflicht ausnehmen.

## 7. Monitore und Slideshow

### Monitor anlegen (ClickLocal → Monitore)

| Feld | Bedeutung |
|---|---|
| Name | Anzeigename in der Liste |
| Kennung | wird Teil der Adresse, Kleinbuchstaben, Ziffern, Bindestriche, eindeutig (`www`, `admin`, `mail`, `ftp`, `api`, `cdn`, `static` sind gesperrt) |
| Ausrichtung, Breite, Höhe | Quer- oder Hochformat und Auflösung |
| Wechsel nach | Sekunden pro Slide, 1 bis 300, Standard 5 |
| Slides pro Mitglied (Y) | optional, nur für diesen Monitor |
| Aktiv | ein inaktiver Monitor zeigt nichts |

**Adresse des Monitors:** `https://<domain>/monitor/<kennung>`. Es gibt keine eigenen Subdomains. Diese Adresse
trägst du im Browser des Monitors ein (Vollbild, Seite nach dem Start automatisch öffnen).

- Die Seite zeigt nur Bilder auf Schwarz, ohne Mauszeiger, und ist für Suchmaschinen gesperrt.
- Die Slides laufen **pro Mitglied hintereinander**, dann das nächste Mitglied. Die Gemeinschaft (Admin-Slides) zählt wie
  ein weiteres Mitglied. Ein Durchlauf dauert Anzahl der Slides × Wechselzeit. Beispiel: 40 Mitglieder × 5 Slides × 5 s =
  rund 17 Minuten.
- Nach einem Durchlauf lädt die Seite neu (mindestens nach 1 Minute, höchstens nach 30 Minuten), damit Änderungen
  erscheinen. Bei längeren Durchläufen macht sie danach bei der nächsten Slide weiter.
- **Netzausfall:** Die Show läuft mit den schon geladenen Bildern weiter und fragt alle 30 Sekunden nach dem Server.
  Ist nichts zu zeigen, steht der Name des Monitors auf Schwarz.
- **Raspberry Pi 3:** Die Slides sind darauf ausgelegt (verkleinerte JPEG-Kopien, einfaches Überblenden). Ein Test auf einem
  echten Gerät über längere Zeit steht noch aus.

**Status:** Die Monitor-Liste zeigt je Monitor Online, „Offline seit …“, „Noch nie gemeldet“ oder „Pausiert“. Ein Monitor
gilt nach 35 Minuten ohne Abruf als offline. Bei einem Ausfall bekommen alle berechtigten Admins **eine Sammel-Mail**
(einmal je Ausfall, nicht bei Rückkehr). Pausierte und nie gemeldete Monitore werden nicht gemeldet.

### Admin-Slides (ClickLocal → Admin-Slides)

Slides der Gemeinschaft (Weihnachtsmarkt, Sponsoren, Eigenwerbung) gehören keinem Mitglied.
Es gelten weder die Kontingente X und Y noch eine Freigabe, sie sind sofort freigegeben. Das Bild darf aus jedem
Medien-Ordner stammen. Zeitraum und Monitor-Auswahl funktionieren wie bei Mitgliedern. Die Bildgröße wird gegen die Monitore
geprüft.

## 8. Branchen, Kategorien und Karte

- **Branchen** sind Sulu-Kategorien unter der Wurzel mit dem Schlüssel `branchen` (Einstellungen → Kategorien).
  Mitglieder können **nur Kategorien ohne Unterkategorien** wählen, eine Gruppe wird abgelehnt.
- Der Filter der Mitglieder-Übersicht zeigt nur Branchen, die mindestens ein Mitglied nutzt.
- Die Branche pflegt das Mitglied bei „Meine Organisation“. Beim Speichern überträgt das Bundle sie in den Reiter
  „Auszug & Taxonomien“ der Seite. Änderst du dort von Hand eine Branche, wird sie beim nächsten Speichern des Mitglieds überschrieben.
- **Karte:** Auf der Übersichtsseite zeigt der Block „Karte“ alle Mitglieder mit Standort. Beim Speichern setzt das Bundle
  den Titel des Standorts auf den Namen des Mitglieds, daher zeigt die Markierung den Namen und nicht den Suchtext.
  Bestehende Seiten werden erst beim nächsten Speichern korrigiert.
- Die Karte und YouTube laden erst nach der Zustimmung im Cookie-Hinweis.

## 9. Einstellungen (ClickLocal → Einstellungen)

Werte für die ganze Installation:

| Wert | Leer bedeutet |
|---|---|
| Slides gesamt (X) | fester Standard 100 |
| Slides pro Monitor (Y) | fester Standard 5 |
| Löschfrist der Formular-Einträge (Tage) | nie löschen |
| Mindestzeit bis zum Absenden (Sekunden) | Standard 3, `0` schaltet aus |
| Alle Slides vor dem Anzeigen prüfen | aus |

**Reihenfolge der Kontingente:** Wert beim Mitglied → (für Y) Wert beim Monitor → allgemeiner Wert → fester Standard.
Ein eigener Wert `0` bedeutet „keine Slides erlaubt“, nicht „leer“. Ändert sich der allgemeine Wert, gilt er sofort für alle
Mitglieder ohne eigenen Wert.

Die Löschfrist sollte zur Datenschutzerklärung passen (Empfehlung: so kurz wie möglich, die Nachricht steht ohnehin
im Postfach des Mitglieds). Sie gilt für alle Mitglieder gleich und löscht nur Einträge der Mitglieder-Formulare.

## 10. Kontaktformular, Spam-Schutz und Mails

- Jedes Mitglied hat ein eigenes Formular (Name, E-Mail, Nachricht, Einwilligung). Die Mail geht **nur an das Mitglied**,
  der Besucher bekommt keine Kopie. Die Antwort geht per „Antworten“ an den Besucher.
- **Spam-Schutz** (ohne Google, ohne Cookies): Honeypot, Mindestzeit und das Altcha-Kästchen „Ich bin kein Roboter“.
  Neue Mitglieder-Formulare bekommen das Altcha-Feld automatisch. Für Formulare, die vor dem Altcha-Release angelegt
  wurden, gibt es den Befehl `php84 bin/websiteconsole schaufenster:formulare:captcha-ergaenzen --apply`
  (ohne `--apply` nur eine Zählung, er ist beliebig oft wiederholbar).
- Alle Einträge stehen unter **Formulare** im Admin. Das Mitglied sieht nur die eigenen.
- **Mail-Texte** (Einladung, Ergebnis Slide und Seite, Ablauf, Prüfung nötig, Monitor-Ausfall) stehen in Twig-Dateien im
  Bundle. Das Bearbeiten im Admin ist noch nicht möglich (Issue #84). Auch die Mail „Passwort vergessen“ ist englisch.
- Mails brauchen einen **gültigen Absender** und Empfänger. Admin-Benutzer ohne existierende E-Mail-Adresse führen beim
  Mailserver zu Fehlern (550), dann liefert die Cron-Adresse dauerhaft `ERROR` (siehe Abschnitt 12).

## 11. Cron-Jobs (All-Inkl KAS)

Der KAS kann nur URLs aufrufen. Zwei Cronjobs genügen, beide mit demselben `CRON_TOKEN`:

| Adresse | Takt | Aufgabe |
|---|---|---|
| `https://<domain>/cron/task-run/<CRON_TOKEN>` | jede Minute | Aufgaben des Sulu-Automation-Bundles |
| `https://<domain>/cron/schaufenster/<CRON_TOKEN>` | alle 15 Minuten | Hinweis „Slide abgelaufen“, Sammel-Mail „Zu prüfen“, Mail bei Monitor-Ausfall, Löschen alter Formular-Einträge (nur mit Löschfrist) |

Die Antwort ist `OK` (200) oder `ERROR` (500), bei falschem oder fehlendem Token 404. Ein Fehler in einem Job stoppt die
anderen nicht, die Einzelheiten stehen im Log (`Cron job … failed`). Alle Jobs melden nur einmal oder drosseln sich selbst,
ein häufigerer Aufruf schadet nicht. Ohne den Cron kommen nur die ersten Mails, die Sammel-Mails und der Ausfall-Hinweis bleiben aus.

## 12. Häufige Probleme

| Problem | Ursache und Lösung |
|---|---|
| „Die Einrichtung ist unvollständig“ beim Anlegen | `WSC_SCHAUFENSTER_MEMBERS_PARENT_PAGE` oder `WSC_SCHAUFENSTER_MAIL_SENDER` fehlt. Elternseite muss **veröffentlicht** sein. |
| Menüpunkt „Mitglieder“ oder „ClickLocal“ fehlt | Rechte der Admin-Rolle ergänzen (Abschnitt 2). |
| „Keine Berechtigung“ bei „Meine …“ | Admin ohne Mitglied, kein Fehler. |
| Neue Spalte zeigt Übersetzungsschlüssel | Nach dem Einspielen `bin/console cache:clear` **und** `bin/adminconsole cache:clear` ausführen. |
| Passwort vergessen funktioniert nicht (501) | `TRUSTED_HOSTS` fehlt in der `.env.local`. |
| Jede Seite antwortet mit 400 | `TRUSTED_HOSTS` passt nicht zur Adresse (z. B. nach einem Domain-Wechsel). |
| Kontaktformular ohne Captcha oder Widget leer | `ALTCHA_HMAC_KEY` fehlt oder `assets:install public` ist nicht gelaufen (404 auf `/bundles/wscsuluformaltcha/…`). |
| Cron-Adresse liefert `ERROR` | Meist ein Admin-Benutzer mit ungültiger E-Mail-Adresse (Mailserver lehnt ab). Log lesen. |
| Mail „Monitor offline“ kommt nicht | Cronjob fehlt, oder die Rolle darf „Monitore“ nicht sehen, oder Admin ohne E-Mail-Adresse. |
| Seite hängt nach `npm run build` | Danach auch `cd assets/admin && npm run build` ausführen, sonst bleibt `/admin/` leer. |
| Seite eines pausierten Mitglieds | gewollt, 404. Status auf „aktiv“ stellen. |
| Änderung auf der Seite nicht sichtbar | Die Seite wird bis zu 10 Minuten (Übersicht) bzw. länger zwischengespeichert. `bin/websiteconsole fos:httpcache:clear`. |
| Zeitgesteuerte Slides laufen zur falschen Zeit | PHP-Zeitzone des Servers muss `Europe/Berlin` sein. |

## 13. Nach einem Update

1. Auf dem Server `composer install` ist nicht nötig, `deploy.sh` lädt fertig gebaut hoch (siehe `docs/deployment.md`).
2. **Migrationen laufen nie automatisch.** Neue Migrationen nur nach Bestätigung ausführen
   (`doctrine:migrations:migrate`), vorher Datensicherung.
3. Caches leeren (Admin, Website, HTTP-Cache).
4. Neue Rechte der Admin-Rolle und der bestehenden Mitglieder-Rollen von Hand ergänzen (Abschnitt 2).
5. Test: Anmeldung, Mitglied anlegen, Einladung, Kontaktformular senden, Monitor-Adresse öffnen, Cron-Adressen aufrufen.
