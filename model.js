'use strict';

const cantonNames = 'AG|AI|AR|BE|BL|BS|FR|GE|GL|GR|JU|LU|NE|NW|OW|SG|SH|SO|SZ|TG|TI|UR|VD|VS|ZG|ZH'.split('|');
const roleNames = [
  'Bauleiter', 'Senior Bauleiter', 'Projektleiter Bau', 'Pharma Project Manager',
  'Construction Manager', 'Senior Construction Manager', 'Engineering Project Manager',
  'Site Manager', 'EPC/EPCM Project Manager', 'Commissioning Manager', 'Technical Project Manager',
];
const costItems = [
  'Nebenkosten', 'Internet', 'Strom', 'Parkplatz', 'Restaurants', 'Verpflegung am Arbeitsplatz',
  'Zusätzliche Flug- und Zugtickets', 'Auto ohne Treibstoff', 'Treibstoff', 'Versicherungen',
  'Zusätzliche private Altersvorsorge', 'Weiterlaufende Kosten in Deutschland',
];
const modelLabels = ['Anstellung', 'Einzelfirma', 'CH GmbH', 'DE UG', 'Anstellung + UG', 'CH Payroll'];
const clearanceOptions = ['Offen', 'Geprüft – plausibel', 'Ausgeschlossen'];
const monthlyCostPresets = ['Eigene Eingaben', 'Sparsam (−15 % variable Ausgaben)', 'Realistisch (eigene Werte)', 'Komfortabel (+20 % variable Ausgaben)'];
const schema = {
  marketFields: [
    ['role', 'Berufsbezeichnung', roleNames], ['industry', 'Branche', ['Pharma', 'Life Sciences', 'Chemie', 'Engineering', 'Baugewerbe', 'Forschung und Entwicklung', 'Gesamtwirtschaft']],
    ['seniority', 'Seniorität', ['', 'Junior', 'Erfahren', 'Senior', 'Leitung']], ['size', 'Projektgrösse / Budget', 'text'],
    ['lead', 'Personalverantwortung', 'text'], ['specialty', 'Spezialisierung', 'text'], ['gmp', 'GMP-Erfahrung', ['', 'Ja', 'Nein']],
    ['contractType', 'Vertragstyp', ['Festanstellung', 'Externer Projektauftrag']],
    ['low', 'Belegte Untergrenze (Brutto/Monat CHF)', 'number'], ['median', 'Belegter Median (Brutto/Monat CHF)', 'number'],
    ['high', 'Belegte Obergrenze (Brutto/Monat CHF)', 'number'], ['marketRate', 'Belegter externer Ansatz (CHF/h)', 'number'],
    ['marketSource', 'Quelle, Datenstand, Methode und Verlässlichkeit eigener Werte', 'text'],
  ],
  profileFields: [
    ['nationality', 'Nationalität', 'text'], ['religion', 'Konfession (optional)', 'text'], ['experience', 'Berufserfahrung (Jahre)', 'number'],
    ['jobStatus', 'Aktuelle berufliche Situation', 'text'], ['hasUg', 'Bestehende deutsche UG', ['', 'Ja', 'Nein']],
    ['clients', 'Anzahl weiterer Auftraggeber', 'number'], ['otherIncomeDE', 'Weitere deutsche Einkünfte (CHF/Jahr, nur Abklärung)', 'number'],
    ['homeDE', 'Wohnort Deutschland', 'text'], ['homeCH', 'Wohngemeinde Schweiz', 'text'], ['canton', 'Projektkanton', ['', ...cantonNames]],
    ['workTown', 'Arbeitsgemeinde', 'text'], ['returnTrips', 'Heimfahrten pro Monat', 'number'],
    ['coverage', 'Bestehende Krankenversicherung', 'text'], ['socialStatus', 'Sozialversicherungsstatus / A1', 'text'],
    ['residenceType', 'Aufenthaltsmodell', ['', 'Täglicher Grenzgänger', 'Wochenaufenthalt', 'Umzug in die Schweiz', 'Entsendung', 'Selbstständige Tätigkeit']],
    ['perspective', 'Perspektive', ['', 'Ein Projekt', 'Mehrere Projekte', 'Unternehmen aufbauen']],
  ],
  contractFields: [
    ['startDate', 'Projektbeginn', 'date'], ['endDate', 'Projektende inklusive', 'date'],
    ['monthlySalary', 'Monatslohn bei 100 % CHF (ersetzt Jahreslohn)', 'number'],
    ['thirteenth', 'Bei Monatslohn: 13. Monatslohn', ['', 'Ja', 'Nein']], ['bonus', 'Bei Monatslohn: Jahresbonus bei 100 % (CHF)', 'number'],
    ['workload', 'Beschäftigungsgrad % für Detailplanung', 'number', 100, 100, 0.1], ['weekHours', 'Wochenstunden bei 100 %', 'number'],
    ['weekDays', 'Arbeitstage pro Woche bei 100 %', 'number', 5, 7, 1],
    ['holiday', 'Ferientage pro Jahr', 'number'], ['publicHolidays', 'Feiertage pro Jahr', 'number'],
    ['outage', 'Unbezahlte Ausfalltage pro Jahr', 'number'], ['billableHours', 'Verrechenbare Projektstunden (überschreibt Tagesmodell)', 'number'],
    ['dayRate', 'Tagessatz in Honorarwährung (ersetzt Stundensatz)', 'number'],
    ['overtime', 'Vergütete Überstunden im Projekt', 'number'], ['overtimeRate', 'Bruttovergütung je Überstunde (CHF)', 'number'],
    ['housingBenefit', 'Unterkunftszuschuss netto pro Monat', 'number'], ['travelBenefit', 'Reisekostenerstattung netto pro Monat', 'number'],
    ['mealBenefit', 'Verpflegungsentschädigung netto pro Monat', 'number'], ['otherBenefit', 'Weitere Nettoleistungen pro Monat', 'number'],
  ],
  taxFields: [
    ['taxYear', 'Steuerjahr (Dokumentation)', 'number', 2026, 2100, 1900], ['taxCanton', 'Steuerkanton', ['', ...cantonNames]],
    ['taxTown', 'Steuergemeinde', 'text'], ['alvCap', 'ALV-Plafond CHF/Jahr (2026 Vorgabe)', 'number', 148200],
    ['newRateYear', 'Ab Jahr: bestätigte abweichende Lohnbeiträge (optional)', 'number', null, 2100, 1900],
    ['newAhv', 'Ab diesem Jahr: AHV/IV/EO Arbeitnehmer %', 'number', null, 100],
    ['newAlv', 'Ab diesem Jahr: ALV %', 'number', null, 100],
    ['newAlvCap', 'Ab diesem Jahr: ALV-Plafond CHF', 'number'],
    ['employeeTaxCHF', 'Anstellung: bestätigte persönliche Steuer je Projekt', 'number'],
    ['soleTaxCHF', 'Einzelfirma: bestätigte persönliche Steuer je Projekt', 'number'],
    ['companyTaxCHF', 'GmbH: bestätigte Unternehmenssteuer je Projekt', 'number'],
    ['companyPersonalTaxCHF', 'GmbH: bestätigte persönliche Steuer inkl. Dividende je Projekt', 'number'],
    ['payTaxCHF', 'Payroll: bestätigte persönliche Steuer je Projekt', 'number'],
  ],
  moreModelFields: [
    ['soleLiability', 'Einzelfirma: zusätzliche Haftpflicht pro Jahr', 'number'],
    ['soleAccounting', 'Einzelfirma: zusätzliche Buchhaltung pro Jahr', 'number'],
    ['soleRisk', 'Einzelfirma: zusätzliche Erwerbsausfallversicherung pro Jahr', 'number'],
    ['companyInsurance', 'GmbH: zusätzliche Firmenversicherungen pro Jahr', 'number'],
    ['companyNotary', 'GmbH: zusätzliche Notariats- und Registerkosten einmalig', 'number'],
    ['parallelNet', 'Anstellung + UG: zusätzlicher bestätigter Nettozufluss je Projekt', 'number', null, 1e8, -1e8],
    ['parallelTaxCHF', 'Anstellung + UG: zusätzliche Steuerwirkung je Projekt (0 falls keine)', 'number', null, 1e8, -1e8],
    ['payGross', 'Payroll: bestätigter Jahresbruttolohn in CHF', 'number'],
    ['payBudget', 'Payroll: Kundenbudget pro Jahr exkl. MWST (Alternative)', 'number'],
    ['payFee', 'Payroll: Vermittlungs- und Verwaltungsgebühr pro Jahr', 'number'],
    ['payInsurance', 'Payroll: zusätzliche Arbeitgeberversicherungen pro Jahr', 'number'],
    ['payEmployer', 'Payroll: Arbeitgeberabgaben % (Angebot)', 'number', 0, 100],
    ['payPension', 'Payroll: eigener PK-Beitrag pro Jahr', 'number'],
    ['payOther', 'Payroll: weitere Lohnabzüge %', 'number', 0, 100],
    ['payReimbursement', 'Payroll: Nettoerstattungen pro Monat', 'number'],
    ['ugSalary', 'UG: Geschäftsführerlohn (Dokumentation; im Netto enthalten)', 'number'],
    ['ugDividend', 'UG: Ausschüttung (Dokumentation; im Netto enthalten)', 'number'],
    ['ugCompanyTax', 'UG: Unternehmensteuer (Dokumentation)', 'number'],
  ],
  moreCostFields: [
    ['costPreset', 'Kostenperspektive', monthlyCostPresets],
    ['apartment', 'Serviced Apartment CHF/Monat (ersetzt Wohnung)', 'number'],
    ...costItems.map((label, i) => ['cost' + i, label + ' zusätzlich CHF/Monat', 'number']),
    ['upfront', 'Einmalige definitive Ausgaben CHF', 'number'], ['deposit', 'Rückzahlbare Mietkaution CHF', 'number'],
  ],
  negotiationFields: [
    ['targetSalary', 'Persönlicher Zieljahreslohn CHF', 'number'],
    ['targetRate', 'Persönlicher Zielstundensatz in Honorarwährung', 'number'],
    ['termination', 'Kündigung, Verlängerung und Haftung (Notizen)', 'text'],
    ['paymentTerms', 'Zahlungsfrist und Spesenregelung (Notizen)', 'text'],
  ],
  priorityFields: [
    ['priority', 'Was ist dir am wichtigsten?', ['Verdienst', 'Sicherheit', 'Wenig Verwaltung', 'Unternehmensaufbau']],
    ...modelLabels.map((label, i) => ['clear' + i, 'Rechtlicher Prüfstand: ' + label, clearanceOptions]),
    ['onsiteChecks', 'Offene Fragen / behördliche Rückmeldung', 'text'],
  ],
};

