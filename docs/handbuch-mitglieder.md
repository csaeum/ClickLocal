# Handbuch für Mitglieder

Für alle, die ihr Unternehmen auf der Seite der Gemeinschaft darstellen und Bilder für die Monitore einstellen.
Du brauchst dafür nur einen Browser. Fachwissen ist nicht nötig.

> Stand: 2026-12-19. Bilder zu den einzelnen Schritten folgen (Issue #30).
> Das Handbuch für Admins steht in `docs/handbuch-admin.md`.

## 1. Anmelden

1. Du bekommst eine **Einladungs-Mail** mit einem Link. Klicke darauf und lege ein **Passwort** fest.
   Der Link ist 14 Tage gültig. Ist er abgelaufen, bittet der Admin um eine neue Einladung.
2. Danach meldest du dich auf der Adresse `https://<domain>/admin/` mit deiner E-Mail-Adresse und deinem Passwort an.
3. Je nach Einrichtung wird beim Anmelden ein zweiter Code abgefragt (Zwei-Faktor-Anmeldung).

**Passwort vergessen?** Auf der Anmeldeseite auf „Passwort vergessen“ klicken, die E-Mail-Adresse eingeben und
den Link aus der Mail öffnen. Die Mail kommt (noch) mit englischem Text, der Betreff heißt „Reset your Sulu password“.
Sieh auch im Spam-Ordner nach. Kommt nach einigen Minuten nichts an, wende dich an den Admin.

## 2. Das Menü

Nach der Anmeldung siehst du nur vier Punkte. Alles andere ist für Admins:

| Menüpunkt | wofür |
|---|---|
| **Meine Organisation** | Name, Branche und Kontaktdaten deines Unternehmens |
| **Meine Seite** | die öffentliche Seite deines Unternehmens |
| **Meine Anfragen** | Nachrichten, die Besucher über dein Kontaktformular geschickt haben |
| **Meine Slides** | Bilder für die Monitore |

Siehst du einen Punkt nicht oder bekommst „Keine Berechtigung“, melde das dem Admin. Bei älteren Zugängen
muss ein Recht einmal von Hand ergänzt werden.

## 3. Meine Organisation

Hier pflegst du den **Namen** und die **Branche** deines Unternehmens und die **E-Mail-Adresse**, an die die Nachrichten
aus dem Kontaktformular gehen.

- **Name ändern:** Mit dem Namen ändern sich der Titel **und die Adresse** deiner Seite (`…/mitglieder/<name>`).
  Die alte Adresse leitet automatisch auf die neue weiter. Beim Namenswechsel wird deine Seite neu veröffentlicht
  (bei „Prüfung erforderlich“ nur als Entwurf, siehe Abschnitt 4).
- **Branche:** Wähle **eine Branche**, keine Gruppe mit Unterpunkten. Wählst du eine Gruppe, erscheint die Meldung
  „bitte nur eine Branche wählen, keine Gruppe“. Die Branche bestimmt, unter welchem Filter du in der Übersicht auftauchst.
- **E-Mail-Adresse:** Sie steht nirgends auf deiner Seite. Besucher erreichen dich über das Kontaktformular.
  Ändert du die Adresse, folgt das Formular automatisch.

## 4. Meine Seite

Deine Seite hat einen festen Aufbau, damit alle Seiten der Gemeinschaft einheitlich aussehen. Du füllst nur die Felder.

### Die festen Felder

| Bereich | Felder |
|---|---|
| Das Unternehmen | Kurzbeschreibung (eine Zeile), Logo, Titelbild, „Über uns“ |
| Adresse und Kontakt | Standort auf der Karte, Straße, PLZ, Ort, Telefon, Webseite |
| Öffnungszeiten | Montag bis Sonntag (je eine Zeile), Hinweis |

- **Titel und Adresse der Seite** kannst du nicht ändern. Sie folgen deinem Namen aus „Meine Organisation“.
- **Webseite:** Sie wird nur als Link angezeigt, wenn sie mit `https://` oder `http://` beginnt.
- **Standort:** Suche deine Adresse im Feld. Die Karte zeigt deinen Namen als Markierung. Die Karte lädt erst,
  nachdem der Besucher im Cookie-Hinweis zugestimmt hat.
- **Öffnungszeiten:** Schreibe die Zeiten so: `08:00 - 17:00`. Mehrere Zeiträume gehen mit „und“
  (`08:00-12:00 und 14:00-18:00`). Für freie Tage: `Ruhetag` oder `geschlossen`. In diesem Format zeigt die Seite
  automatisch „Jetzt geöffnet bis 18:00“ bzw. „Zurzeit geschlossen“. Anderer Text (z. B. „nach Vereinbarung“)
  erscheint zwar, aber ohne diese Anzeige.

### Aussehen: Kopf-Design und Position der Inhalte

- **Kopf-Design:** Fünf Varianten für den oberen Teil der Seite. Ohne Auswahl gilt Design 3.
- **Position der Inhalte:** Die Inhaltsblöcke stehen entweder unter den Daten oder direkt unter dem Kopf (Galerie zuerst).
- Die Seitenvorlage („Mitglied A“ mit Inhalt unter den Daten oder „Mitglied B“ mit Galerie zuerst) legt der Admin fest.
  Du kannst sie nicht wechseln. Die Position der Inhalte stellst du über das gleichnamige Feld ein.

### Inhaltsblöcke

Unter den Feldern kannst du Blöcke hinzufügen:

| Block | wofür |
|---|---|
| Text | Fließtext |
| Text mit Bildern | Text mit Bildern daneben |
| Galerie | Bildergalerie |
| Aufklappbare Fragen | Fragen und Antworten (nur Vorlage A) |
| Karte | weitere OpenStreetMap-Karte |
| Trennlinie | optische Trennung |

Mehr Blöcke gibt es für Mitglieder bewusst nicht. So bleibt das Design stabil.

### Bilder

Alle Bilder wählst du aus deinen **eigenen Medien**. Bilder anderer Mitglieder siehst du nicht. Lade Bilder in
guter Qualität hoch, die Seite erzeugt die kleineren Fassungen für Handy und Computer selbst.

**Bilder beschreiben (Alternativtext):** Sehbehinderte Besucher lassen sich Bilder vorlesen. Dafür braucht jedes
Bild eine kurze Beschreibung.

1. Öffne in **Meine Seite** das Bildfeld (zum Beispiel das Titelbild) und im Auswahlfenster deinen Ordner. Beim
   Hochladen oder beim Bearbeiten des Bildes öffnen sich die Angaben zum Bild.
2. Trage im Feld **Beschreibung** ein, was auf dem Bild zu sehen ist, zum Beispiel „Schaufenster mit Frühlingsdeko und
   Blumenstrauß“. Speichere.
3. Die Beschreibung wird auf allen Seiten verwendet, auf denen das Bild vorkommt, zuerst beim **Titelbild** deiner Seite.

So gelingt eine gute Beschreibung:

- Ein kurzer Satz, ohne „Bild von“ oder „Foto:“ am Anfang.
- Nenne, was wichtig ist, nicht jedes Detail. Steht Text im Bild (Logo, Aktion), schreibe diesen Text hin.
- Keine Dateinamen wie „IMG_1234“. Ohne Beschreibung gilt ein Titelbild als reine Dekoration und wird nicht vorgelesen.

### Speichern und Veröffentlichen

- Normalerweise klickst du auf **Veröffentlichen**, danach ist die Änderung auf der Seite sichtbar.
  Es kann bis zu 10 Minuten dauern, bis alle Besucher sie sehen (die Seite wird zwischengespeichert).
- Bei dir kann **„Prüfung erforderlich“** eingestellt sein. Dann gibt es den Knopf „Veröffentlichen“ nicht.
  Du speicherst einen **Entwurf**. Ein Admin bekommt eine Nachricht, prüft ihn und veröffentlicht ihn oder lehnt ihn
  mit Begründung ab. Du bekommst das Ergebnis per Mail. Ein abgelehnter Entwurf bleibt erhalten, ändere ihn und speichere
  ihn erneut.
- **Vorschau:** Mit der Vorschau im Editor siehst du deine Seite, bevor du speicherst.

## 5. Meine Anfragen

Besucher können dir über das Formular „Nachricht schreiben“ auf deiner Seite etwas schicken.

- Die Nachricht kommt als **E-Mail** bei dir an (an die Adresse aus „Meine Organisation“). Du kannst direkt darauf antworten,
  die Antwort geht an den Besucher.
- Unter **Meine Anfragen** steht jede Nachricht zusätzlich mit Datum, Name, E-Mail und Text (lange Texte gekürzt,
  den vollen Text findest du in der Mail).
- Du kannst Einträge **löschen**. Andere Mitglieder sehen deine Anfragen nie.
- Je nach Einstellung werden Einträge nach einer festen Frist automatisch gelöscht. Hebe wichtige Nachrichten
  deshalb in deinem Postfach auf.
- Das Formular schützt sich vor Spam mit einem kleinen Kästchen „Ich bin kein Roboter“ (Altcha). Es kommt ohne Google
  aus und speichert keine Cookies.

## 6. Meine Slides (Bilder für die Monitore)

Auf den Monitoren der Gemeinschaft laufen die Bilder aller Mitglieder nacheinander. Du verwaltest nur deine eigenen.

### Slide anlegen

1. **Meine Slides → Hinzufügen.**
2. **Titel** eintragen (höchstens 150 Zeichen).
3. **Bild** auswählen. Es muss in **deinem eigenen Medien-Ordner** liegen. Lade es dort zuerst hoch.
4. **Monitore** auswählen, auf denen die Slide laufen soll. Zu jedem Monitor steht die empfohlene Bildgröße.
5. Optional einen **Zeitraum** (Läuft ab / bis) eintragen, z. B. für eine Aktion.
6. **Bildrechte bestätigen.** Wenn Personen zu sehen sind, bestätige zusätzlich deren Einwilligung.
   Diese Bestätigung musst du bei **jedem Speichern** erneut setzen.
7. **Speichern.**

**Nur als Entwurf speichern:** Der Entwurf läuft nicht und braucht keinen Platz auf dem Monitor. Du kannst später weiterarbeiten.

### Bildvorgaben

- Erlaubt sind **JPEG, PNG und WebP**, höchstens **5 MB**.
- Das Bild soll mindestens **die halbe Auflösung** des Monitors haben. Empfohlen ist die volle Auflösung
  (zum Beispiel 1920 × 1080 im Querformat). Zu kleine Bilder werden mit einer verständlichen Meldung abgelehnt.
- Monitore im **Hochformat** brauchen Hochformat-Bilder (zum Beispiel 1080 × 1920).
- Schrift und Logos nicht zu klein setzen, die Monitore hängen oft weit weg.

### Kontingent

Du darfst insgesamt eine bestimmte Zahl Slides hochladen (Standard **100**) und gleichzeitig eine bestimmte Zahl pro Monitor
laufen lassen (Standard **5**). Beim Bearbeiten steht z. B. „3 von 100 Slides hochgeladen. Rathaus: 2 von 5 Plätzen belegt.“
Ist das Limit erreicht, nennt dir die Meldung den Grund. Entwürfe und abgelehnte Slides brauchen keinen Platz auf dem Monitor.

### Der Stand einer Slide

| Stand | Bedeutung |
|---|---|
| Entwurf | wird nicht gezeigt |
| In Prüfung | wartet auf einen Admin (nur bei Prüfpflicht) |
| Freigegeben | läuft (wenn eingeschaltet und im Zeitraum) |
| Abgelehnt | läuft nicht, der Grund steht dabei |

- Ohne Prüfpflicht ist eine neue Slide **sofort freigegeben**.
- Mit Prüfpflicht geht sie zuerst „in Prüfung“. Ändert du Bild oder Titel einer freigegebenen Slide, geht sie wieder in
  die Prüfung. Nur Ein- und Ausschalten oder der Zeitraum ändern den Stand nicht.
- Eine **abgelehnte oder gesperrte** Slide kannst du ändern und erneut abgeben. Sie geht dann wieder in die Prüfung.
  Eine Sperre kannst du nicht selbst aufheben.
- Du bekommst bei jeder Entscheidung eine **Mail mit Begründung**. Läuft eine Slide ab, bekommst du eine Hinweis-Mail.

### Vorschau

Beim Bearbeiten einer gespeicherten Slide zeigt die **Vorschau**, wie sie auf dem Monitor aussieht
(im richtigen Seitenverhältnis, auch mit ungespeicherten Änderungen). Hinweise wie „Bild zu klein“ stehen als roter
Balken darunter. Eine neue Slide speicherst du dafür zuerst als Entwurf.

### Wie lange dauert es, bis ein Bild auf dem Monitor erscheint?

Die Monitore laden ihre Liste nach jedem Durchlauf neu, spätestens nach 30 Minuten. Eine neue oder gesperrte Slide
braucht deshalb etwas Zeit. Das erste Laden eines neuen Bildes dauert einen Moment länger.
Wie oft dein Bild vorkommt, hängt von der Zahl der Slides aller Mitglieder ab.

## 7. Hilfe bei Problemen

| Problem | Was tun |
|---|---|
| Einladungslink funktioniert nicht | Der Admin schickt eine neue Einladung. Der alte Link ist dann ungültig. |
| „Keine Berechtigung“ bei einem Menüpunkt | Dem Admin melden, ein Recht fehlt. |
| Meldung „Die Einrichtung ist unvollständig“ | Das betrifft den Admin, nicht dich. |
| Branche lässt sich nicht speichern | Eine Branche ohne Unterpunkte wählen. |
| Bild wird abgelehnt | Meldung lesen: meist zu klein, falsches Format oder nicht im eigenen Ordner. |
| Änderung auf der Seite nicht sichtbar | Bis zu 10 Minuten warten, Seite neu laden. Bei Prüfpflicht muss ein Admin veröffentlichen. |
| Slide läuft nicht auf dem Monitor | Stand prüfen (freigegeben?), eingeschaltet, Zeitraum, Monitor gewählt, Pause? |
| Du bist **pausiert** | Deine Seite ist offline und du kannst dich nicht anmelden. Der Admin hebt das auf. Nichts geht verloren. |

Bei allem anderen: Schreibe dem Admin der Gemeinschaft.
