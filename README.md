# SwissWork · Arbeiten in der Schweiz

Ein einfacher Angebotsvergleich für ein Schweizer Projekt. SwissWork stellt die Schweizer Anstellung, die Einzelfirma, die Schweizer GmbH und einen Auftrag über eine bestehende deutsche UG gegenüber. Eine Einführungsseite, ein Rechner und der aufklappbare Ratgeber bilden zusammen eine statische Website.

## Lokal starten

Im Projektordner ausführen:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Dann [http://127.0.0.1:8000/](http://127.0.0.1:8000/) öffnen. Es gibt keine Installation, Registrierung oder externe Abhängigkeit. Eingaben und Checkliste werden auf diesem Gerät gespeichert. «Eingaben und Checkliste zurücksetzen» entfernt die SwissWork-Daten aus diesem Browser. Die frühere Dashboard-Version verwendet einen separaten Speicherschlüssel.

- `index.html`: Seitenstruktur und Bereiche
- `style.css`: Layout, Farbschemata, Smartphone- und Druckansicht
- `model.js`: reine Berechnungsfunktionen und Beispielwerte
- `dashboard.js`: Texte, Vergleichskriterien und amtliche Quellen
- `script.js`: Formular, Ergebnisse, Animationen und lokaler Speicher

## Berechnung und Tests

Die Startwerte sind Modellbeispiele. Persönliche Steuern und Abgaben aus einem amtlichen Rechner oder einem Angebot kannst du in den erweiterten Einstellungen eingeben. Die UG bleibt ohne bestätigte Privatwerte offen. Die [Berechnungsdokumentation](BERECHNUNGEN.md) beschreibt Eingaben, Formeln, Rechtsquellen und Grenzen.

`python3 tests/run.py` startet die lokalen Rechen- und Oberflächentests in Chrome oder Chromium mit einem temporären Profil. Bei Bedarf den Browserpfad mit `CHROME_BIN` angeben.

## GitHub Pages

Die statischen Dateien liegen im Stammverzeichnis, alle Verweise sind relativ. Für die Veröffentlichung nach Freigabe die Projektdateien auf `main` übernehmen. GitHub Pages verwendet **Deploy from a branch → main → / (root)**. Keine privaten Angebote, Browserdaten, lokalen Arbeitskopien oder Backups veröffentlichen. Danach die [öffentliche Seite](https://ap-motion17.github.io/bauleiter-dashboard/) öffnen und die neue Überschrift, vier Karten und eine Live-Berechnung prüfen.
