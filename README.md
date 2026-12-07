# Swiss Pharma · Projekt & Einkommen

Statisches Entscheidungsdashboard für ein Schweizer Pharma-Bauprojekt mit persönlichen Vertragsangeboten und Vergleich von sechs Erwerbsmodellen. Es läuft ohne Konto, Framework, Datenbank, externe API oder kostenpflichtigen Dienst.

## Lokal starten und testen

Im Projektordner `python3 -m http.server 8000 --bind 127.0.0.1` starten und [127.0.0.1:8000](http://127.0.0.1:8000/) öffnen. Die Adresse ist nur lokal erreichbar. Für Regressionstests `python3 tests/run.py` ausführen. Das Testskript startet Chromium oder Chrome mit einem temporären Profil. Mit `CHROME_BIN` lässt sich ein anderer Chromium-Pfad angeben.

## Architektur

- `index.html` enthält Navigation, Struktur und redaktionelle Hinweise.
- `style.css` definiert die Desktop-, Mobil-, Dunkel- und Druckansicht.
- `model.js` enthält Eingabedefinitionen, Kalenderlogik und gemeinsame Kostenfunktionen.
- `script.js` berechnet den Vergleich und verwaltet das laufende Profil.
- `dashboard.js` ergänzt amtliche Marktindikatoren, Szenarien, Diagramme, Empfehlung und Export.
- [BERECHNUNGEN.md](BERECHNUNGEN.md) dokumentiert Formeln, Quellen und Grenzen.

Die JavaScript-Dateien werden in dieser Reihenfolge geladen: Modell, Rechner, Dashboard. Die Website enthält keine Drittanbieter-Ressourcen. Behördenlinks öffnen separate Seiten, denen keine Formulareingaben übergeben werden.

## Arbeiten mit dem Dashboard

Die Beispielwerte können mit persönlichen Angeboten überschrieben werden. Im Szenariovergleich bis zu 30 Angebote mit unterschiedlichen Modellen speichern. Die Entscheidungshilfe berücksichtigt nur Varianten, deren rechtliche Plausibilität selbst als geprüft markiert wurde. Änderungen werden lokal im Browser gespeichert. JSON sichert die Eingaben und Szenarien, CSV exportiert die Vergleichsergebnisse. Die browserbasierte Druckfunktion erstellt einen PDF-Bericht oder eine einzelne Verhandlungsübersicht.

## Quellen pflegen

Die Datenstände für Lohnstatistik, Mietstatistik und Sozialbeiträge sind getrennt. Branchenwerte stehen in `marketData` in `dashboard.js`. Dort nur belegte Werte ergänzen und Erhebungsjahr, Definition sowie Link konsistent aktualisieren. Beitragssätze und Plafond vor einem Jahreswechsel anhand der amtlichen Übersicht kontrollieren. Abweichungen lassen sich im Dashboard je Projekt erfassen. Standort, Steuersätze und Behördenlinks aktualisieren, bevor das Quellenstand-Datum geändert wird.

## GitHub Pages

Nach lokaler Prüfung und Freigabe Netzwerkdateien, Dokumentation und Tests in `main` übernehmen. **Settings → Pages → Deploy from a branch → main → / (root)**. Lokale HTML-Backups, persönliche JSON-/CSV-Dateien und temporäre Browserprofile nicht veröffentlichen. Nach dem Build [Dashboard](https://ap-motion17.github.io/bauleiter-dashboard/) öffnen und das Rendern der Diagramme und Eingabefelder prüfen.
