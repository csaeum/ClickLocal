# Mitglieder-Seiten: Templates und Blöcke

Jedes Mitglied pflegt seine Seite selbst. Damit das Design stabil bleibt, gibt es zwei feste Seitenvorlagen mit festen Feldern und einer kurzen Liste erlaubter Blöcke.

| Template | Schlüssel | Aufbau |
|---|---|---|
| Mitglied A (Standard) | `clicklocal_mitglied_a` | Titel, Titelbild und Text, daneben Kontakt und Öffnungszeiten, darunter die Blöcke |
| Mitglied B (Galerie) | `clicklocal_mitglied_b` | Titel, direkt darunter die Blöcke (Galerie als Voreinstellung), dann Titelbild, Text, Kontakt und Öffnungszeiten |

Dateien:

- `config/templates/pages/clicklocal_mitglied_a.xml` und `…_b.xml`: Template-Definition, je mit eigener Block-Liste
- `config/templates/fragments/clicklocal-mitglied-felder.xml`: die festen Felder, von A und B eingebunden
- `templates/pages/clicklocal_mitglied.html.twig` (A) und `clicklocal_mitglied_b.html.twig` (B erweitert A und setzt `blocks_first`)

## Feste Felder

| Bereich | Felder |
|---|---|
| Das Unternehmen | Kurzbeschreibung (eine Zeile), Logo, Titelbild, Über uns |
| Adresse und Kontakt | Standort auf der Karte (Sulus Standortwähler mit Koordinaten), Straße, PLZ, Ort, Telefon, Webseite |
| Öffnungszeiten | Montag bis Sonntag (je eine Zeile), Hinweis |

