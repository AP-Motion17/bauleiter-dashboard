'use strict';

const scenariosKey = 'bauleiter-scenarios-v3';
const themeKey = 'bauleiter-theme';
const marketData = {
  Gesamtwirtschaft: { low: 4635, median: 7024, high: 12526 },
  Pharma: { median: 10159 },
  Baugewerbe: { median: 6616 },
  'Forschung und Entwicklung': { median: 9139 },
};
// BFS T 09.03.03.64 (2024): Gesamtmittel, ±, Neubezug Altbau, ±.
const rentData = {
  CH: [1485, 3, 1520, 8],
  ZH: [1768, 9, 1853, 23],
  BE: [1319, 8, 1367, 19],
  LU: [1500, 10, 1532, 23],
  UR: [1219, 44, 1267, 107],
  SZ: [1719, 32, 1732, 79],
  OW: [1449, 57, 1517, 119],
  NW: [1590, 50, 1671, 119],
  GL: [1299, 48, 1386, 113],
  ZG: [2024, 23, 2113, 58],
  FR: [1328, 15, 1359, 32],
  SO: [1281, 16, 1317, 35],
  BS: [1451, 19, 1476, 45],
  BL: [1528, 19, 1592, 47],
  SH: [1287, 28, 1333, 61],
  AR: [1320, 42, 1365, 87],
  AI: [1448, 112, 1590, 219],
  SG: [1343, 12, 1360, 27],
  GR: [1368, 23, 1381, 54],
  AG: [1494, 8, 1541, 18],
  TG: [1373, 17, 1358, 39],
  TI: [1245, 10, 1258, 20],
  VD: [1465, 8, 1544, 20],
  VS: [1227, 16, 1223, 31],
  NE: [1091, 12, 1133, 26],
  GE: [1573, 14, 1774, 45],
  JU: [999, 26, 1035, 50],
};
const lseSource = 'https://dam-api.bfs.admin.ch/hub/api/dam/assets/36195847/master';
const modelNotes = [
  ['Angestelltenleistungen und geringe Verwaltung', 'Abhängigkeit vom Arbeitsvertrag und Lohnpaket', 'Arbeitsvertrag, Bewilligung, Quellensteuer und Vorsorge schriftlich klären.'],
  ['Direkter Honorarzufluss und Spielraum bei Kosten', 'Persönliche Haftung, Ausfälle und Administrationsaufwand', 'Anerkennung als selbstständig, eigene Organisation und Unternehmerrisiko mit der Ausgleichskasse klären.'],
  ['Trennung von Firmen- und Privatvermögen', 'Stammkapital, Buchhaltung, Lohnabrechnung und mögliche private Verlustfinanzierung', 'CHF 20’000 Stammkapital, Vertretung mit Schweizer Wohnsitz und Ausschüttungsvoraussetzungen prüfen.'],
  ['Bestehende Gesellschaft und Kundenbeziehungen nutzbar', 'Bewilligung, Betriebsstätte, A1 und länderübergreifende Besteuerung', 'Echten Dienstleistungsauftrag mit Auftraggeber, Kanton und Fachberatung vor Vertragsabschluss prüfen. Personalverleih aus dem Ausland ist verboten.'],
  ['Angestelltenleistungen bei Weiterführung einer bestehenden Gesellschaft', 'Nebentätigkeit, weitere Einkünfte und Sozialversicherungskoordination', 'Arbeitsvertrag und Zustimmung zur Nebentätigkeit prüfen. Zuständigkeit bei Mehrstaatentätigkeit sowie die Besteuerung der UG klären.'],
  ['Schweizer Arbeitsvertrag und Abrechnung durch Dienstleister', 'Marge, Vertragskette und Abhängigkeit vom Einsatzvertrag', 'Kantonale Bewilligung im SECO-Verzeichnis, Arbeitgeberkosten, Lohn, Versicherungen, Ferien und Abrechnung prüfen.'],
];
let scenarios = [];
let activeScenario = null;
let saveTimer;

