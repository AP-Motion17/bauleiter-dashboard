# Berechnungen, Quellen und Grenzen

## Zeit, Vertrag und Währung

Mit Datumspaar zählt jeder Kalendertag inklusive Enddatum. Pro Jahr gilt der Anteil Projekttage ÷ Kalendertage des Jahres. Die Projektmonate entsprechen zwölfmal der Summe der Anteile. Ohne Datumspaar gilt Monate ÷ 12. Das Modell verteilt Jahreslohn, Vorsorge und laufende Kosten gleichmässig. Ein bestätigter Wechsel der AHV-/ALV-Sätze oder des Plafonds wird ab dem eingegebenen Jahr auf dessen Projektanteil angewendet. Individuelle unterjährige Lohnperioden und Sozialversicherungswechsel separat abrechnen.

Ein eingegebener Monatslohn ersetzt den Jahreslohn. Der Rechner multipliziert ihn mit 12 oder 13, addiert den jährlichen Bonus und berücksichtigt das Pensum. Vergütete Überstunden werden einmal hinzugefügt. Der direkt eingegebene Jahreslohn gilt als bereits vereinbarter Bruttolohn inklusive 13. Monatslohn und Bonus. Nettoerstattungen werden nur einmal nach Steuern hinzugerechnet.

Direkt eingegebene verrechenbare Projektstunden ersetzen die Tagesrechnung. In der Detailplanung gelten 52 Wochen abzüglich der eingegebenen Ferien-, Feier- und Ausfalltage. EUR-Honorare werden mit dem eingegebenen CHF/EUR-Kurs umgerechnet. Ein Tagessatz ersetzt den Stundenansatz und wird durch die eingetragenen Tagesstunden geteilt.

## Vergleich

- **Anstellung:** Brutto minus AHV/IV/EO, ALV auf den modellierten versicherten Lohn, persönliche PK und übrige Abzüge, persönliche Steuer und private Kosten plus Nettoerstattungen.
- **Einzelfirma:** Honorar ohne MWST minus laufende und einmalige Geschäftsaufwände, pauschale Sozialabgaben auf positiven Gewinn, Vorsorge und persönliche Steuer. Die pauschale Eingabe ersetzt die sinkende Beitragsskala und individuelle Bemessungsgrundlage nicht.
- **GmbH:** Firmenumsatz minus Geschäftsaufwände, eigener Bruttolohn, Arbeitgeberkosten und Gewinnsteuer. Ausschüttungsanteil auf positiven Nachsteuergewinn. Privat verfügbar sind Bruttolohn plus Ausschüttung minus persönliche Lohnabzüge, persönliche Steuer, private Kosten und der modellhaft privat finanzierte Firmenverlust. Stammkapital und einbehaltener Firmengewinn sind kein privater Zufluss.
- **Deutsche UG:** bestätigter Privatbetrag abzüglich privater Kosten. Geschäftsführerlohn, Ausschüttung und Unternehmenssteuer können dokumentiert werden und werden nicht erneut verrechnet.
- **Anstellung + UG:** verfügbares Ergebnis der Schweizer Anstellung plus bestätigter zusätzlicher UG-Nettozufluss minus zusätzliche Gesamtsteuerwirkung. Die Steuerwirkung darf null oder negativ sein.
- **Payroll:** Angebotener Bruttolohn hat Vorrang. Alternativ Kundenbudget ohne MWST minus Gebühr und Versicherungen, dividiert durch 1 plus Arbeitgeberkostensatz. Anschliessend eigene Lohnabzüge, Steuer, Nettoerstattungen und private Kosten wie bei einer Anstellung. Ein negativer Rest aus dem Kundenbudget ergibt keinen positiven Modelllohn.

Bestätigte Steuerbeträge gelten für das gesamte Projekt und ersetzen den jeweiligen Modellprozentsatz. Null ist ein gültiger bestätigter Betrag. Das Dashboard berechnet weder Bundes-, Kantons-, Gemeinde- oder Quellensteuertarife noch deutsche persönliche oder betriebliche Tarife automatisch. MWST, Anrechnung, Quellensteuerkorrekturen und allfällige Rückerstattungen separat prüfen. Die Kaution ist gebundene Liquidität, keine definitive Ausgabe.

## Break-even und Entscheidung

Der Break-even invertiert die Einzelfirma-Rechnung inklusive Geschäftsaufwand, Sozialabgaben, Vorsorge und Steuern am verfügbaren Einkommen der Anstellung. Ein bestätigter Steuerbetrag bleibt dabei fix. Der Stundenwert wird in der Honorarwährung auf den nächsten Rappen bzw. Cent aufgerundet. Ohne Stunden oder bei einer unerreichbaren Schwelle bleibt der Wert offen. Der Vergleichslohn sucht den kleinsten Jahreslohn im Modell, der bei denselben privaten Kosten das Einzelfirma-Ergebnis erreicht. Die Empfehlung ist eine Prüfpriorität aus Nutzerfreigabe, Berechenbarkeit und gewählter Präferenz. Sie entscheidet keine rechtliche Eignung.

## Datenquellen und Genauigkeit

- [BFS Lohnstrukturerhebung 2024](https://dam-api.bfs.admin.ch/hub/api/dam/assets/36195847/master): standardisierte Vollzeit-Bruttolöhne. Verlässlich für veröffentlichte Aggregate, ungeeignet als kantons- und rollenspezifisches Angebot. Salarium ist direkt verlinkt. Honorare und profilspezifische Bandbreiten benötigen eigene Belege.
- [BFS Bestandsmieten 2020–2024](https://statistik.admin.ch/de/asset/36398542): beobachtete Nettomieten, keine Preisprognose für neue Vermietungen oder Serviced Apartments. Die drei Kostensichten sind frei gekennzeichnete Modellvarianten; nur ausgewählte variable Kosten ändern sich.
- [BSV, Beitragssätze](https://www.bsv.admin.ch/de/beitraege-im-ueberblick): Schweizer Lohnabzüge gelten nur bei entsprechender Unterstellung. PK, Unfallversicherung, Familienzulagen, Verwaltungskosten und Arbeitgeberabgaben hängen von Versicherungs- und Vertragsdaten ab.
- [ESTV-Steuerrechner](https://swisstaxcalculator.estv.admin.ch/?lang=de), [BMF-DBA](https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/Internationales_Steuerrecht/Staatenbezogene_Informationen/Laender_A_Z/Schweiz/2023-12-07-ansaessigkeitsbescheinigungen-und-arbeitgeberbescheinigung-ueber-die-nichtrueckkehr.pdf?__blob=publicationFile&v=4#page=10), [SEM](https://www.sem.admin.ch/de/faq-personenfreizuegigkeit), [SECO](https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih) und [DVKA](https://www.dvka.de/de/arbeitgeber-erwerbstaetige/antraege-finden/entsendung-ins-ausland/entsendung/entsendung-ins-ausland-detailseiten/schweiz.html): amtliche Abklärung.

Quellenstand der redaktionellen Prüfung: 7. Dezember 2026.
