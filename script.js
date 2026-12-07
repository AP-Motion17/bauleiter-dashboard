const groups = [
  ['Projekt und Wohnsitz', [
    ['months', 'Projektdauer (Monate)', 12, 1, 60],
    ['days', 'Verrechenbare Tage pro Jahr', 210, 0, 366],
    ['hours', 'Stunden pro Tag', 8.5, 0, 24],
    ['place', 'Projektort / Kanton', 'Noch offen'],
    ['res', 'Wohnsitz / Rückkehr', 'Wochenaufenthalt CH, Wohnsitz DE', ['Wochenaufenthalt CH, Wohnsitz DE', 'Wohnsitz CH', 'Tägliches Pendeln DE', 'Noch offen']],
    ['age', 'Alter', 45, 18, 100],
    ['family', 'Familienstand', 'Offen', ['Offen', 'Ledig', 'Verheiratet', 'Andere']],
    ['kids', 'Kinder', 0, 0, 20],
    ['nights', 'Berufliche Nichtrückkehrtage im Projekt', 180, 0, 1825],
    ['currency', 'CHF je EUR (für EUR-Angebote)', 0.95, 0.01, 10]
  ]],
  ['Anstellung', [
    ['salary', 'Jahresbruttolohn inkl. 13. / Bonus', 140000],
    ['ahv', 'AHV/IV/EO Arbeitnehmer %', 5.3, 0, 100],
    ['alv', 'ALV % bis CHF 148’200 jährlich', 1.1, 0, 100],
    ['pk', 'Eigener PK-Beitrag pro Jahr', 10000],
    ['acc', 'Weitere Lohnabzüge %', 1, 0, 100],
    ['etax', 'Effektive Gesamt-Einkommenssteuer % (Modell)', 20, 0, 100],
    ['ereimb', 'Netto-Spesen / Arbeitgebererstattung pro Monat', 0]
  ]],
  ['Selbstständigkeit / Einzelfirma', [
    ['rate', 'Stundensatz exkl. MWST', 130],
    ['ratecur', 'Währung Honorar', 'CHF', ['CHF', 'EUR']],
    ['biz', 'Geschäftskosten pro Jahr (Buchhaltung, Haftpflicht, IT usw.)', 12000],
    ['setup', 'Einmalige Gründungskosten', 500],
    ['soc', 'AHV und übrige Sozialabgaben % (Modellwert)', 11, 0, 100],
    ['ret', 'Eigene Vorsorge pro Jahr', 15000],
    ['stax', 'Effektive Gesamt-Einkommenssteuer % (Modell)', 25, 0, 100],
    ['sreimb', 'Netto-Kostenersatz pro Monat, zusätzlich zum Honorar', 0]
  ]],
  ['GmbH / deutsche UG – optionaler Vergleich', [
    ['grate', 'GmbH-Stundensatz in CHF exkl. MWST', 130],
    ['gpk', 'Eigener PK-Beitrag GmbH pro Jahr', 10000],
    ['gacc', 'Weitere Lohnabzüge GmbH %', 1, 0, 100],
    ['gcost', 'GmbH Geschäftskosten pro Jahr', 16000],
    ['gsetup', 'GmbH Gründungskosten einmalig', 2500],
    ['gsalary', 'Eigener GmbH Jahresbruttolohn', 130000],
    ['gpay', 'Arbeitgeberabgaben inkl. PK % (pauschal)', 15, 0, 100],
    ['gtax', 'GmbH effektive Gewinnsteuer %', 15, 0, 100],
    ['gpers', 'Persönliche effektive Lohnsteuer %', 20, 0, 100],
    ['divtax', 'Effektive persönliche Dividendensteuer %', 20, 0, 100],
    ['dist', 'Ausschüttungsanteil des Nachsteuergewinns %', 100, 0, 100],
    ['ugnet', 'UG: persönlicher Nettozufluss je Projekt in CHF (leer = offen)', null, -100000000, 100000000]
  ]],
  ['Monatliche private Kosten (alle Modelle)', [
    ['rent', 'Wohnung / Serviced Apartment', 2000],
    ['travel', 'Heimfahrten Deutschland', 400],
    ['food', 'Verpflegung / Alltag', 800],
    ['health', 'Krankenversicherung', 450],
    ['other', 'Weitere Kosten inkl. laufender DE-Wohnkosten', 150]
  ]],
];
const checks = [
  'Schriftliches Lohnangebot inkl. 13. Monatslohn und Bonus',
  'Dienstleistungsvertrag mit Honorar exkl. MWST und Leistungsumfang',
  'Mindeststunden, Laufzeit, Kündigung und Verlängerung',
  'Ferien, Feiertage, Überstunden und Ausfallzeiten',
  'Unterkunft, Heimfahrten, Verpflegung und Spesen',
  'Bewilligung beim zuständigen Kanton schriftlich klären',
  'Selbstständigkeit / Personalverleih rechtlich prüfen',
  'DBA-Ansässigkeit, Quellensteuer und Betriebsstätte prüfen',
  'Sozialversicherung / A1 und Krankenversicherung klären',
  'Berufshaftpflicht, Haftungsgrenzen und Zahlungsfristen',
  'Pensionskasse, Unfallversicherung und Arbeitgeberbeiträge',
];
const links = [
  ['SEM – Arbeiten in der Schweiz', 'https://www.sem.admin.ch/de/in-der-schweiz-arbeiten'],
  ['SEM – 90-Tage-Meldeverfahren', 'https://www.sem.admin.ch/de/meldeverfahren'],
  ['SEM – Personenfreizügigkeit FAQ', 'https://www.sem.admin.ch/de/faq-personenfreizuegigkeit'],
  ['ESTV – offizieller Steuerrechner', 'https://www.estv.admin.ch/de/steuerrechner-steuern-berechnen'],
  ['ESTV – Quellensteuer und Tarife', 'https://www.estv.admin.ch/de/quellensteuer'],
  ['BMF – DBA Deutschland–Schweiz: Grenzgänger', 'https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/Internationales_Steuerrecht/Staatenbezogene_Informationen/Laender_A_Z/Schweiz/2023-12-07-ansaessigkeitsbescheinigungen-und-arbeitgeberbescheinigung-ueber-die-nichtrueckkehr.pdf?__blob=publicationFile&v=4#page=10'],
  ['SIF – DBA-Änderung ab 2026', 'https://www.sif.admin.ch/de/inkrafttreten-des-aenderungsprotokolls-zum-doppelbesteuerungsabkommen-mit-deutschland'],
  ['AHV/IV – Beitragssätze 2026', 'https://www.ahv-iv.ch/Portals/0/adam/AHV-IV/Ypzfdm2t_km4jeHFYxWRdA/Document/Synoptische%20Tabelle%2020-1.pdf'],
  ['AHV/IV – Beitragsrechner', 'https://www.ahv-iv.ch/de/Sozialversicherungen/Alters-und-Hinterlassenenversicherung-AHV/Online-Rechner/Selbststaendigerwerbende'],
  ['ESTV – Mehrwertsteuer', 'https://www.estv.admin.ch/de/mehrwertsteuer'],
  ['SECO – Entsendung und Personalverleih', 'https://www.seco.admin.ch/de/entsendung-und-mindestlohnrechner'],
  ['KMU-Portal – Firmengründung', 'https://www.kmu.admin.ch/de/checkliste-gruendung-eines-einzelunternehmens-einer-gmbh-oder-ag'],
  ['KMU-Portal – Schweizer GmbH', 'https://www.kmu.admin.ch/de/rechtsform-gesellschaft-mit-beschraenkter-haftung-gmbh'],
  ['Deutschland – UG-Rücklage (§ 5a GmbHG)', 'https://www.gesetze-im-internet.de/gmbhg/__5a.html'],
  ['SEM – Grenzgängerbewilligung', 'https://www.sem.admin.ch/de/ausweis-g-eu-efta-grenzgaengerbewilligung'],
  ['SEM – Kantonale Migrations- und Arbeitsmarktbehörden', 'https://www.sem.admin.ch/de/kantonale-migrations-und-arbeitsmarktbehoerden'],
  ['Deutschland – Körperschaftsteuergesetz', 'https://www.gesetze-im-internet.de/kstg_1977/BJNR025990976.html'],
  ['Deutschland – Gewerbesteuergesetz', 'https://www.gesetze-im-internet.de/gewstg/GewStG.pdf'],
  ['BFS – Bestandsmieten nach Kanton und Bezugsdauer', 'https://statistik.admin.ch/de/asset/36398542'],
  ['ch.ch – Kantonale und kommunale Behörden', 'https://www.ch.ch/de/sicherheit-und-recht/behordenadressen/'],
  ['ESTV – Amtlicher Einkommens- und Gewinnsteuerrechner', 'https://swisstaxcalculator.estv.admin.ch/?lang=de'],
  ['BFS – Salarium', 'https://www.salarium.bfs.admin.ch/'],
  ['SECO – Verzeichnis der bewilligten Schweizer Personaldienstleister', 'https://www.seco.admin.ch/de/private-arbeitsvermittlung-und-personalverleih'],
  ['BSV – Sozialversicherungsbeiträge und Jahresübersichten', 'https://www.bsv.admin.ch/de/beitraege-im-ueberblick'],
  ['Bund – Zefix Handelsregister', 'https://www.zefix.ch/de/search/entity/welcome'],
  ['Fedlex – Schweizer Bundesrecht', 'https://www.fedlex.admin.ch/de/cc'],
  ['EasyGov – Unternehmensanmeldung', 'https://www.easygov.swiss/'],
  ['BAG – Krankenversicherung Grenzgänger', 'https://www.bag.admin.ch/de/krankenversicherung-grenzgaengerinnen-und-grenzgaenger-in-der-schweiz'],
  ['BAG – Prämienrechner', 'https://www.priminfo.admin.ch/'],
  ['DVKA Deutschland – Sozialversicherung / A1', 'https://www.dvka.de/de/arbeitgeber-erwerbstaetige/antraege-finden/entsendung-ins-ausland/entsendung/entsendung-ins-ausland-detailseiten/schweiz.html'],
  ['BMF Deutschland – Steuerrechner', 'https://www.bmf-steuerrechner.de/']];

