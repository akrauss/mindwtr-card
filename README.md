# Mindwtr Card 0.1.0

[Im Home Assistant Marketplace öffnen](https://my.home-assistant.io/redirect/marketplace_repository/?owner=akrauss&repository=mindwtr-card&category=plugin)

![Klassisch und Material 3](preview.png)

Als benutzerdefiniertes Dashboard-Plugin hinzufügen, herunterladen und den Browser neu laden. Die folgenden Schritte 1 und 2 gelten nur für die manuelle Installation.

Deutsche Dashboard-Karte für [Mindwtr ab 0.2.0](https://github.com/akrauss/mindwtr-ha).
Beide Designs sind in einer Datei enthalten. Material 3 ist ein eigenständiges Design ohne Abhängigkeit von M3 Cards.

1. Nur mindwtr-card.js in den Ordner www neben configuration.yaml kopieren. Falls www neu angelegt wurde, Home Assistant neu starten.
2. Unter Einstellungen → Dashboards → Ressourcen die URL /local/mindwtr-card.js?v=0.1.0 als JavaScript-Modul hinzufügen. Bei Bedarf den erweiterten Modus im Profil aktivieren.
3. Dashboard neu laden, die Karte Mindwtr hinzufügen und die Verbindung sowie das Design auswählen.

```yaml
type: custom:mindwtr-card
design: m3
```

Für die klassische Variante design: classic wählen. Mit mehreren Verbindungen die Entität der offenen Liste im Editor auswählen. Die automatische Erkennung verwendet die sieben standardmäßigen deutschen Anzeigenamen. Für umbenannte Listen die Zuordnung im YAML-Editor explizit setzen. Alle IDs müssen zur gleichen Verbindung gehören.

```yaml
type: custom:mindwtr-card
design: classic
title: Privat
lists:
  open: todo.mindwtr_privat_offen
  inbox: todo.mindwtr_privat_eingang
  next: todo.mindwtr_privat_nachstes
  waiting: todo.mindwtr_privat_abwarten
  someday: todo.mindwtr_privat_irgendwann
  reference: todo.mindwtr_privat_referenz
  done: todo.mindwtr_privat_erledigt
```

Aufgabentitel zum Bearbeiten antippen. Der Status rechts verschiebt Aufgaben sofort.
In Offen gilt beim Anlegen die Datumsregel. Zeitangaben verwenden die Browserzeitzone.
preview.html lokal zusammen mit der JS-Datei öffnen. Die Vorschau verwendet nur Beispieldaten.

## Mini-Ansicht

Im Karteneditor unter **Ansicht → Mini – eine Liste** die Liste und die maximale Anzahl einstellen.
Standardmäßig erscheinen bis zu drei Aufgaben aus „Nächstes“. Die früheste Fälligkeit steht oben,
undatierte Einträge folgen am Ende. Beim Abhaken oder Verschieben rückt die nächste passende Aufgabe nach.
Die Mini-Ansicht blendet die Tabs und den Knopf zum Anlegen aus. Beide Designs unterstützen sie.

```yaml
type: custom:mindwtr-card
design: m3
view: mini
list: next
limit: 2
```

Für list stehen open, inbox, next, waiting, someday, reference und done zur Auswahl.

## Lizenz

Diese Dashboard-Karte steht unter der [Apache License 2.0](LICENSE).

## KI-Unterstützung

Bei der Entwicklung des Codes, der Tests und der Dokumentation kam OpenAI Codex zum Einsatz. Die Karte wurde in Chromium mit simulierten Home-Assistant-Daten getestet. Änderungen im echten Dashboard werden über die Integration an Mindwtr übertragen.
