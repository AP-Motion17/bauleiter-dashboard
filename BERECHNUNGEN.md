# So rechnet SwissWork

## Projekt und Angebotswerte

Die Laufzeit wird mit Monaten ÷ 12 für Jahresbeträge anteilig berücksichtigt. Jahreslohn wird einmal erfasst. Bei Monatslohn wird dieser mit 12 oder 13 multipliziert. Der Bonus kommt als zusätzlich geschuldeter Jahresbetrag dazu. Bei Wechsel zwischen Anzeigeperioden rechnet das Formular den Betrag um.

Für den Tagessatz werden fünf Arbeitstage pro Woche angenommen. Verrechenbare Stunden sind Tage pro Jahr × Wochenstunden ÷ 5 × Projektanteil. Ein direkt eingetragener Gesamtwert hat Vorrang. EUR-Honorare werden mit dem eingegebenen CHF/EUR-Kurs umgerechnet. Umsatz ist Honorar ohne MWST.

## Anstellung

Auf dem Bruttolohn gelten bei Schweizer Unterstellung 5,3 % AHV/IV/EO und 1,1 % ALV auf Lohn bis zum Jahresplafond CHF 148’200. Die Jahreswerte und der Deckel werden nach Projektdauer anteilig berücksichtigt. Die verwendeten Lohnbeiträge gelten als Modell für die ganze Projektdauer. Jahreswechsel verschiedener Beitragssätze und einzelne Lohnperioden sind gesondert zu abrechnen. Pensionskasse und übrige Lohnabzüge sind änderbare Beispiele. Prozentuale Steuern werden auf den positiven Lohn nach diesen Abzügen berechnet. Ein bestätigter effektiver Jahressteuerbetrag ersetzt die Schätzung.

Netto nach Steuern plus weitere **Netto**-Spesen und Unterkunftszuschuss, abzüglich der gesamten privaten Kosten, ergibt den verfügbaren Betrag. Der Unterkunftszuschuss kann im Modell höchstens die eingetragene Miete decken. Unterkunft nicht zusätzlich als Spesen erfassen und allfällige Steuerwirkung vorab klären.

## Einzelfirma und Break-even

Vom Honorar gehen Geschäftskosten und einmalige Gründungskosten ab. Versicherungen und Treuhand nur zusätzlich erfassen, soweit sie nicht im Sammelbetrag stehen. Sozialabgaben werden pauschal auf den positiven Gewinn modelliert oder als bestätigter Jahresbetrag eingegeben. Die amtliche Bemessung, sinkende Skala und Mindestbeiträge sind keine Funktionen des Modells. Vorsorge und Steuer werden separat abgezogen. Der Break-even invertiert diese Modellrechnung so, dass der privat verfügbare Betrag der Anstellung erreicht wird. Ein bestätigter Steuer- oder Beitragsbetrag bleibt dabei fix. Der Satz wird je Stunde in der gewählten Honorarwährung auf den nächsten Rappen oder Cent aufgerundet. Ohne verrechenbare Stunden oder bei unerreichbarer Zielgrösse bleibt der Satz offen.

## GmbH und UG

Der GmbH-Umsatz übernimmt den CHF-Gegenwert des Einzelfirma-Honorars, sofern kein eigener GmbH-Stundensatz eingegeben ist. Firmengewinn berücksichtigt Aufwand, Gründung, eigenen Bruttolohn und Arbeitgeberkosten. Ausschüttungen werden nur aus positivem Nachsteuergewinn modelliert. Privat verfügbar sind Nettolohn und Netto-Ausschüttung abzüglich Privatausgaben und eines modellhaft vollständig privat finanzierten Fehlbetrags. Stammkapital, verbliebener Firmengewinn und persönliche Mittel sind getrennt. Die Ausschüttungsberechtigung, Verrechnungssteuer und DBA-Korrekturen separat prüfen.

Bei der UG sind alle Beträge pro Projekt und in CHF zu erfassen. Entweder bestätigten privaten Nettozufluss vor Privatausgaben eingeben oder alle vier bestätigten persönlichen Bruttokomponenten, Steuern und Abzüge ergänzen. Der direkte Nettozufluss hat Vorrang. Unternehmensumsatz, Geschäftskosten und Firmensteuer werden angezeigt, aber nicht nochmals vom persönlichen Zufluss abgezogen. Schweizer Betriebsstätte, A1 und Besteuerung in beiden Ländern werden nicht automatisch bestimmt. Die Jahresangabe privat verfügbar ist eine lineare Hochrechnung des Projektergebnisses und kein Kalenderjahres-Steuerwert.

## Quellen und Modellgrenzen

- [BSV · Beitragssätze](https://www.bsv.admin.ch/de/beitraege-im-ueberblick), [AHV/IV · Lohnbeiträge](https://www.ahv-iv.ch/p/2.01.d) und [AHV/IV · ALV](https://www.ahv-iv.ch/p/2.08.d). Bei Änderungen die Beitragstabellen in `model.js` und das Quellenjahr aktualisieren.
- [ESTV-Steuerrechner](https://swisstaxcalculator.estv.admin.ch/?lang=de), [SIF · DBA-Änderung ab 2026](https://www.sif.admin.ch/de/inkrafttreten-des-aenderungsprotokolls-zum-doppelbesteuerungsabkommen-mit-deutschland), [SEM · Personenfreizügigkeit](https://www.sem.admin.ch/de/faq-personenfreizuegigkeit). Wohnort, Alter, Zivilstand und Kinder werden als persönliche Abklärungspunkte erfasst und lösen keinen automatischen Tarif aus.
- [GebV-HReg](https://www.fedlex.admin.ch/eli/cc/2020/180/de) für Grundgebühren und [KMU-Portal](https://www.kmu.admin.ch/de/gmbh-haftung-stammkapital-gruendung) für Beratung und Notar als Orientierung. Zusatzkosten sind fallabhängig. Die eingegebenen jährlichen Betriebskosten sind Beispiele oder eigene Offerten und keine Marktpreise.
- [Salarium](https://www.salarium.bfs.admin.ch/) und [Priminfo](https://www.priminfo.admin.ch/) zur individuellen Orientierung. SwissWork ruft externe Rechner nicht automatisch auf und übergibt ihnen keine persönlichen Eingaben.

Quellen geprüft am 7. Dezember 2026.

## Schweizer Quellensteuer in der Lohnübersicht

Die Orientierung zeigt bei bestätigtem steuerlichem Grenzgängerstatus nach DBA und vorhandener Ansässigkeitsbescheinigung Gre-1 die Obergrenze von 4,5 % des Bruttolohns. Ein tatsächlicher Schweizer Monatsabzug kann separat eingetragen werden und hat Vorrang. Beides dient der Erklärung und ändert das Ergebnis nicht. Im Ergebnis zählt die geschätzte oder bestätigte persönliche Gesamtsteuer. Schweizer Quellensteuer, die in Deutschland angerechnet wird, nicht doppelt erfassen. Die Monatsbeträge sind Durchschnittswerte, insbesondere bei 13. Monatslohn und Bonus.