**Logo, Straße, PLZ, Ort, Telefon und Webseite kommen aus „Meine Organisation“** (Issue #134): Das Bundle überträgt sie beim Speichern der Organisation auf diese Seitenfelder (Hauptadresse, erste Telefonnummer, erste Webseite). Für Mitglieder ist das Logo im Seitenformular ausgeblendet (`visibleCondition="!_member"`), die anderen Felder sind ausgegraut (`disabledCondition="_member"`), serverseitig setzt der `MemberPageGuardListener` sie zurück. Admins dürfen sie ändern, bis die Organisation das nächste Mal gespeichert wird. Die Templates lesen weiter die Seitenfelder.

Der Seitentitel ist der Name des Mitglieds. Die **Branche** ist kein eigenes Feld, sondern die Sulu-Kategorie im Reiter „Excerpt“ der Seite (siehe Mitglieder-Übersicht unten). Die E-Mail-Adresse steht bewusst nicht auf der Seite. Kontakt läuft über das Kontaktformular (Milestone 4).

Die Ausgabe maskiert alle Felder (HTML wird als Text angezeigt). Die Webseite wird nur als Link ausgegeben, wenn sie mit `https://` oder `http://` beginnt. Bilder kommen über das Theme (AVIF, WebP und Original, mehrere Breiten).

## Erlaubte Blöcke

| Block | A | B | Zweck |
|---|---|---|---|
| `text` | ja (Standard) | ja | Text |
| `text_images` | ja | ja | Text mit Bildern |
| `gallery` | ja | ja (Standard) | Bildergalerie |
| `accordion` | ja | nein | Aufklappbare Fragen und Antworten |
| `location` | ja | ja | Karte (OpenStreetMap), vom Consent-Banner geschützt |
| `separator` | ja | ja | Trennlinie |

Diese Liste soll klein bleiben. Alle anderen Blöcke stehen nur den Admin-Seiten zur Verfügung.

## Bestandsaufnahme (Stand 2026-11-25)

Das Theme-Bundle liefert diese Blöcke: `accordion`, `article_carousel`, `article_featured`, `article_list`, `cards`, `code`, `document`, `form`, `gallery`, `iframe`, `key_figures`, `linked_pages`, `location`, `separator`, `testimonial`, `text`, `text_images`, `timeline`. `wsc/sulubundle-tailwindthemeextrablocks` ergänzt `columns` und `locations`. Die Seiten für Admins (`iw_theme_default`) nutzen alle.

Was für Mitglieder fehlt, ist kein Block:

- **Öffnungszeiten, Adresse, Kontakt** sind feste Felder der Vorlage. Ein Block würde nur das Layout aufweichen.
- **Mitglieder-Kacheln** (Übersicht mit Branchenfilter) sind die eigene Seitenvorlage `clicklocal_mitglieder_uebersicht` (Issue #8), siehe unten.
- **Kontaktformular** je Mitglied kommt mit Milestone 4 als fester Teil der Seite, nicht als wählbarer Block.

## Mitglieder-Übersicht (Issue #8)

Template `clicklocal_mitglieder_uebersicht` (`config/templates/pages/…xml`, Ansicht `templates/pages/clicklocal_mitglieder_uebersicht.html.twig`).

- **Liste:** Sulus Smart-Content (Provider `pages`). Im Admin wird die Seite gewählt, unter der die Mitglieder-Seiten liegen. Dafür gibt es keine eigene Datenhaltung, neue Mitglieder erscheinen mit ihrer Seite.
- **Branchen:** Sulus eigene Kategorien. Jede Mitglieder-Seite bekommt ihre Branche(n) im Reiter „Excerpt“. Die Kategorien selbst pflegt der Admin unter Einstellungen → Kategorien. Der Filter bietet nur Kategorien an, die mindestens ein Mitglied nutzt.
- **Filter:** einfache Links (`?branche=<Kategorie-ID>`), ohne JavaScript. Ungültige Werte zeigen alle Mitglieder. Der Wert wird nie ausgegeben, nur mit den bekannten IDs verglichen.
- **Kachel:** Titelbild (sonst Logo), Name, Kurzbeschreibung, Branche und Ort.
- **Karte:** Über den Block `locations_pages` aus den Extrablocks (ab `v2026-11-3`), Feld „Inhalte über den Kacheln“ der Übersicht. Jede Mitglieder-Seite mit gesetztem Feld „Standort auf der Karte“ bekommt einen Pin, das Popup verlinkt auf die Seite. Im Block ist der **URL-Parameter für die Kategorie** `branche` einzutragen: Dann steuern die Branchen-Links über den Kacheln Karte, Pin-Liste und Kacheln gemeinsam (ein Filter, URL teilbar). Die Filterleiste in der Karte entfällt dabei.
- **Cache:** Die Seite wird 10 Minuten zwischengespeichert. Ob Sulu die Seite beim Anlegen eines neuen Mitglieds sofort neu aufbaut, ist im DDEV nicht prüfbar (dort läuft kein HTTP-Cache) und auf dem Server zu prüfen.

## SEO der Mitglieder-Seiten (Issue #35)

- **Vom Theme/Sulu:** Meta-Daten, Canonical, `robots`, `og:title`, `og:url`, Sitemap (`/sitemap.xml`, Seiten stehen in `pages-1.xml`), Breadcrumb als JSON-LD.
- **Ergänzt in `clicklocal_mitglied.html.twig`:** `og:description` (Kurzbeschreibung, sonst Text), `og:image` (Titelbild, sonst Logo) und ein **LocalBusiness-JSON-LD des Mitglieds** (Name, Adresse, Telefon, Webseite, Bilder, Öffnungszeiten). Das JSON-LD der Gemeinschaft aus `base.html.twig` wird auf Mitglieder-Seiten bewusst nicht ausgegeben, sonst stünde dort die falsche Firma.
- **Öffnungszeiten im JSON-LD:** nur im Format `08:00 - 17:00`. Freitext wie „geschlossen“ erscheint auf der Seite, aber nicht im JSON-LD.
- **Pausierte Mitglieder:** Die Seite geht offline und fällt damit aus der Sitemap (Umsetzung in Milestone 3).
- **Monitor-Seiten `noindex`:** kommt mit dem Slideshow-Controller (Milestone 5).
- **`robots.txt`:** Die Sitemap-Zeile ist statisch (`example.com`) und muss je Installation auf die echte Domain gesetzt werden (Deploy-Checkliste).

## Live-Vorschau im Admin

Sulus Live-Vorschau rendert **nur den Block `content`** des Templates. Variablen, die oben im Template außerhalb von Blöcken mit `{% set %}` angelegt werden, gibt es dort nicht (Fehler „Variable … does not exist“, die öffentliche Seite läuft trotzdem). Deshalb gilt für alle Seitenvorlagen dieses Projekts:

- Vorbereitung (`{% set … %}`) steht am Anfang des Blocks `content`, nicht am Template-Kopf.
- Was Meta-Tags und JSON-LD brauchen, liegt in `templates/pages/partials/_mitglied_head.html.twig` mit eigener Vorbereitung.
- Vorlage B ändert die Reihenfolge über den Block `blocks_position` (`first`/`last`), nicht über ein `{% set %}` im Kind-Template. `block('blocks_position')` funktioniert auch in der Vorschau.

## Kontaktformular

Das Formular des Mitglieds (Felder, Empfänger, Mail) legt das ClickLocal-Bundle ab Release `v2026-11-2` beim Anlegen des Mitglieds an, siehe `docs/einrichtung-projekt.md` (Abschnitt 9) im Bundle. `clicklocal_mitglied.html.twig` zeigt es unter den Blöcken in einem Abschnitt „Nachricht an …“ (`wsc_clicklocal_contact_form_id(resource.uuid)`, Ausgabe über die Brücke des Theme-Bundles). Zwei Stolpersteine: Der Typ ist `pages` (der Titel-Anbieter des Form-Bundles), und das Formular ist **kein** wählbarer Block, sonst könnte ein Mitglied ein fremdes Formular einbinden. Mitglieder ohne Formular (vor dem Release angelegt) zeigen keinen Abschnitt.

## Regeln

- **Neuer Block:** Zuerst gegen die vorhandenen Blöcke prüfen. Allgemein brauchbar, dann in `wsc_sulubundle_tailwindthemeextrablocks`. Nur ClickLocal-spezifisch, dann in dieses Projekt oder ins ClickLocal-Bundle. Die Entscheidung steht im Issue, mit Begründung.
- **Neue Blöcke zu den Mitglieder-Vorlagen** nur, wenn sie das Layout nicht sprengen. Jede Änderung der Liste in beiden XML-Dateien prüfen.
- **Nach Theme-Updates:** Die Listen der Admin-Vorlage (`iw_theme_default.xml`) gegen `vendor/itech-world/sulu-tailwind-theme-bundle/config/templates/fragments/page-blocks.xml` abgleichen. Die Mitglieder-Vorlagen enthalten absichtlich nur eine Auswahl.
- **Neue Tailwind-Klassen** in Templates unter `templates/` werden erst nach `ddev npm run build` (danach den Admin-Build) im CSS sichtbar.

## Rechte der Mitglieder

**Titel und URL sind für Mitglieder gesperrt:** Beide Templates nutzen `config/templates/fragments/clicklocal-mitglied-kopf.xml` statt des Kopfes des Theme-Bundles. Dort stehen Titel und URL mit `disabledCondition="_member"`. Das ClickLocal-Bundle setzt `_member` in den Seiten-Daten, wenn ein Mitglied die Seite lädt. Der Server setzt beide Felder beim Speichern ohnehin auf den aktuellen Wert zurück, die Sperre zeigt es nur an. Ohne das Bundle bleibt die Bedingung leer und die Felder sind frei. Änderungen am Kopf des Theme-Bundles (`page-header.xml`) müssen hier von Hand nachgezogen werden.

Dass ein Mitglied nur die eigene Seite sieht und nur diese beiden Templates wählen kann, gehört zu Milestone 3 (Mitglieder und Rechte). Hier ist nur die Vorlage geliefert. Die Block-Liste begrenzt, was in der Seite wählbar ist, ersetzt aber keine Rechte.

## Geprüft (DDEV, 2026-11-25)

- Beide Templates laden (Seite per Admin-API angelegt und veröffentlicht), Frontend 200, genau ein `h1`
- Blöcke: bei A unter den Kontaktdaten, bei B direkt unter dem Titel
- Ausgabe: HTML in Feldern wird maskiert, `javascript:`-Link wird nicht ausgegeben
- Bilder: Logo und Titelbild kommen als `picture` mit AVIF, WebP und Original, `sizes` passend zum Platz
- Karte: Pins, Pin-Liste und Kacheln zeigen bei `?branche=<ID>` dieselben Mitglieder (im Browser mit dem installierten Paket `v2026-11-3` geprüft)
- Übersicht: Kacheln, Filter nach Branche (je Kategorie, ungültige Werte, Array-Werte, mehrfacher Wert) laufen ohne Fehler
- Admin im Browser (Chrome): Formular von Mitglied A, B und der Übersicht lädt mit allen Feldern, die Live-Vorschau rendert alle drei Seiten, HTML in Feldern erscheint als Text
- Nicht geprüft: Speichern und Neuanlegen einer Seite im Formular, Darstellung in verschiedenen Bildschirmbreiten, Barrierefreiheit im Detail (#44)

## Designs des Seitenkopfs (5 Varianten)

Der Kopf der Mitglieder-Seite (Titelbild, Logo, Name, Branche, Adresse, Telefon, Website, Öffnungszeiten) kommt aus einem von fünf Designs in `templates/pages/partials/mitglied/_kopf_<1-5>.html.twig`. Beide Seitenvorlagen nutzen dieselben Designs. Das Mitglied wählt unter „Meine Seite“ im Feld „Kopf-Design“ (Fragment `clicklocal-mitglied-felder.xml`, Feld `design`). Ohne Auswahl gilt Design 3.

Die beiden Seitenvorlagen unterscheiden sich nur in der Stelle der Inhaltsblöcke: „Inhalt unter den Daten (Standard)“ legt sie unter die Beschreibung, „Inhalt zuerst (Galerie)“ direkt unter den Kopf. Weil Mitglieder die Vorlage nicht selbst wechseln können, gibt es zusätzlich das Feld „Position der Inhalte“ (`blocks_position`: wie Vorlage, unter den Daten, zuerst). Es überschreibt die Vorlage, wenn es gesetzt ist.

| Nr. | Aussehen |
|---|---|
| 1 | breites Titelbild, rundes Logo am Rand, Name und Knöpfe daneben, Daten in einer Reihe |
| 2 | Bild links mit Verlaufsband, Infokarte rechts |
| 3 | Titelbild mit Verlaufskarte am unteren Rand, drei Infokarten (Standard) |
| 4 | zentriert, abgerundetes Titelbild, Daten als Chips |
| 5 | zentriert, Daten links, Öffnungszeiten rechts |

- Verläufe und Akzente nutzen `--color-primary` und `--color-secondary` des Tailwind-Bundles, keine festen Farben.
- „Jetzt geöffnet“ rechnet der Browser (`assets/controllers/member_open_status_controller.js`, Zeitzone Europe/Berlin), weil die Seite auf dem Server zwischengespeichert wird. Lesbar sind Zeiten wie `06:30 – 18:00`; bei freiem Text bleibt die Anzeige aus.
- Im DEBUG-Modus (DDEV) zeigt `?design=1` bis `?design=5` die Varianten zum Vergleich. Browser-Cache dabei ggf. neu laden.
- Branche über der Überschrift: erste Kategorie des Reiters „Auszug“ der Seite.

## Kontaktformular im Modal

Das Kontaktformular des Mitglieds liegt in einem `<dialog>` (`partials/mitglied/_kontakt_modal.html.twig`) und öffnet sich über den Knopf „Nachricht schreiben“ im Kopf jedes Designs (`_kontakt_button.html.twig`, Stimulus-Controller `member_modal_controller.js` am `<article>`). Knopf und Modal erscheinen nur, wenn das Mitglied ein Formular hat.

- Das Formular wird normal abgeschickt und die Seite lädt neu. Das Modal öffnet sich deshalb von selbst nach dem Senden (`?send=`), bei Fehlern im Formular und bei der Adresse `#nachricht`.
- Die E-Mail-Adresse des Mitglieds wird nirgends angezeigt. Die Nachricht geht wie bisher nur an das Mitglied.
- Mitglieder, die vor `v2026-11-2` angelegt wurden, haben kein Formular und deshalb keinen Knopf.
- **Captcha (Altcha, #13):** Das Formular jedes Mitglieds hat zusätzlich ein Altcha-Feld (selbst gehostet, ohne Cookies und ohne externe Anfragen, Bundle `wsc/sulu-form-altcha-bundle`), zusätzlich zum Honeypot und zur Zeitprüfung. Der Schlüssel `ALTCHA_HMAC_KEY` steht je Umgebung in `.env.local` (Server) bzw. `.env.dev` (DDEV). Das Widget kommt über `templates/form/altcha_blocks.html.twig`, eingebunden im Override `templates/bundles/ItechWorldSuluTailwindThemeBundle/forms/_sulu_form.html.twig` (Kopie der Theme-Datei mit einer Zeile mehr, nach Theme-Updates vergleichen). Neue Mitglieder-Formulare bekommen das Feld automatisch (Parameter `wsc_sulu_clicklocal.form_captcha`), bestehende ergänzt der Befehl `bin/websiteconsole clicklocal:formulare:captcha-ergaenzen --apply` (ohne `--apply` nur eine Zählung).

## Mitglieder-Übersicht

Die Kacheln auf der Übersichtsseite zeigen das Logo des Mitglieds neben dem Namen (nicht das Titelbild). Ohne Logo steht der Anfangsbuchstabe des Namens in einem getönten Quadrat.

## Alt-Text der Bilder (Issue #130)

Das Theme gibt bei Inhaltsbildern den **Titel** des Mediums als Alt-Text aus. ClickLocal nimmt stattdessen die **Beschreibung**, die Mitglieder unter „Meine Medien“ pflegen. Ohne Beschreibung gilt der Titel (Sulu setzt dafür beim Hochladen den Dateinamen ein, deshalb sollten Mitglieder Beschreibungen eintragen).

- Der Baustein `blocks/common/_image.html.twig` des Themes ist die einzige Stelle, die Inhaltsbilder ausgibt (Galerie, Text mit Bild, Karten und weitere Blöcke). Das Projekt überschreibt ihn in `templates/bundles/ItechWorldSuluTailwindThemeBundle/blocks/common/_image.html.twig`. Es ist eine Kopie der Theme-Datei mit **einer geänderten Zeile** (`alt="…"`) und einem angepassten Kommentar. Nach Theme-Updates mit `vendor/itech-world/sulu-tailwind-theme-bundle/templates/blocks/common/_image.html.twig` vergleichen. Die Datei ist vom Twig-Lint ausgenommen (`.twig-cs-fixer.dist.php`).
- Beschreibungen nur aus Leerzeichen zählen als leer. Ein Wert, den ein Block selbst übergibt (`alt:`), hat weiter Vorrang: Hintergrundbilder sind bewusst `alt=""`, das Titelbild der Mitglieder-Seite kommt aus `templates/pages/partials/mitglied/_cover.html.twig`.
- Nicht erfasst sind Blöcke, die den Alt-Text selbst aus dem Titel bilden (Artikel-Karten, Artikel-Hero, Seiten-Hero `_page_hero`). Sie betreffen die Mitglieder-Seiten nicht.
