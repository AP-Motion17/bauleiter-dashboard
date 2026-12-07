# Pharma-Bauleiter-Dashboard CH–DE

Vergleicht eine Schweizer Anstellung, Einzelfirma, GmbH und den bekannten persönlichen Nettozufluss einer deutschen UG über die gesamte Projektdauer. Alle Ergebnisse sind in CHF. Die Startwerte sind Beispiele.

## Lokal öffnen

Im Projektordner `python3 -m http.server 8000 --bind 127.0.0.1` ausführen und im Browser [localhost](http://127.0.0.1:8000/) öffnen. Python dient ausschliesslich zum lokalen Vorschauen. Die Website selbst benötigt keinen Servercode und keine Bibliotheken.

- `index.html` enthält Struktur und rechtliche Hinweise.
- `style.css` enthält Layout, Smartphone- und Druckansicht.
- `script.js` enthält Eingabefelder, Berechnung und lokale Speicherung.

## So rechnet das Modell

- **Anstellung:** Jahreslohn, Lohnabzüge und Vorsorge werden proportional zur Dauer gerechnet. Die ALV wird am jährlichen Modellplafond begrenzt und anteilig berechnet. Individuelle Abrechnungsfälle und Kalenderjahreswechsel separat prüfen.
- **Einzelfirma:** Verrechenbare Stunden × Honorar ohne MWST, abzüglich Geschäfts- und Gründungskosten, Sozialabgaben, Vorsorge und Modellsteuer. Der Break-even invertiert dieselbe Rechnung in der gewählten Honorarwährung.
- **GmbH:** Umsatz und Firmenaufwand bestimmen Gewinn und Gewinnsteuer. Privat zählen Nettolohn und modellierte Ausschüttung. Ein Firmenverlust wird für den Vergleich als vollständig privat finanziert ausgewiesen. Einbehaltener Gewinn und Stammkapital zählen nicht zum privat verfügbaren Betrag.
- **UG:** Den erwarteten persönlichen Zufluss nach Steuern, Abgaben und allfälligem privatem Finanzierungsbedarf für das ganze Projekt eingeben. Die Rücklage, Firmensteuer und Ausschüttung separat mit der Buchhaltung klären. Das Feld kann leer bleiben und akzeptiert auch einen negativen Zufluss.
- **Private Kosten:** Monatliche Kosten werden für alle Varianten mit der Projektlaufzeit multipliziert. Modellabhängige Netto-Erstattungen nur einmal erfassen. Modellsteuern sind effektive Prozentsätze auf den angezeigten Modellgrundlagen, keine amtlichen Tarife. Für ein Angebot die absoluten Steuern und Abgaben separat bestimmen und die Modellwerte entsprechend anpassen.

Die Fachlinks im Dashboard führen zu offiziellen Schweizer und deutschen Stellen. Stand der Prüfung: 7. Dezember 2026.

## Datenschutz und Veröffentlichung

Eingaben bleiben im Arbeitsspeicher des Browsers und werden nur auf Wunsch per localStorage gespeichert. Exportierte JSON-Dateien können persönliche Daten enthalten und gehören nicht ins Repository. Es gibt keine extern geladenen Schriftarten, Tracking-Skripte oder API-Aufrufe.

Für GitHub Pages gehören `index.html`, `style.css`, `script.js`, `README.md` und `.gitignore` in das Stammverzeichnis von `main`. Unter **Settings → Pages** als Quelle **Deploy from a branch → main → / (root)** auswählen. Alle benötigten Ressourcen sind relativ verlinkt.