const fields = groups.flatMap(([, entries]) => entries);
const defaults = Object.fromEntries(fields.map(([id, , value]) => [id, value]));
const storageKey = 'bauleiter-v1';
const money = new Intl.NumberFormat('de-CH', {
  style: 'currency', currency: 'CHF', maximumFractionDigits: 0,
});
const hourlyMoney = currency => new Intl.NumberFormat('de-CH', {
  style: 'currency', currency,
});
const el = id => document.getElementById(id);
const fmt = value => value == null ? '–' : money.format(value);
const status = message => { el('status').textContent = message; };
let state = { ...defaults };

function calculate(s) {
  s = contractInputs(s);
  const year = s.months / 12;
  const hours = s.days * s.hours * year;
  const exchange = s.ratecur === 'EUR' ? s.currency : 1;
  const expenses = projectExpenses(s);
  const living = expenses.total;
  const pct = (amount, rate) => amount * rate / 100;
  const tax = (base, rate) => pct(Math.max(0, base), rate);
  const payroll = (annual, pension, other) => {
    const periods = s.calendar.length ? s.calendar : [{ year: s.taxYear, factor: year }];
    return periods.reduce((total, period) => {
      const switched = s.newRateYear != null && period.year >= s.newRateYear;
      const ahv = switched ? s.newAhv ?? s.ahv : s.ahv;
      const alv = switched ? s.newAlv ?? s.alv : s.alv;
      const cap = switched ? s.newAlvCap ?? s.alvCap : s.alvCap;
      return total + (pct(annual, ahv + other) + pct(Math.min(annual, cap), alv) + pension) * period.factor;
    }, 0);
  };

  const salary = s.salary * year;
  const employeeDeductions = payroll(s.salary, s.pk, s.acc);
  const employeeTax = s.employeeTaxCHF ?? tax(salary - employeeDeductions, s.etax);
  const employeeReimbursement = s.ereimb * s.months;
  const employeeNet = salary - employeeDeductions - employeeTax + employeeReimbursement - living;

  const soleCosts = s.biz * year + s.setup;
  const solePension = s.ret * year;
  const soleReimbursement = s.sreimb * s.months;
  function soleAt(revenue) {
    const profit = revenue - soleCosts;
    const deductions = tax(profit, s.soc) + solePension;
    const incomeTax = s.soleTaxCHF ?? tax(profit - deductions, s.stax);
    return { deductions, incomeTax, net: profit - deductions - incomeTax + soleReimbursement - living };
  }
  const soleRevenue = hours * s.rate * exchange;
  const sole = soleAt(soleRevenue);

  const companyRevenue = hours * s.grate;
  const companySalary = s.gsalary * year;
  const companyCosts = s.gcost * year + s.gsetup + pct(companySalary, s.gpay);
  const profit = companyRevenue - companyCosts - companySalary;
  const profitTax = s.companyTaxCHF ?? tax(profit, s.gtax);
  const dividend = pct(Math.max(0, profit - profitTax), s.dist);
  const retained = profit - profitTax - dividend;
  const funding = Math.max(0, -retained);
  const companyDeductions = payroll(s.gsalary, s.gpk, s.gacc);
  const personalTax = s.companyPersonalTaxCHF ?? (tax(companySalary - companyDeductions, s.gpers) + pct(dividend, s.divtax));
  const companyPayout = companySalary + dividend;
  const companyNet = companyPayout - companyDeductions - personalTax - funding - living;

  const rows = [
    { name: 'Anstellung', gross: salary, costs: 0, payout: salary, deductions: employeeDeductions,
      tax: employeeTax, extra: employeeReimbursement, funding: 0, net: employeeNet },
    { name: 'Einzelfirma', gross: soleRevenue, costs: soleCosts, payout: soleRevenue - soleCosts,
      deductions: sole.deductions, tax: sole.incomeTax, extra: soleReimbursement, funding: 0, net: sole.net },
    { name: 'CH GmbH', gross: companyRevenue, costs: companyCosts, payout: companyPayout,
      deductions: companyDeductions, tax: personalTax, extra: 0, funding, net: companyNet },
    { name: 'DE UG', payout: s.ugnet, net: s.ugnet == null ? null : s.ugnet - living },
  ];

  rows.push({
    name: 'Anstellung + UG', gross: salary, deductions: employeeDeductions,
    tax: s.parallelTaxCHF, extra: employeeReimbursement,
    net: s.parallelNet == null || s.parallelTaxCHF == null ? null : employeeNet + s.parallelNet - s.parallelTaxCHF,
  });
  const payrollSalary = s.payGross == null
    ? (s.payBudget == null ? null : Math.max(0, s.payBudget - s.payFee - s.payInsurance) / (1 + s.payEmployer / 100))
    : s.payGross;
  const payrollDeductions = payrollSalary == null ? null : payroll(payrollSalary, s.payPension, s.payOther);
  const payrollTax = payrollSalary == null ? null
    : (s.payTaxCHF ?? tax(payrollSalary * year - payrollDeductions, s.etax));
  rows.push({
    name: 'CH Payroll', gross: payrollSalary == null ? null : payrollSalary * year,
    costs: payrollSalary == null ? null : (s.payFee + s.payInsurance + pct(payrollSalary, s.payEmployer)) * year,
    payout: payrollSalary == null ? null : payrollSalary * year,
    deductions: payrollDeductions, tax: payrollTax, extra: s.payReimbursement * s.months,
    net: payrollSalary == null ? null : payrollSalary * year - payrollDeductions - payrollTax + s.payReimbursement * s.months - living,
  });

  // Invert the same piecewise model used for the displayed sole-proprietor result.
  const target = employeeNet + living - soleReimbursement + (s.soleTaxCHF ?? 0);
  const taxFactor = s.soleTaxCHF == null ? 1 - s.stax / 100 : 1;
  const socialFactor = 1 - s.soc / 100;
  const beforeTax = target <= 0 ? target : taxFactor > 0 ? target / taxFactor : Infinity;
  const afterSocial = beforeTax + solePension;
  const requiredProfit = afterSocial <= 0 ? afterSocial : socialFactor > 0 ? afterSocial / socialFactor : Infinity;
  const requiredRevenue = Math.max(0, soleCosts + requiredProfit);
  const breakEven = hours > 0 && Number.isFinite(requiredRevenue)
    ? Math.ceil(requiredRevenue / hours / exchange * 100 - 1e-9) / 100 : null;
  function employerAt(annual) {
    const gross = annual * year;
    const deductions = payroll(annual, s.pk, s.acc);
    return gross - deductions - (s.employeeTaxCHF ?? tax(gross - deductions, s.etax)) + employeeReimbursement - living;
  }
  const salaryEquivalent = lowerBound(employerAt, sole.net);
  return { rows, living, hours, retained, profitTax, breakEven, requiredRevenue, salaryEquivalent,
    expenses, months: s.months, salaryAnnual: s.salary };
}

