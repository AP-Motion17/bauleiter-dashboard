'use strict';

(async () => {
  const assert = (label, ok) => { if (!ok) throw Error(label); };
  const close = (a, b) => Math.abs(a - b) < 0.005;
  const scenario = extra => calculate({ ...defaults, extra });
  const base = scenario({});
  assert('Six models', base.rows.length === 6);
  assert('Employee baseline', close(base.rows[0].net, 50112));
  assert('Sole proprietor baseline', close(base.rows[1].net, 89699.625));
  assert('GmbH baseline', close(base.rows[2].net, 86258));
  assert('Open models', [3, 4, 5].every(i => base.rows[i].net === null));
  assert('Parallel tax', close(scenario({ parallelNet: 10000, parallelTaxCHF: 2000 }).rows[4].net, 58112));
  assert('Payroll budget', close(scenario({ payBudget: 152000, payFee: 12000, payEmployer: 12 }).rows[5].gross, 125000));
  assert('Payroll salary precedence', scenario({ payBudget: 999999, payGross: 100000 }).rows[5].gross === 100000);
  assert('Cross-year dates', projectCalendar('2026-12-31', '2027-01-01').map(part => part.days).join() === '1,1');
  const annualChange = scenario({ startDate:'2026-01-01', endDate:'2027-12-31',
    newRateYear:2027, newAhv:0, newAlv:0 });
  assert('Different annual payroll rates', close(annualChange.rows[0].deductions, 31760));
  assert('Leap year', projectCalendar('2028-01-01', '2028-12-31')[0].factor === 1);
  assert('Reversed dates', projectCalendar('2026-12-31', '2026-01-01').length === 0);
  assert('Monthly includes thirteenth and bonus once',
    close(scenario({ monthlySalary: 10000, thirteenth: 'Ja', bonus: 2000, workload: 80 }).salaryAnnual, 105600));
  assert('Confirmed tax overrides rate', scenario({ employeeTaxCHF: 0 }).rows[0].tax === 0);
  assert('GmbH zero dividends', calculate({ ...defaults, extra: {}, dist: 0 }).rows[2].payout === 130000);
  assert('GmbH loss funding', calculate({ ...defaults, extra: {}, grate: 0 }).rows[2].funding === 168000);
  assert('Negative UG', calculate({ ...defaults, extra: {}, ugnet: -100 }).rows[3].net === -45700);
  assert('Deposit separate', scenario({ deposit: 6000, upfront: 500 }).living === 46100);
  const be = calculate({ ...defaults, ratecur: 'EUR', currency: 0.8, extra: { soleTaxCHF: 25000 } }).breakEven;
  assert('EUR manual-tax break-even', calculate({ ...defaults, rate: be, ratecur: 'EUR', currency: 0.8,
    extra: { soleTaxCHF: 25000 } }).rows[1].net >= base.rows[0].net);
  assert('Zero hours', scenario({ billableHours: 0 }).breakEven === null);
  assert('Missing legal clearance blocks recommendation', el('recommendationOutput').textContent.includes('Keine Variante'));
  const edit = (id, value) => { el(id).value = value; el(id).dispatchEvent(new Event('input', { bubbles: true })); };
  edit('clear0', 'Geprüft – plausibel');
  assert('Verified scenario recommendation', el('recommendationOutput').textContent.includes('Erste Prüfoption'));
  edit('canton', 'BS');
  assert('Basel official rent reference', el('rentReference').textContent.includes(fmt(1451)));
  el('scenarioName').value = 'Test Basel';
  el('addScenario').click();
  assert('Scenario save', JSON.parse(localStorage.getItem(scenariosKey)).length === 1);
  edit('canton', 'ZH');
  el('scenarioList').querySelector('[data-action=load]').click();
  assert('Scenario restore', el('canton').value === 'BS');
  let exported;
  const originalURL = URL.createObjectURL;
  URL.createObjectURL = blob => { exported = blob; return originalURL(blob); };
  el('csv').click();
  assert('CSV export', (await exported.text()).includes('Test Basel'));
  el('exportButton').click();
  const json = await exported.text();
  assert('JSON export', JSON.parse(json).extra.canton === 'BS');
  const transfer = new DataTransfer();
  transfer.items.add(new File([json], 'test.json'));
  el('import').files = transfer.files;
  edit('canton', 'ZH');
  const loaded = new Promise(resolve => new MutationObserver((_, observer) => {
    if (el('status').textContent.includes('importiert')) { observer.disconnect(); resolve(); }
  }).observe(el('status'), { childList: true }));
  el('import').dispatchEvent(new Event('change'));
  await loaded;
  assert('JSON import', el('canton').value === 'BS');
  const before = document.documentElement.dataset.theme;
  el('theme').click();
  assert('Dark mode toggle', document.documentElement.dataset.theme !== before);
  assert('Mobile width', document.documentElement.scrollWidth <= innerWidth);
  let printed = false;
  window.print = () => { printed = true; };
  el('printButton').click();
  assert('Print button', printed);
  window.confirm = () => true;
  el('eraseButton').click();
  assert('Data erase', scenarios.length === 0 && localStorage.getItem(storageKey) === null && localStorage.getItem(scenariosKey) === null);
  document.body.dataset.testResult = 'PASS';
})().catch(error => { document.body.dataset.testResult = error.message; });