const safe = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function buildExtra() {
  for (const [container, group] of Object.entries(schema)) {
    el(container).innerHTML = '<div class="grid">' + group.map(([id, label, type, , max = 1e8, min = 0]) => {
      const input = Array.isArray(type)
        ? `<select id="${id}">${type.map(choice => `<option value="${safe(choice)}">${safe(choice || 'Offen')}</option>`).join('')}</select>`
        : `<input id="${id}" type="${type}" ${type === 'number' ? `min="${min}" max="${max}" step="any"` : 'maxlength="300"'}>`;
      return `<label class="field">${safe(label)}${input}</label>`;
    }).join('') + '</div>';
    el(container).addEventListener('input', () => { render(); saveAutomatic(); });
  }
  el('scenarioModel').innerHTML = modelLabels.map((label, index) => `<option value="${index}">${label}</option>`).join('');
  el('sensitivityControls').innerHTML = `
    <div class="grid"><label class="field">Parameter
    <select id="sensitivityVariable">
      <option value="rate">Stunden- bzw. Tagessatz</option><option value="salary">Lohn</option>
      <option value="stax">Einzelfirma: Modellsteuer</option><option value="currency">Wechselkurs</option>
      <option value="days">Auslastung / verrechenbare Stunden</option><option value="rent">Miete</option>
    </select></label>
    <label class="field">Änderung in Prozent <input id="sensitivityRange" type="range" min="-50" max="50" value="20"></label>
    <label class="field">Änderung direkt eingeben <input id="sensitivityValue" type="number" min="-50" max="50" value="20"></label></div>`;
  el('sensitivityControls').addEventListener('input', event => {
    if (!event.target.validity.valid) return;
    if (event.target.id === 'sensitivityRange') el('sensitivityValue').value = event.target.value;
    if (event.target.id === 'sensitivityValue') el('sensitivityRange').value = event.target.value;
    render();
  });
  restoreExtra(pendingExtra);
}

function saveAutomatic() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(snapshot())); } catch { /* Invalid inputs stay in the form. */ }
  }, 300);
}

function safeSnapshot(raw) {
  const next = { ...defaults };
  for (const [id, , value, min, max] of fields) {
    const input = raw?.state?.[id];
    if (typeof value === 'string' && typeof input === 'string' &&
        (!Array.isArray(min) || min.includes(input))) next[id] = input.slice(0, 120);
    if ((typeof value === 'number' || value === null) && Number.isFinite(input) &&
        input >= (min ?? 0) && input <= (max ?? 1e8)) next[id] = input;
  }
  return { version: 3, state: next, extra: sanitiseExtra(raw?.extra),
    checks: checks.map((_, i) => raw?.checks?.[i] === true) };
}

function storeScenarios() {
  try { localStorage.setItem(scenariosKey, JSON.stringify(scenarios)); }
  catch { status('Szenarien bleiben bis zum Schliessen dieser Seite im Arbeitsspeicher.'); }
}

function cleanScenarioArchive(raw) {
  return Array.isArray(raw) ? raw.slice(0, 30).map(item => ({
      name: String(item?.name ?? 'Szenario').slice(0, 80),
      model: Number.isInteger(item?.model) && item.model >= 0 && item.model < modelLabels.length ? item.model : 0,
      data: safeSnapshot(item?.data),
  })) : [];
}

function loadScenarios() {
  try { scenarios = cleanScenarioArchive(JSON.parse(localStorage.getItem(scenariosKey))); }
  catch { scenarios = []; }
}

function importScenarioArchive(raw) {
  if (!Array.isArray(raw) || raw.length === 0) return;
  const incoming = cleanScenarioArchive(raw);
  const known = new Set(scenarios.map(item => JSON.stringify(item)));
  for (const item of incoming) {
    const key = JSON.stringify(item);
    if (scenarios.length < 30 && !known.has(key)) { scenarios.push(item); known.add(key); }
  }
  storeScenarios();
  render();
}