const allExtraFields = Object.values(schema).flat();
const extraDefaults = Object.fromEntries(allExtraFields.map(([id, , type, value]) =>
  [id, value ?? (Array.isArray(type) ? type[0] : type === 'number' ? null : '')]));
let pendingExtra = { ...extraDefaults };

function sanitiseExtra(raw) {
  const data = { ...extraDefaults };
  for (const [id, , type, , max = 1e8, min = 0] of allExtraFields) {
    const v = raw?.[id];
    if (Array.isArray(type) && type.includes(v)) data[id] = v;
    if (type === 'number' && (v === null && extraDefaults[id] === null || Number.isFinite(v) && v >= min && v <= max)) data[id] = v;
    if (type === 'text' && typeof v === 'string') data[id] = v.slice(0, 300);
    if (type === 'date' && typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) data[id] = v;
  }
  return data;
}

function readExtra() {
  const updated = { ...pendingExtra };
  for (const [id, , type] of allExtraFields) {
    const input = document.getElementById(id);
    if (input?.validity.valid) updated[id] = type === 'number'
      ? (input.value === '' ? extraDefaults[id] : input.valueAsNumber) : input.value;
  }
  pendingExtra = sanitiseExtra(updated);
  return { ...pendingExtra };
}

function restoreExtra(raw) {
  pendingExtra = sanitiseExtra(raw);
  for (const [id] of allExtraFields) {
    const input = document.getElementById(id);
    if (input) input.value = pendingExtra[id] ?? '';
  }
}