function draw() {
  const [project, ...remaining] = groups;
  const profileIds = new Set(['place', 'res', 'age', 'family', 'kids', 'nights']);
  const ordered = [
    ['Dauer und Arbeitsumfang', project[1].filter(([id]) => !profileIds.has(id))], ...remaining,
    ['Wohnsitz und Rückkehr', project[1].filter(([id]) => profileIds.has(id))],
  ];
  const markup = ordered.map(([title, entries]) => `
    <fieldset><legend>${title}</legend><div class="grid">
      ${entries.map(([id, label, value, min, max]) => `
        <label class="field">${label}${Array.isArray(min)
          ? `<select id="${id}">${min.map(option => `<option>${option}</option>`).join('')}</select>`
          : typeof value === 'string' ? `<input type="text" id="${id}" maxlength="120">`
          : `<input type="number" id="${id}" step="any" min="${min ?? 0}" max="${max ?? 100000000}" ${value === null ? '' : 'required'}>`}
        </label>
      `).join('')}
    </div></fieldset>`);
  el('fields').innerHTML = markup.slice(0, 3).join('');
  el('modelFields').innerHTML = markup[3];
  el('costFields').innerHTML = markup[4];
  el('baseProfileFields').innerHTML = markup[5];
  for (const [id, , defaultValue] of fields) {
    const input = el(id);
    input.value = state[id] ?? '';
    input.addEventListener('input', () => {
      if (input.validity.valid) {
        state[id] = typeof defaultValue === 'string' ? input.value
          : input.value === '' ? null : input.valueAsNumber;
      }
      render();
      if (typeof saveAutomatic === 'function') saveAutomatic();
    });
  }
  el('checks').innerHTML = checks.map((label, i) =>
    `<label><input type="checkbox" id="c${i}">${label}</label>`).join('');
  el('links').innerHTML = links.map(([label, url]) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('');
  render();
}

function render() {
  const result = calculate(state);
  const { rows, living, hours, retained, profitTax, breakEven } = result;
  if (typeof renderDashboard === 'function') renderDashboard(result);
  const valid = fields.every(([id]) => el(id).validity.valid) && allExtraFields.every(([id]) => !el(id) || el(id).validity.valid);
  const ranked = rows.filter(row => row.net !== null);
  const eligible = ranked.filter(row => isCleared(rows.indexOf(row)));
  const best = Math.max(...eligible.map(row => row.net));
  el('cards').innerHTML = rows.map(({ name, net }) => `
    <div class="metric"><small>${name}</small><strong>${net === null ? 'Offen' : fmt(net / result.months)}</strong>
    <small>${net === null ? 'Nettozufluss eintragen' : 'Pro Monat verfügbar'}</small>
    ${net === null ? '' : `<p>${fmt(net)} im Projekt</p>`}</div>`).join('');
  const bestNames = eligible.filter(row => Math.abs(row.net - best) < 0.005).map(row => row.name);
  el('verdict').textContent = valid
    ? (bestNames.length ? `Höchster Modellwert unter deinen als geprüft markierten Varianten: ${bestNames.join(' und ')}.` : 'Die rechtliche Machbarkeit ist noch offen. Siehe Entscheidungshilfe.')
    : 'Bitte korrigiere die markierten Eingaben. Die Rechnung zeigt bis dahin die letzten gültigen Werte.';
  const lines = [
    ['Bruttolohn / Umsatz', 'gross'], ['Geschäftskosten inkl. Arbeitgeberabgaben', 'costs'],
    ['Privat: Lohn und Dividende / Gewinn / UG-Netto', 'payout'],
    ['Persönliche Abgaben und Vorsorge', 'deductions'], ['Persönliche Modellsteuer', 'tax'],
    ['Netto-Kostenersatz', 'extra'], ['GmbH-Verlust (privat finanziert)', 'funding'],
    ['Private Kosten', 'living'], ['Verfügbar im Projekt', 'net'],
  ];
  el('comparison').innerHTML = `<thead><tr><th scope="col">Position</th>${rows.map(row =>
    `<th scope="col">${row.name}</th>`).join('')}</tr></thead><tbody>${lines.map(([label, key]) =>
    `<tr><th scope="row">${label}</th>${rows.map(row => `<td>${fmt(key === 'living' ? living : row[key])}</td>`).join('')}</tr>`
  ).join('')}</tbody>`;
  const threshold = breakEven === null ? 'unter diesen Eingaben nicht erreichbar oder ohne verrechenbare Stunden'
    : hourlyMoney(state.ratecur).format(breakEven) + ' pro Stunde exkl. MWST';
  el('breakEven').textContent = `Verrechenbare Stunden: ${Math.round(hours)}. Break-even Einzelfirma gegenüber Anstellung: ${threshold}. Private Kosten: ${fmt(living / result.months)} pro Monat. GmbH: Gewinnsteuer ${fmt(profitTax)}, ${retained < 0 ? 'privater Finanzierungsbedarf' : 'einbehaltener Gewinn'} ${fmt(Math.abs(retained))}. Stammkapital separat vorsehen.`;
  el('warnings').textContent = 'Melde- und Nichtrückkehrtage je Kalenderjahr prüfen. Verrechenbare Stunden sind keine amtliche Zählung. Die Schweizer Lohnabzüge gelten nur bei Schweizer Sozialversicherungsunterstellung. Bei Selbstständigen gilt 2026 für AHV/IV/EO grundsätzlich der Höchstsatz von 10 % mit sinkender Skala unter CHF 60’500. Die Eingabe umfasst modellhaft auch weitere Abgaben und ersetzt den Beitragsrechner der Ausgleichskasse nicht.';
}

function snapshot() {
  if (!fields.every(([id]) => el(id).validity.valid) || allExtraFields.some(([id]) => el(id) && !el(id).validity.valid)) {
    throw new Error('Bitte korrigiere zuerst die markierten Eingaben.');
  }
  return { version: 3, state, extra: readExtra(), checks: checks.map((_, i) => el('c' + i).checked) };
}

function restore(data) {
  if (!data || typeof data.state !== 'object' || !data.state || Array.isArray(data.state)) {
    throw new Error('Ungültige Eingabedatei.');
  }
  const next = { ...defaults };
  if ((data.version ?? 1) < 2) {
    next.grate = Number.isFinite(data.state.rate)
      ? data.state.rate * (data.state.ratecur === 'EUR' ? data.state.currency : 1) : defaults.grate;
    if (!Number.isFinite(next.grate) || next.grate < 0 || next.grate > 100000000) next.grate = defaults.grate;
    next.gpk = defaults.pk;
    next.gacc = defaults.acc;
  }
  for (const [id, , original, min, max] of fields) {
    let value = data.state[id];
    if (id === 'ugnet' && (data.version ?? 1) < 2 && value === -1) value = null;
    if (original === null && value === null ||
        typeof original === 'string' && typeof value === 'string' &&
          (Array.isArray(min) ? min.includes(value) : value.length <= 120) ||
        Number.isFinite(value) && typeof original !== 'string' &&
          value >= (min ?? 0) && value <= (max ?? 100000000)) {
      next[id] = value;
    }
  }
  state = next;
  restoreExtra(data.extra);
  draw();
  if (Array.isArray(data.checks)) {
    checks.forEach((_, i) => { el('c' + i).checked = data.checks[i] === true; });
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot()));
    status('Lokal in diesem Browser gespeichert.');
  } catch (error) {
    status(error.name === 'Error' ? error.message : 'Lokale Speicherung ist nicht verfügbar.');
  }
}