function saveScenario() {
  const name = el('scenarioName').value.trim();
  if (!name) { el('scenarioName').focus(); return; }
  const index = activeScenario;
  if (index === null && scenarios.length >= 30) { status('Maximal 30 Szenarien.'); return; }
  try {
    const entry = { name, model: Number(el('scenarioModel').value), data: safeSnapshot(snapshot()) };
    if (index === null) scenarios.push(entry);
    else scenarios[index] = entry;
    activeScenario = null;
    el('scenarioName').value = '';
    el('addScenario').textContent = 'Szenario speichern';
    storeScenarios();
    render();
  } catch { status('Bitte zuerst ungültige Eingaben korrigieren.'); }
}

function scenarioAction(event) {
  const button = event.target.closest('button[data-index]');
  if (!button) return;
  const i = Number(button.dataset.index);
  if (!scenarios[i]) return;
  if (button.dataset.action === 'load') {
    const { name, model, data } = scenarios[i];
    restore(data);
    activeScenario = i;
    el('scenarioName').value = name;
    el('scenarioModel').value = model;
    el('addScenario').textContent = 'Szenario aktualisieren';
    saveAutomatic();
  } else {
    scenarios.splice(i, 1);
    activeScenario = null;
    el('scenarioName').value = '';
    el('addScenario').textContent = 'Szenario speichern';
    storeScenarios();
    render();
  }
}

function readScenarios() {
  return scenarios.map(item => {
    const result = calculate({ ...item.data.state, extra: item.data.extra });
    return { ...item, result, row: result.rows[item.model] };
  });
}

function barChart(title, rows) {
  const values = rows.filter(row => Number.isFinite(row[1]));
  if (!values.length) return `<figure><figcaption>${safe(title)}</figcaption><p>Keine berechenbaren Werte.</p></figure>`;
  const scale = Math.max(1, ...values.map(([, value]) => Math.abs(value)));
  return `<figure><figcaption>${safe(title)}</figcaption><ul class="chart-list">${values.map(([label, value]) =>
    `<li><label><span>${safe(label)}</span><strong>${fmt(value)}</strong>
       <meter class="${value < 0 ? 'negative' : ''}" min="0" max="${scale}" value="${Math.abs(value)}">${fmt(value)}</meter></label></li>`
  ).join('')}</ul></figure>`;
}

