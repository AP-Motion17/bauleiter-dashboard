'use strict';

const element = id => document.getElementById(id);
const money = new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 1 });
const fmt = value => value == null ? 'Offen' : money.format(value);
const escapeText = value => String(value).replace(/[&<>"']/g, ch =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const storageKey = 'swisswork-v1';
const themeKey = 'swisswork-theme';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const field = (key, title, options = {}) => ({ key, title, ...options });
const option = (value, label = value) => [value, label];
const cantonOptions = ['', 'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW',
  'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'].map(value => option(value, value || 'Noch offen'));
const mainGroups = [
  ['Projekt', [
    field('canton', 'Arbeitskanton', { options: cantonOptions }),
    field('home', 'Geplanter Wohnort oder Wohnkanton', { type: 'text', placeholder: 'z. B. Basel' }),
    field('months', 'Projektdauer in Monaten', { min: 1, max: 60, step: 1 }),
    field('weekHours', 'Arbeitsstunden pro Woche', { max: 100 }),
    field('days', 'Verrechenbare Tage pro Jahr', { max: 366, step: 1 }),
  ]],
  ['Schweizer Anstellung', [
    field('salaryPeriod', 'Lohnperiode', { options: [option('year', 'Pro Jahr'), option('month', 'Pro Monat')] }),
    field('salary', 'Bruttolohn in CHF', { hint: 'Jahreslohn bereits inkl. 13. Monatslohn. Bonus nur erfassen, wenn er nicht enthalten ist.' }),
    field('payCount', 'Anzahl Monatslöhne', { options: [option(12), option(13)] }),
    field('bonus', 'Zusätzlicher Bonus pro Jahr in CHF', { step: 1 }),
    field('accommodation', 'Unterkunftsbeitrag pro Monat in CHF', { step: 1, hint: 'Bei voller Übernahme die ganze Miete eintragen.' }),
    field('expenses', 'Weitere Netto-Spesen pro Monat in CHF', { step: 1, hint: 'Ohne Unterkunftsbeitrag.' }),
  ]],
  ['Selbstständigkeit', [
    field('rateUnit', 'Honorarperiode', { options: [option('hour', 'Pro Stunde'), option('day', 'Pro Tag')] }),
    field('rate', 'Ansatz ohne MWST'),
    field('currency', 'Honorarwährung', { options: ['CHF', 'EUR'].map(value => option(value)) }),
    field('billable', 'Verrechenbare Stunden im ganzen Projekt', { placeholder: 'Automatisch', hint: 'Leer: Tage × Wochenstunden ÷ 5, anteilig zur Dauer.' }),
    field('soleCosts', 'Jährliche Geschäftskosten in CHF', { step: 1 }),
  ]],
  ['Persönliche Kosten pro Monat', [
    field('rent', 'Wohnung oder Serviced Apartment in CHF', { step: 1 }),
    field('health', 'Krankenversicherung in CHF', { step: 1 }),
    field('food', 'Verpflegung in CHF', { step: 1 }),
    field('travel', 'Heimfahrten nach Deutschland in CHF', { step: 1 }),
    field('other', 'Sonstige Ausgaben in CHF', { step: 1 }),
  ]],
];
const extraGroups = [
  ['Persönliche Situation', [
    field('residence', 'Wohnsitz', { options: [option('', 'Noch offen'), option('DE', 'Deutschland'), option('CH', 'Schweiz')] }),
    field('commute', 'Rückkehr nach Deutschland', { options: ['', 'Täglich', 'Wöchentlich', 'Seltener'].map(v => option(v, v || 'Noch offen')) }),
    field('age', 'Alter', { min: 18, max: 100, step: 1, placeholder: 'Offen' }),
    field('civil', 'Zivilstand', { options: ['', 'Ledig', 'Verheiratet', 'Andere'].map(v => option(v, v || 'Noch offen')) }),
    field('children', 'Kinder, falls steuerlich relevant', { max: 20, step: 1, placeholder: 'Offen' }),
  ]],
  ['Berechnungsgrundlagen', [
    field('year', 'Beitragsjahr', { options: Object.keys(contributionRates).map(v => option(v)), hint: 'Der gewählte Jahrgang gilt als Modell für die ganze Projektdauer.' }),
    field('exchange', 'CHF je EUR (Beispielkurs)', { min: 0.01, max: 10, step: 0.01 }),
  ]],
  ['Schweizer Anstellung', [
    field('pk', 'Persönlicher Pensionskassenbeitrag pro Jahr in CHF', { step: 1 }),
    field('otherPayroll', 'Weitere Lohnabzüge inkl. Unfallversicherung in %', { max: 100 }),
    field('wageTax', 'Geschätzte persönliche Steuer in %', { max: 100 }),
    field('wageTaxCHF', 'Bestätigte persönliche Gesamtsteuer pro Jahr in CHF', { placeholder: 'Optional; ersetzt Schätzung', hint: 'Gesamtbelastung nach Anrechnung erfassen. Schweizer Quellensteuer nicht nochmals addieren.' }),
    field('withholdingStatus', 'Steuerlicher Grenzgängerstatus nach DBA CH–DE', {
      options: [option('open', 'Status offen oder anderer Tarif'), option('confirmed', 'Bestätigt, Gre-1 liegt vor')],
      hint: 'Nur für die separate Quellensteuer-Orientierung.',
    }),
    field('withholdingCHF', 'Bestätigte Schweizer Quellensteuer pro Monat in CHF', {
      placeholder: 'Optional', hint: 'Den Monatsdurchschnitt aus der Lohnabrechnung eintragen. Dieser Betrag wird separat angezeigt.',
    }),
  ]],
  ['Einzelfirma', [
    field('soleSetup', 'Einmalige Gründungskosten in CHF'),
    field('soleInsurance', 'Zusätzliche Versicherungen pro Jahr in CHF'),
    field('soleAccounting', 'Zusätzliche Buchhaltung pro Jahr in CHF', { hint: 'Nur eintragen, wenn der Aufwand nicht in den Geschäftskosten steckt.' }),
    field('soleSocial', 'Modell für Sozialabgaben in % des Gewinns', { max: 100 }),
    field('soleSocialCHF', 'Bestätigte Sozialabgaben pro Jahr in CHF', { placeholder: 'Optional; ersetzt Schätzung' }),
    field('solePension', 'Eigene Altersvorsorge pro Jahr in CHF'),
    field('soleTax', 'Geschätzte persönliche Steuer in %', { max: 100 }),
    field('soleTaxCHF', 'Bestätigte persönliche Gesamtsteuer pro Jahr in CHF', { placeholder: 'Optional; ersetzt Schätzung' }),
  ]],
  ['Schweizer GmbH', [
    field('gRate', 'GmbH-Stundenansatz in CHF', { placeholder: 'Gleicher Ansatz wie Einzelfirma' }),
    field('gSetup', 'Einmalige Gründungskosten in CHF'),
    field('gCosts', 'Laufende Geschäftskosten pro Jahr in CHF'),
    field('gSalary', 'Eigener Bruttolohn pro Jahr in CHF'),
    field('gPk', 'Eigener Pensionskassenabzug pro Jahr in CHF'),
    field('gEmployer', 'Arbeitgeberkosten in % des eigenen Lohns', { max: 100 }),
    field('gTax', 'Geschätzte Gewinnsteuer in %', { max: 100 }),
    field('gTaxCHF', 'Bestätigte Firmensteuer pro Jahr in CHF', { placeholder: 'Optional; ersetzt Schätzung' }),
    field('distribute', 'Ausschüttungsanteil am Nachsteuergewinn in %', { max: 100 }),
    field('gPersonalTax', 'Geschätzte persönliche Lohnsteuer in %', { max: 100 }),
    field('gDividendTax', 'Geschätzte persönliche Dividendensteuer in %', { max: 100 }),
    field('gPersonalCHF', 'Bestätigte persönliche Steuer inkl. Dividende pro Jahr in CHF', { placeholder: 'Optional; ersetzt beide Schätzungen' }),
  ]],
  ['Deutsche UG · bestätigte Beträge für das ganze Projekt', [
    field('ugNet', 'Privater Nettozufluss vor Wohn- und Lebenshaltungskosten in CHF', { min: -1e8, placeholder: 'Offen', hint: 'Hat Vorrang vor den Einzelwerten. In CHF umrechnen.' }),
    field('ugRevenue', 'Umsatz aus dem Schweizer Auftrag in CHF', { placeholder: 'Offen' }),
    field('ugCosts', 'Geschäftskosten in CHF', { placeholder: 'Offen' }),
    field('ugCorpTax', 'Unternehmenssteuern in CHF', { placeholder: 'Offen' }),
    field('ugWage', 'Brutto-Geschäftsführerlohn in CHF', { placeholder: 'Offen' }),
    field('ugDividend', 'Persönlich bezogene Bruttodividende in CHF', { placeholder: 'Offen' }),
    field('ugTax', 'Persönliche Gesamtsteuern in CHF', { placeholder: 'Offen' }),
    field('ugSocial', 'Persönliche Sozialabgaben und weitere Lohnabzüge in CHF', { placeholder: 'Offen' }),
  ]],
];

const fields = [...mainGroups, ...extraGroups].flatMap(([, entries]) => entries);
let state = { ...defaults };
let checked = checkQuestions.map(() => false);
let animation;
let displayed = [null, null, null, null];
let latest;

const paths = {
  case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M3 12a20 20 0 0 0 18 0M12 13v2"/>',
  tools: '<path d="M14 6a4 4 0 0 0-5 5L4 16a2.1 2.1 0 0 0 3 3l5-5a4 4 0 0 0 5-5l-2 2-2-2z"/>',
  building: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 8h1m4 0h1m-6 4h1m4 0h1m-4 8v-4h2v4"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16m-8-8c4 5 4 11 0 16m0-16c-4 5-4 11 0 16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  moon: '<path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

function sourceLinks(keys) {
  return keys.map(key => {
    const [label, href] = source[key];
    return `<a href="${escapeText(href)}" target="_blank" rel="noopener noreferrer">${escapeText(label)}</a>`;
  }).join(' · ');
}

function drawStatic() {
  element('heroArt').innerHTML = `<svg viewBox="0 0 540 355" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="ridge" x1="285" y1="99" x2="290" y2="348" gradientUnits="userSpaceOnUse"><stop stop-color="#7297bd"/><stop offset="1" stop-color="#163652"/></linearGradient>
      <linearGradient id="foreground" x1="335" y1="175" x2="362" y2="355" gradientUnits="userSpaceOnUse"><stop stop-color="#426687"/><stop offset="1" stop-color="#10283f"/></linearGradient>
    </defs>
    <circle cx="394" cy="101" r="57" fill="#dcf3ff" opacity=".13"/>
    <circle cx="394" cy="101" r="77" stroke="#bcd7ee" opacity=".22"/>
    <path d="M0 301 96 198l55 50L274 78l46 65 20-14 153 167 47 8v51H0z" fill="url(#ridge)"/>
    <path d="m202 177 72-99 46 65 20-14 55 60-63-31-23 35-38-61-15 32-23-7z" fill="#e6f1fb" opacity=".93"/>
    <path d="M0 331 111 273l53 22 65-45 49 30 97-61 78 47 87-29v118H0z" fill="url(#foreground)"/>
    <path d="m0 331 111-58 53 22 65-45 49 30 97-61 78 47 87-29" stroke="#a2c2da" opacity=".53"/>
    <path d="M48 355C124 307 215 314 266 326c43 10 80 14 154-14" stroke="#85b4c6" opacity=".46"/>
    <path d="M477 61h26m-13-13v26" stroke="#ff9389" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
  element('optionCards').innerHTML = modelsInfo.map(m => `<article class="panel option">
    <span class="option-icon">${icon(m.icon)}</span><h3>${m.title}</h3><p>${m.description}</p></article>`).join('');
  element('faq').innerHTML = guide.map(([section, questions]) => `<section class="faq-group">
    <h3>${section}</h3>${questions.map(([q, a, refs]) => `<details class="panel"><summary>${q}</summary>
      <p>${a}</p><p class="source-line">${sourceLinks(refs)}</p></details>`).join('')}</section>`).join('');
  element('sourceList').innerHTML = Object.keys(source).map(key => `<li>${sourceLinks([key])}</li>`).join('');
  element('keepUg').innerHTML = `<h3>Kann ich meine UG behalten und mich in der Schweiz anstellen lassen?</h3>
    <p>Das kann möglich sein. Prüfe, was dein Schweizer Arbeitsvertrag zu Nebentätigkeiten sagt. Wenn du weiterhin für die UG arbeitest oder Ausschüttungen erhältst, kläre Sozialversicherung und Steuern in beiden Ländern. Der Rechner führt die Anstellung und den UG-Auftrag als separate Alternativen.</p>
    <p class="source-line">${sourceLinks(['dvka', 'sif'])}</p>`;
  element('bars').innerHTML = modelsInfo.map((m, i) => `<div class="bar-row">
    <span>${m.name}</span><strong id="amount${i}">Offen</strong>
    <meter id="bar${i}" class="income-bar" min="0" max="1" value="0" aria-label="${m.name}, Betrag pro Monat"></meter>
    </div>`).join('');
  element('checklistItems').innerHTML = checkQuestions.map((q,i) =>
    `<label class="check"><input type="checkbox" id="question${i}"><span>${q}</span></label>`).join('');
}

function control({ key, title, options, type = 'number', min = 0, max = 1e8, step = 'any', placeholder, hint }) {
  const id = `f-${key}`;
  const described = hint ? ` aria-describedby="${id}-hint"` : '';
  const input = options
    ? `<select id="${id}" name="${key}"${described}>${options.map(([v,l]) => `<option value="${escapeText(v)}">${escapeText(l)}</option>`).join('')}</select>`
    : `<input type="${type}" id="${id}" name="${key}" ${type === 'number' ? `min="${min}" max="${max}" step="${step}" inputmode="decimal"` : 'maxlength="100"'}${placeholder ? ` placeholder="${escapeText(placeholder)}"` : ''}${described}>`;
  return `<label class="field" for="${id}"><span>${title}</span>${input}${hint ? `<small id="${id}-hint">${hint}</small>` : ''}</label>`;
}

function drawFields(groups) {
  return groups.map(([legend, entries]) => `<fieldset><legend>${legend}</legend>
    <div class="field-grid">${entries.map(control).join('')}</div></fieldset>`).join('');
}

function normalise(fieldInfo, input) {
  const { key, options, type = 'number', min = 0, max = 1e8, step } = fieldInfo;
  if (options) return options.find(([v]) => String(v) === String(input))?.[0] ?? defaults[key];
  if (type === 'text') return typeof input === 'string' ? input.slice(0, 100) : defaults[key];
  if (Number.isFinite(input) && input >= min && input <= max && (step !== 1 || Number.isInteger(input))) return input;
  return defaults[key];
}

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return;
    state = Object.fromEntries(fields.map(f => [f.key, normalise(f, data.values?.[f.key])]));
    checked = checkQuestions.map((_, i) => data.checks?.[i] === true);
  } catch { element('formStatus').textContent = 'Gespeicherte Angaben waren nicht verfügbar.'; }
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ values: state, checks: checked })); }
  catch { element('formStatus').textContent = 'Der Browser konnte die Eingaben nicht speichern.'; }
}

function fill() {
  for (const { key } of fields) element('f-' + key).value = state[key] ?? '';
  checkQuestions.forEach((_, i) => { element('question' + i).checked = checked[i]; });
}

function animateBars(targets, instant = false) {
  cancelAnimationFrame(animation);
  const starts = displayed.slice();
  const maximum = Math.max(1, ...targets.filter(Number.isFinite).map(Math.abs));
  for (let i = 0; i < targets.length; i++) {
    const bar = element('bar' + i);
    bar.max = maximum;
    bar.hidden = targets[i] == null;
    bar.classList.toggle('negative', targets[i] < 0);
  }
  const startAt = performance.now();
  function update(now) {
    const progress = instant || reducedMotion.matches ? 1 : Math.min(1, (now - startAt) / 350);
    const eased = 1 - (1 - progress) ** 3;
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      const start = starts[i] ?? 0;
      const current = target == null ? null : start + (target - start) * eased;
      displayed[i] = current;
      element('amount' + i).textContent = fmt(current);
      element('bar' + i).value = Math.abs(current ?? 0);
    }
    if (progress < 1) animation = requestAnimationFrame(update);
  }
  update(startAt);
}

const yearly = (model, months) => model.net == null ? null : model.net * 12 / months;
const monthly = (model, months) => model.net == null ? null : model.net / months;
const line = (label, value) => `<div><dt>${label}</dt><dd>${fmt(value)}</dd></div>`;

function drawCards(result) {
  element('resultCards').innerHTML = result.models.map((row, i) => {
    const m = modelsInfo[i];
    const versus = row.net == null ? null : (row.net - result.models[0].net) / result.months;
    return `<article class="panel result-card">
      <div class="result-card-title"><span class="option-icon">${icon(m.icon)}</span><h3>${m.name}</h3></div>
      <p class="result-money">${fmt(monthly(row, result.months))}</p><p class="subtle">Verfügbar pro Monat</p>
      <dl>${line('Pro Jahr (hochgerechnet)', yearly(row, result.months))}
      ${line('Ganzes Projekt', row.net)}${i ? line('Unterschied zur Anstellung/Monat', versus) : ''}${line('Gründung einmalig', row.setup)}${line('Geschäftskosten/Jahr', row.running)}
      ${row.capital ? line('Stammkapital separat', row.capital) : ''}</dl>
      <p class="effort">Verwaltungsaufwand: <strong>${m.effort}</strong></p>
      <p><strong>Vorteil</strong> ${m.advantage}</p><p><strong>Nachteil</strong> ${m.drawback}</p>
      <p class="subtle">${m.next}</p>
    </article>`;
  }).join('');
}

function makeTable(caption, rows) {
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption>
    <thead><tr><th scope="col">Merkmal</th>${modelsInfo.map(m => `<th scope="col">${m.name}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

function drawTable(result) {
  const [a,b,c,d] = result.models;
  const fin = [
    ['Bruttolohn / Firmenumsatz', ...result.models.map(x => fmt(x.volume))],
    ['Lohnabzüge insgesamt', fmt(a.deductions), '–', fmt(c.deductions), fmt(d.deductions)],
    ['Einzelfirma: Sozialabgaben', '–', fmt(b.social) + (state.soleSocialCHF == null ? ` · ${number.format(state.soleSocial)} % Modell` : ' · bestätigt'), '–', '–'],
    ['Einzelfirma: eigene Vorsorge', '–', fmt(b.pension), '–', '–'],
    ['Geschäftskosten im Projekt ohne Gründung', '–', fmt(b.running * result.months / 12), fmt(c.running * result.months / 12), fmt(state.ugCosts)],
    ['Gründung im Projekt', fmt(a.setup), fmt(b.setup), fmt(c.setup), '–'],
    ['Persönliche Steuer', ...result.models.map(x => fmt(x.tax))],
    ['Persönlicher Nettolohn / bestätigter UG-Zufluss', fmt(a.netWage), '–', '–', fmt(d.netWage)],
    ['Arbeitgeberleistungen netto', fmt(a.benefits), '–', '–', '–'],
    ['GmbH: eigener Bruttolohn / Arbeitgeberkosten', '–', '–', fmt(c.gSalary) + ' / ' + fmt(c.employerCosts), '–'],
    ['Firmengewinn vor Firmensteuer (GmbH)', '–', '–', fmt(c.profit), '–'],
    ['Unternehmenssteuern', '–', '–', fmt(c.companyTax), fmt(d.companyTax)],
    ['Dividende / verbleibender Firmengewinn', '–', '–', fmt(c.dividend) + ' / ' + fmt(c.retained), fmt(state.ugDividend) + ' / –'],
    ['GmbH: privat finanzierter Fehlbetrag', '–', '–', fmt(c.funding), '–'],
    ['Persönliche Kosten', ...result.models.map(() => fmt(result.living))],
    ['Verfügbar für das Projekt', ...result.models.map(x => fmt(x.net))],
  ];
  const qualitative = [['Verdienst pro Monat', ...result.models.map(row => fmt(monthly(row, result.months)))],
    ...[['Sicherheit','security'], ['Haftung','liability'], ['Altersvorsorge','pension'],
      ['Arbeitslosenversicherung','unemployment'], ['Verwaltungsaufwand','effort'],
      ['Arbeitsbewilligung','permit'], ['Unternehmerisches Risiko','risk']]
      .map(([label,key]) => [label, ...modelsInfo.map(m => m[key])]),
    ['Einmalige Gründungskosten', ...result.models.map(row => fmt(row.setup))]];
  element('comparison').innerHTML = makeTable('Modellrechnung über die Projektdauer', fin) + makeTable('Was sich im Alltag unterscheidet', qualitative);
}

function drawPayslip(result) {
  const { months, living } = result;
  const employee = result.models[0];
  const rates = contributionRates[state.year];
  const { ahv, alv, pension, extra } = employee.payroll;
  const asPercent = new Intl.NumberFormat('de-CH', { style: 'percent', maximumFractionDigits: 2 });
  const effective = amount => employee.volume > 0 ? asPercent.format(amount / employee.volume) + ' vom Brutto' : '–';
  const taxableBase = Math.max(0, employee.volume - employee.deductions);
  const taxBasis = state.wageTaxCHF == null
    ? `${asPercent.format(state.wageTax / 100)} auf ${fmt(taxableBase)} nach Lohnabzügen · Modell`
    : `${effective(employee.tax)} · eigener bestätigter Betrag`;
  const rows = [
    ['Bruttolohn inkl. Bonus', 'Lohn vor Abzügen', employee.volume],
    ['AHV / IV / EO', `${asPercent.format(rates.ahv)} vom Bruttolohn`, -ahv],
    ['Arbeitslosenversicherung (ALV)', `${asPercent.format(rates.alv)} bis ${fmt(rates.cap)} versicherter Jahreslohn`, -alv],
    ['Pensionskasse (BVG)', `${effective(pension)} · eingetragener Jahresbetrag ${fmt(state.pk)}`, -pension],
    ['Weitere Lohnabzüge, z. B. Unfallversicherung', `${asPercent.format(state.otherPayroll / 100)} vom Bruttolohn · Modell/Eingabe`, -extra],
    ['Persönliche Gesamtsteuer', taxBasis, -employee.tax],
    ['Nettolohn nach Modellsteuer', '', employee.netWage],
    ['Netto-Spesen und Unterkunftsbeitrag', '', employee.benefits],
    ['Private Kosten inkl. Krankenkasse', 'Kein Lohnabzug', -living],
    ['Verfügbar nach allen erfassten Kosten', '', employee.net],
  ];
  element('paySlip').innerHTML = `<div class="table-scroll" tabindex="0" role="region" aria-label="Abzüge der Schweizer Anstellung">
    <table class="payslip"><thead><tr><th scope="col">Position</th><th scope="col">Satz oder Grundlage</th>
      <th scope="col">Pro Monat</th><th scope="col">Ganzes Projekt</th></tr></thead>
      <tbody>${rows.map(([label, basis, amount]) => `<tr><th scope="row">${label}</th><td>${basis || '–'}</td>
        <td>${fmt(amount / months)}</td><td>${fmt(amount)}</td></tr>`).join('')}</tbody></table></div>`;
  const estimate = employee.withholding;
  const maximum = employee.volume * 0.045;
  const sentence = estimate.basis === 'manual'
    ? `Deine Eingabe: <strong>${fmt(estimate.amount / months)} pro Monat</strong> (${effective(estimate.amount)}).`
    : estimate.basis === 'cap'
      ? `Bei bestätigtem DBA-Grenzgängerstatus und Gre-1: <strong>bis zu ${fmt(maximum / months)} pro Monat</strong> bzw. ${fmt(maximum)} im Projekt (4,5 % vom Bruttolohn). Der tatsächliche Tarif kann tiefer sein.`
      : `Der genaue Schweizer Abzug ist noch offen. Falls der steuerliche DBA-Grenzgängerstatus bestätigt wird und Gre-1 vorliegt, wären 4,5 % hier <strong>höchstens ${fmt(maximum / months)} pro Monat</strong>. ${state.canton ? 'Arbeitskanton: ' + escapeText(state.canton) + '.' : ''}`;
  element('withholding').innerHTML = `<h4>Wie viel Schweizer Quellensteuer?</h4><p>${sentence}</p>
    <p>Die 4,5 % sind eine Obergrenze für einen bestimmten DBA-Fall. Bei steuerlichem Grenzgängerstatus wird der Schweizer Abzug grundsätzlich auf die deutsche Steuer angerechnet. Ohne bestätigten Status klärt die Lohnbuchhaltung den Tarif anhand von Kanton, Lohn, Zivilstand und weiteren Angaben.</p>
    <p>Diese Zeile ist eine Orientierung und wird <strong>nicht zusätzlich</strong> von deinem Ergebnis abgezogen. Die gesamte persönliche Steuer stellst du unter «Erweiterte Einstellungen → Schweizer Anstellung» ein.</p>
    <p class="source-line">${sourceLinks(state.canton === 'BS' ? ['baselTax', 'estv', 'bmf'] : ['estv', 'bmf'])}</p>`;
}

function drawFormation(result) {
  const descriptions = [
    'Kein Mindestkapital, kein Notar und kein Handelsregister für dich. Die Lohnabrechnung läuft über den Arbeitgeber.',
    'Kein Mindestkapital und grundsätzlich kein Notar. Handelsregister bei kaufmännischem Gewerbe ab CHF 100’000 Jahresumsatz. Persönliche Haftung; Vorsorge, Buchhaltung und Versicherung selbst organisieren.',
    'CHF 20’000 Stammkapital separat bereitstellen. Notar, Handelsregister, Buchhaltung und eine vertretungsberechtigte Person mit Schweizer Wohnsitz sind nötig.',
    'Bei Weiterführung keine neue Schweizer Firma im Vergleich. Zusatzaufwand für Treuhand, Versicherung, Bewilligung, MWST und mögliche Betriebsstätte einplanen.',
  ];
  const setup = [
    'Keine Gründungskosten.',
    'KMU-Portal: Beratung CHF 0–1’000. Handelsregister nach Gebührenverordnung: CHF 80 Grundgebühr, weitere Gebühren möglich.',
    'KMU-Portal: Beratung CHF 600–2’000, Notar CHF 700–2’000. Handelsregister nach Gebührenverordnung: CHF 420 Grundgebühr, weitere Gebühren möglich.',
    'Kosten für Abklärung und Umsetzung hängen vom Einsatz ab. Offerten einholen.',
  ];
  const refs = [['sem'], ['sole','register','soleSocial'], ['gmbh','register','vat'], ['seco','dvka','sif']];
  element('formationCards').innerHTML = modelsInfo.map((m,i) => `<article class="panel option">
    <span class="option-icon">${icon(m.icon)}</span><h3>${m.name}</h3>
    <p>${descriptions[i]}</p><p><strong>Einmalig</strong><br>${setup[i]}</p>
    <p><strong>Laufend pro Jahr</strong><br>${i === 0 ? 'Keine eigenen Firmenkosten.' :
      (i === 3 && result.models[i].running == null ? 'Offen. Im Rechner bestätigte Geschäftskosten erfassen.' :
      fmt(result.models[i].running) + ' aus deinen Eingaben, vor Steuern und privaten Kosten.')}</p>
    <p class="source-line">${sourceLinks(refs[i])}</p></article>`).join('');
}

function drawSummary(result, instant) {
  const { models, months } = result;
  const [employee, sole] = models;
  const ranking = models.map((row,i) => ({ row,i })).filter(x => x.row.net != null).sort((a,b) => b.row.net - a.row.net);
  const winner = ranking[0];
  const diff = sole.net == null ? null : (sole.net - employee.net) / months;
  let sentence = 'Für die Einzelfirma fehlt ein berechenbarer Honoraransatz.';
  if (diff != null) {
    sentence = Math.abs(diff) < 0.5 ? 'Anstellung und Einzelfirma ergeben in deiner Rechnung etwa gleich viel.' :
      diff > 0 ? `In deiner Rechnung bleiben dir mit einer Einzelfirma monatlich ${fmt(diff)} mehr als mit einer Anstellung.` :
      `In deiner Rechnung bleiben dir mit einer Anstellung monatlich ${fmt(-diff)} mehr als mit einer Einzelfirma.`;
  }
  element('resultContext').textContent = `${number.format(months)} Monate · ${number.format(result.hours)} verrechenbare Projektstunden · persönliche Kosten ${fmt(result.monthlyLiving)}/Monat`;
  element('conclusion').textContent = sentence + ` Höchster berechenbarer Betrag: ${modelsInfo[winner.i].name}. ${modelsInfo[winner.i].next}`;
  if (models[3].net == null) element('conclusion').textContent += ' Die UG bleibt ohne bestätigte Angaben offen.';
  const hourly = result.breakEven == null ? 'Offen' : new Intl.NumberFormat('de-CH', { style: 'currency', currency: state.currency }).format(result.breakEven) + '/h';
  element('highlights').innerHTML = [
    ['Mindeststundensatz Einzelfirma', hourly],
    ['Benötigter Jahresumsatz Einzelfirma', fmt(result.annualRevenueRequired)],
    ['Mehr verfügbar bei vollständig bezahlter Wohnung', fmt(Math.max(0, state.rent - result.housingSaving)) + '/Monat'],
  ].map(([label, value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('');
  animateBars(models.map(row => monthly(row, months)), instant);
}

function update(instant = false) {
  latest = calculate(state);
  drawSummary(latest, instant);
  drawCards(latest);
  drawPayslip(latest);
  drawTable(latest);
  drawFormation(latest);
}

function showConditionalFields() {
  const monthlySalary = state.salaryPeriod === 'month';
  element('f-payCount').closest('label').hidden = !monthlySalary;
  element('f-payCount').disabled = !monthlySalary;
  element('f-exchange').closest('label').hidden = state.currency !== 'EUR';
  element('f-exchange').disabled = state.currency !== 'EUR';
}

function updateProgress() {
  element('progress').textContent = `${checked.filter(Boolean).length} von ${checked.length} Fragen geklärt`;
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  element('theme').innerHTML = icon(dark ? 'sun' : 'moon');
  element('theme').setAttribute('aria-label', 'Dunkler Modus');
  element('theme').setAttribute('aria-pressed', String(dark));
}

drawStatic();
element('mainFields').innerHTML = drawFields(mainGroups);
element('advancedFields').innerHTML = '<p class="subtle">Steuer-, Kosten- und weitere Abzugswerte sind Beispiele. Amtliche Rechner: ' +
  sourceLinks(['tax','soleSocial']) + '.</p>' + drawFields(extraGroups);
load();
fill();
showConditionalFields();
update(true);
updateProgress();
try { setTheme(localStorage.getItem(themeKey) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); }
catch { setTheme('light'); }

element('calculatorForm').addEventListener('submit', event => event.preventDefault());
element('calculatorForm').addEventListener('input', event => {
  const input = event.target;
  const spec = fields.find(f => f.key === input.name);
  if (!spec) return;
  if (!input.validity.valid || (input.value === '' && spec.type !== 'text' && !spec.options && defaults[spec.key] !== null)) {
    element('formStatus').textContent = 'Bitte gib einen gültigen Wert ein. Bis dahin wird der letzte gültige Wert verwendet.';
    return;
  }
  const raw = spec.options || spec.type === 'text' ? input.value : input.valueAsNumber;
  if (spec.key === 'salaryPeriod' && raw !== state.salaryPeriod) {
    const payCount = state.payCount;
    state.salary = Math.round(100 * (raw === 'month' ? state.salary / payCount : state.salary * payCount)) / 100;
    element('f-salary').value = state.salary;
  }
  if (spec.key === 'rateUnit' && raw !== state.rateUnit && state.weekHours > 0) {
    const hours = state.weekHours / 5;
    state.rate = Math.round(100 * (raw === 'day' ? state.rate * hours : state.rate / hours)) / 100;
    element('f-rate').value = state.rate;
  }
  state[spec.key] = normalise(spec, raw);
  element('formStatus').textContent = '';
  showConditionalFields();
  update();
  save();
});
element('checklistItems').addEventListener('change', event => {
  const index = Number(event.target.id.slice('question'.length));
  if (index < 0 || index >= checked.length) return;
  checked[index] = event.target.checked;
  updateProgress();
  save();
});
element('theme').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem(themeKey, next); } catch { /* The current theme still works. */ }
});
element('reset').addEventListener('click', () => {
  if (!confirm('Alle SwissWork-Eingaben und abgehakten Fragen in diesem Browser zurücksetzen?')) return;
  state = { ...defaults };
  checked = checkQuestions.map(() => false);
  try { localStorage.removeItem(storageKey); } catch { /* The current view is still reset. */ }
  fill();
  showConditionalFields();
  update(true);
  updateProgress();
  element('formStatus').textContent = 'Die Beispielwerte sind wiederhergestellt.';
});
element('print').addEventListener('click', () => window.print());