function isCleared(index) {
  return pendingExtra['clear' + index] === clearanceOptions[1];
}

const utcDay = 86400000;

function projectCalendar(start, end) {
  if (!start || !end) return [];
  const first = new Date(start + 'T00:00:00Z');
  const last = new Date(end + 'T00:00:00Z');
  if (!Number.isFinite(+first) || !Number.isFinite(+last) || last < first ||
      (last - first) / utcDay > 366 * 5) return [];
  const parts = [];
  for (let year = first.getUTCFullYear(); year <= last.getUTCFullYear(); year++) {
    const from = Date.UTC(year, 0, 1);
    const to = Date.UTC(year + 1, 0, 1);
    const count = (Math.min(+last + utcDay, to) - Math.max(+first, from)) / utcDay;
    parts.push({ year, days: count, factor: count / ((to - from) / utcDay) });
  }
  return parts;
}

function contractInputs(state, extra = null) {
  const s = { ...extraDefaults, ...((extra ?? state.extra) || readExtra()), ...state };
  s.calendar = projectCalendar(s.startDate, s.endDate);
  if (s.calendar.length) s.months = 12 * s.calendar.reduce((sum, part) => sum + part.factor, 0);
  const years = s.months / 12;
  if (s.monthlySalary != null) {
    s.salary = (s.monthlySalary * (s.thirteenth === 'Ja' ? 13 : 12) + (s.bonus ?? 0)) * s.workload / 100;
  }
  s.salary += (s.overtime ?? 0) * (s.overtimeRate ?? 0) / years;
  if (s.weekHours != null) {
    const annualDays = Math.max(0, 52 * s.weekDays - (s.holiday ?? 0) - (s.publicHolidays ?? 0) - (s.outage ?? 0));
    s.hours = s.weekHours / s.weekDays;
    s.days = annualDays * s.workload / 100;
  }
  if (s.dayRate != null) s.rate = s.hours ? s.dayRate / s.hours : 0;
  if (s.billableHours != null) {
    if (s.hours === 0) s.hours = 1;
    s.days = s.billableHours / years / s.hours;
  }
  s.ereimb += (s.housingBenefit ?? 0) + (s.travelBenefit ?? 0) + (s.mealBenefit ?? 0) + (s.otherBenefit ?? 0);
  s.biz += (s.soleLiability ?? 0) + (s.soleAccounting ?? 0) + (s.soleRisk ?? 0);
  s.gcost += s.companyInsurance ?? 0;
  s.gsetup += s.companyNotary ?? 0;
  return s;
}

function projectExpenses(s) {
  const basic = (s.apartment ?? s.rent) + s.travel + s.health + s.other;
  const factor = s.costPreset === monthlyCostPresets[1] ? 0.85 : s.costPreset === monthlyCostPresets[3] ? 1.2 : 1;
  const variable = s.food + [4, 5, 6, 7, 8].reduce((sum, i) => sum + (s['cost' + i] ?? 0), 0);
  const fixed = [0, 1, 2, 3, 9, 10, 11].reduce((sum, i) => sum + (s['cost' + i] ?? 0), 0);
  const monthly = basic + fixed + variable * factor;
  const once = s.upfront ?? 0;
  return { monthly, once, deposit: s.deposit ?? 0, total: monthly * s.months + once };
}

function lowerBound(valueAt, target) {
  if (valueAt(0) >= target) return 0;
  let low = 0;
  let high = 1e8;
  if (valueAt(high) < target) return null;
  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    if (valueAt(mid) < target) low = mid;
    else high = mid;
  }
  return Math.ceil(high);
}