function exportData() {
  try {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...snapshot(), scenarios: typeof scenarios === 'undefined' ? [] : scenarios }, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Bauleiter_Eingaben.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status('Export erstellt. Die Datei kann persönliche Angaben enthalten.');
  } catch (error) {
    status(error.message);
  }
}

el('import').addEventListener('change', async event => {
  const input = event.currentTarget;
  try {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 262144) throw new Error('Die Eingabedatei ist zu gross.');
    const data = JSON.parse(await file.text());
    restore(data);
    if (typeof importScenarioArchive === 'function') importScenarioArchive(data.scenarios);
    status('Eingaben importiert. Zum dauerhaften Speichern lokal speichern.');
  } catch {
    status('Import fehlgeschlagen. Bitte eine exportierte JSON-Datei auswählen.');
  } finally {
    input.value = '';
  }
});

function reset() {
  if (!confirm('Eingaben auf Beispielwerte zurücksetzen und lokal gespeicherte Werte löschen?')) return;
  state = { ...defaults };
  restoreExtra();
  draw();
  try {
    localStorage.removeItem(storageKey);
    status('Beispielwerte wiederhergestellt.');
  } catch {
    status('Beispielwerte wiederhergestellt. Browserspeicher konnte nicht gelöscht werden.');
  }
}

el('printButton').addEventListener('click', () => window.print());
el('saveButton').addEventListener('click', save);
el('exportButton').addEventListener('click', exportData);
el('importButton').addEventListener('click', () => el('import').click());
el('resetButton').addEventListener('click', reset);

draw();
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) restore(JSON.parse(saved));
} catch {
  status('Gespeicherte Eingaben konnten nicht geladen werden.');
}