function noteTable(headers, rows) {
  return `<div class="scroll" tabindex="0" role="region" aria-label="${safe(headers[0])}"><table>
      <thead><tr>${headers.map(h => `<th scope="col">${safe(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${safe(label)}</th>${cells.map(v => `<td>${safe(v)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

function renderMarket(extra) {
  const reference = marketData[extra.industry];
  const workload = extra.workload / 100;
  const title = extra.role + (extra.canton ? ' · ' + extra.canton : '');
  const confirmed = [extra.low, extra.median, extra.high].some(value => value != null) || extra.marketRate != null;
  el('marketOutput').innerHTML = `<strong>${safe(title)}</strong>
    <p>Kein verifizierter Lohnkorridor für diese Kombination aus Rolle, Kanton und Profil. Externe Marktansätze bleiben ohne belastbare Quelle offen.</p>
    ${reference ? `<p>Branchenreferenz ${safe(extra.industry)} · BFS LSE 2024 · Schweiz · standardisierter Bruttomonatslohn bei Vollzeit. Amtliche Erhebung, breite Vergleichsgruppe ohne Rollen- oder Kantonsbezug.</p>
      ${noteTable(['Referenz', 'Monat 100 %', 'Jahr bei gewähltem Pensum'], Object.entries(reference).map(([key, value]) =>
        [{ low: '10. Perzentil', median: 'Median', high: '90. Perzentil' }[key], fmt(value), fmt(value * 12 * workload)]))}
      <p><a href="${lseSource}" rel="noreferrer" target="_blank">BFS: Lohnstrukturerhebung 2024</a></p>`
    : '<p>Für diese Branchenauswahl ist hier kein amtlicher Referenzwert hinterlegt.</p>'}
    ${confirmed ? `<p>Manuelle Vergleichswerte für das gewählte Angebot: ${[extra.low, extra.median, extra.high].map(fmt).join(' / ')} brutto pro Monat bei 100 %. Jahresmedian bei gewähltem Pensum: ${fmt(extra.median == null ? null : extra.median * 12 * workload)}. Extern: ${fmt(extra.marketRate)}/h und ${fmt(extra.marketRate == null ? null : extra.marketRate * contractInputs(state).hours)}/Tag.</p><p>Nachweis: ${safe(extra.marketSource || 'offen')}</p>` : ''}`;
}

function renderScenarios() {
  const data = readScenarios();
  el('scenarioList').innerHTML = data.length ? '<ul class="scenario-list">' + data.map(({ name, row }, i) =>
    `<li><span><strong>${safe(name)}</strong> · ${row.name}</span>
       <button class="secondary" data-index="${i}" data-action="load">Laden</button>
       <button class="secondary" data-index="${i}" data-action="remove">Entfernen</button></li>`
  ).join('') + '</ul>' : '<p>Speichere die aktuellen Eingaben als erstes Angebot.</p>';
  const monthly = ({ row, result }) => row.net == null ? null : row.net / result.months;
  el('scenarioChart').innerHTML = data.length ? noteTable(
    ['Angebot', 'Kanton', 'Netto/Monat', 'Netto/Jahr', 'Netto/Projekt', 'Monate', 'Pers. Steuer', 'Abgaben inkl. Vorsorge', 'Geschäftskosten', 'Private Kosten', 'Verwaltung / Haftung', 'Machbarkeit'],
    data.map(item => [item.name, item.data.extra.canton || 'Offen', fmt(monthly(item)), fmt(monthly(item) == null ? null : monthly(item) * 12),
      fmt(item.row.net), item.result.months.toFixed(1), fmt(item.row.tax), fmt(item.row.deductions), fmt(item.row.costs),
      fmt(item.result.living), modelNotes[item.model][1], item.data.extra['clear' + item.model]]))
    + barChart('Kantonsvergleich deiner Angebote · verfügbar pro Monat', data.map(item =>
      [item.name + ' · ' + (item.data.extra.canton || 'Kanton offen'), monthly(item)])) : '';
}

function sensitivityState(key, change, extra) {
  const adjusted = { ...state, extra: { ...extra } };
  const override = { rate: 'dayRate', salary: 'monthlySalary', days: 'billableHours', rent: 'apartment' }[key];
  if (key === 'days' && extra.weekHours != null && extra.billableHours == null) {
    adjusted.extra.billableHours = calculate({ ...state, extra }).hours * change;
  } else if (override && extra[override] != null) {
    adjusted.extra[override] *= change;
  } else {
    adjusted[key] *= change;
  }
  if (key === 'stax') adjusted.stax = Math.min(100, adjusted.stax);
  return adjusted;
}

function renderSensitivity(extra) {
  const key = el('sensitivityVariable').value;
  const variation = Number(el('sensitivityValue').value) || 0;
  const impact = [-Math.abs(variation), 0, Math.abs(variation)].map(percent => {
    const { rows, months } = calculate(sensitivityState(key, 1 + percent / 100, extra));
    return [percent + '%', ...rows.map(row => fmt(row.net == null ? null : row.net / months))];
  });
  const sensitivityBars = [-Math.abs(variation), 0, Math.abs(variation)].map(percent => {
    const result = calculate(sensitivityState(key, 1 + percent / 100, extra));
    return [percent + '%', result.rows[1].net / result.months];
  });
  el('sensitivityChart').innerHTML = barChart('Einzelfirma · monatliche Auswirkung', sensitivityBars) + noteTable(['Änderung · CHF/Monat', ...modelLabels], impact) +
    (key === 'stax' && extra.soleTaxCHF != null ? '<p>Der bestätigte Steuerbetrag hat Vorrang vor dem Modellprozentsatz.</p>' : '');
}

function renderAdvice(result, extra) {
  const { rows, breakEven, requiredRevenue, salaryEquivalent } = result;
  const candidate = rows.map((row, i) => ({ ...row, i })).filter(row => row.net !== null && isCleared(row.i));
  const rank = {
    Sicherheit: [0, 2, 3, 5, 4, 1], 'Wenig Verwaltung': [0, 2, 4, 5, 3, 1],
    Unternehmensaufbau: extra.perspective === 'Ein Projekt' ? [2, 0, 1, 3, 4, 5] : [4, 2, 0, 1, 3, 5],
  }[extra.priority];
  candidate.sort((a, b) => (rank ? rank[a.i] - rank[b.i] : 0) || b.net - a.net);
  const top = candidate[0];
  el('recommendationOutput').innerHTML = `<div class="note">${top
    ? `Erste Prüfoption unter deinen bestätigten Angaben und der Priorität «${safe(extra.priority)}»: <strong>${top.name}</strong> (${fmt(top.net)} im Projekt). ${safe(modelNotes[top.i][0])}.`
    : 'Keine Variante ist derzeit rechnerisch bewertbar und zugleich als rechtlich plausibel geprüft. Nutze die offenen Abklärungen unten.'}</div>` +
    rows.map((row, i) => `<details><summary>${row.name} · ${safe(extra['clear' + i])} · ${fmt(row.net)}</summary>
      <p>Vorteile: ${modelNotes[i][0]}.</p><p>Nachteile: ${modelNotes[i][1]}.</p>
      <p>Nächster Schritt: ${modelNotes[i][2]}</p></details>`).join('') +
    (extra.onsiteChecks ? '<p>Offene Abklärungen: ' + safe(extra.onsiteChecks) + '</p>' : '') +
    (extra.residenceType === 'Entsendung' && result.months >= 12 ? '<p>Bei einer längerfristigen Entsendung die Arbeitstage je Kalenderjahr und die Bewilligung mit dem Einsatzkanton abklären. A1 und Bewilligung sind separate Prüfungen.</p>' : '') +
    (Number(extra.clients) === 0 && extra.clients !== null ? '<p>Ohne weitere Auftraggeber ist die Anerkennung der Selbstständigkeit besonders sorgfältig abzuklären.</p>' : '');
  el('modelNotes').innerHTML = '<p>UG und Anstellung + UG sind nur mit bestätigten persönlichen Zuflüssen berechenbar. Für Payroll hat der vereinbarte Bruttolohn Vorrang vor einer Rückrechnung aus dem Kundenbudget.</p>';
  const contract = contractInputs(state);
  const rate = breakEven == null ? 'Offen' : hourlyMoney(contract.ratecur).format(breakEven);
  const offerRate = hourlyMoney(contract.ratecur).format(contract.rate);
  el('negotiationOutput').innerHTML = noteTable(['Position', 'Dein Szenario'], [
    ['Angebotslohn pro Jahr', fmt(result.salaryAnnual)], ['Vergleichslohn zur Einzelfirma', fmt(salaryEquivalent)],
    ['Persönlicher Zieljahreslohn', fmt(extra.targetSalary)],
    ['Persönlicher Zielstundensatz', extra.targetRate == null ? 'Offen' : hourlyMoney(contract.ratecur).format(extra.targetRate)],
    ['Persönlicher Zieltagessatz', extra.targetRate == null ? 'Offen' : hourlyMoney(contract.ratecur).format(extra.targetRate * contract.hours)],
    ['Angebotsstundensatz', offerRate], ['Break-even-Stundensatz', rate],
    ['Angebotstagessatz', hourlyMoney(contract.ratecur).format(contract.rate * contract.hours)],
    ['Notwendiger Mindestumsatz im Projekt', fmt(Number.isFinite(requiredRevenue) && breakEven != null ? requiredRevenue : null)],
    ['Unterkunft pro Monat', fmt(extra.apartment ?? state.rent)],
    ['Heimfahrten pro Monat', fmt(state.travel)], ['Nettoleistungen pro Monat', fmt(contract.ereimb)],
  ]) + (extra.termination || extra.paymentTerms ? '<p>Vertragsnotizen: ' + safe([extra.termination, extra.paymentTerms].filter(Boolean).join(' · ')) + '</p>' : '') + '<p>Ziel und Mindestwert aus dem Angebot ableiten: Unterkunft, Heimfahrten, Bonus und Überstunden schriftlich vereinbaren. Kündigung, Verlängerung, Haftungsgrenze, Zahlungsfrist und Bewilligung ins Vertragsgespräch aufnehmen.</p>';
}

function renderDashboard(result) {
  if (!el('sensitivityVariable')) return;
  const extra = readExtra();
  const { rows, months, living, expenses, salaryAnnual, retained } = result;
  const selected = rows[Number(el('scenarioModel').value)] ?? rows[0];
  el('overviewKPIs').innerHTML = [
    ['Bruttolohn/Jahr', salaryAnnual], ['Einzelfirma-Umsatz/Jahr', rows[1].gross / (months / 12)],
    ['Anstellung netto vor privaten Kosten/Monat', (rows[0].net + living) / months],
    ['Break-even Einzelfirma', result.breakEven == null ? 'Offen' : hourlyMoney(contractInputs(state).ratecur).format(result.breakEven) + '/h'], ['Anstellung: persönliche Steuer im Projekt', rows[0].tax], ['Anstellung: Abgaben und Vorsorge', rows[0].deductions],
    ['Aufenthaltskosten im Projekt', living], ['GmbH: Einbehaltener Gewinn', Math.max(0, retained)],
  ].map(([label, value]) => `<article class="metric"><small>${label}</small><strong>${typeof value === 'string' ? safe(value) : fmt(value)}</strong></article>`).join('');
  const savings = selected.net == null ? [] : [0.25, 0.5, 0.75, 1].map(part =>
    ['Monat ' + (months * part).toFixed(1), (selected.net + expenses.once) * part - expenses.once]);
  el('overviewCharts').innerHTML =
    barChart('Geschäftsmodelle · verfügbar pro Monat', rows.map(row => [row.name, row.net == null ? null : row.net / months])) +
    barChart('Anstellung · Brutto-Netto-Aufschlüsselung je Projekt', [
      ['Brutto', rows[0].gross], ['Abgaben und Vorsorge', -rows[0].deductions], ['Steuer', -rows[0].tax], ['Verfügbar', rows[0].net],
    ]) +
    barChart(selected.name + ' · Monatlicher Mittelzufluss und Ausgaben', selected.net == null ? [] : [
      ['Zufluss nach Abgaben, vor privaten Kosten', (selected.net + living) / months],
      ['Laufende private Kosten', -expenses.monthly], ['Verfügbar im Monatsdurchschnitt', selected.net / months],
    ]) + barChart(selected.name + ' · modellierte kumulierte Ersparnis', savings);
  const contract = contractInputs(state);
  el('calendarOutput').textContent = contract.calendar.length
    ? 'Kalenderanteile: ' + contract.calendar.map(part => part.year + ': ' + part.days + ' Tage').join(' · ') +
      '. Gleichmässig verteilte Löhne, Beitragssätze gemäss deinen Eingaben; abweichende Werte ab einem Kalenderjahr können in «Steuern und Sozialversicherung» erfasst werden.'
    : extra.startDate || extra.endDate ? 'Ein gültiges Datumspaar bis maximal fünf Jahre eingeben. Bis dahin gilt die Projektdauer in Monaten.' : '';
  el('costOutput').textContent = `Laufend ${fmt(expenses.monthly)} pro Monat · einmalig ${fmt(expenses.once)} · Kaution ${fmt(expenses.deposit)} (separat gebundene Liquidität) · definitive Projektkosten ${fmt(living)}. Kostenpositionen ohne Überlappung erfassen.`;
  const canton = extra.canton || 'CH';
  const [mean, interval, move, moveInterval] = rentData[canton];
  el('rentReference').textContent = `BFS 2024 · ${canton}: durchschnittliche Nettomiete ${fmt(mean)} (± ${fmt(interval)}). Beim Neubezug einer über zwei Jahre alten Wohnung ${fmt(move)} (± ${fmt(moveInterval)}). Ohne Nebenkosten und ohne Filter nach Zimmerzahl.`;
  renderMarket(extra);
  renderScenarios();
  renderSensitivity(extra);
  renderAdvice(result, extra);
}

function exportCSV() {
  const exportable = [['Szenario', 'Modell', 'Kanton', 'Netto pro Monat CHF', 'Netto Projekt CHF', 'Steuer CHF', 'Private Kosten CHF']];
  for (const item of readScenarios()) {
    exportable.push([item.name, item.row.name, item.data.extra.canton,
      item.row.net == null ? '' : (item.row.net / item.result.months).toFixed(2),
      item.row.net == null ? '' : item.row.net.toFixed(2), item.row.tax ?? '', item.result.living]);
  }
  if (exportable.length === 1) {
    const r = calculate(state);
    for (const row of r.rows) exportable.push(['Aktuell', row.name, readExtra().canton,
      row.net == null ? '' : (row.net / r.months).toFixed(2), row.net ?? '', row.tax ?? '', r.living]);
  }
  const csv = exportable.map(row => row.map(value => {
    let plain = String(value);
    if (typeof value === 'string' && /^\s*[=+@\-]/.test(plain) && !/^-?\d+(\.\d+)?$/.test(plain)) plain = "'" + plain;
    return '"' + plain.replaceAll('"', '""') + '"';
  }).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const download = document.createElement('a');
  download.href = url;
  download.download = 'Bauleiter_Ergebnisse.csv';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function erase() {
  if (!confirm('Alle gespeicherten Profile und Szenarien aus diesem Browser löschen?')) return;
  clearTimeout(saveTimer);
  scenarios = [];
  activeScenario = null;
  el('scenarioName').value = '';
  el('addScenario').textContent = 'Szenario speichern';
  restore({ state: defaults, extra: extraDefaults });
  try {
    localStorage.removeItem(storageKey);
    localStorage.removeItem(scenariosKey);
    status('Persönliche Eingaben und Szenarien wurden aus diesem Browser gelöscht.');
  } catch { status('Ansicht zurückgesetzt. Der Browserspeicher war nicht zugänglich.'); }
}

buildExtra();
loadScenarios();
el('addScenario').addEventListener('click', saveScenario);
el('scenarioList').addEventListener('click', scenarioAction);
el('scenarioModel').addEventListener('change', render);
el('csv').addEventListener('click', exportCSV);
el('eraseButton').addEventListener('click', erase);
el('resetButton').addEventListener('click', () => clearTimeout(saveTimer));
el('checks').addEventListener('change', saveAutomatic);
el('import').addEventListener('change', event => { if (event.currentTarget.files.length) clearTimeout(saveTimer); });

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  el('theme').textContent = theme === 'dark' ? 'Heller Modus' : 'Dunkler Modus';
}
try { setTheme(localStorage.getItem(themeKey) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); }
catch { setTheme('light'); }
el('theme').addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try { localStorage.setItem(themeKey, theme); } catch { /* Current theme still works. */ }
});
render();

el('printNegotiation').addEventListener('click', () => {
  document.body.classList.add('print-negotiation');
  window.addEventListener('afterprint', () => document.body.classList.remove('print-negotiation'), { once: true });
  window.print();
});
