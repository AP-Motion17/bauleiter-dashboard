'use strict';

try {
  const assert = (label, passed) => { if (!passed) throw new Error(label); };
  const close = (a, b) => Math.abs(a - b) < 0.005;
  const run = changes => calculate({ ...defaults, ...changes });
  const base = run({});
  assert('Employee baseline', close(base.models[0].net, 50112));
  assert('Sole proprietor baseline', close(base.models[1].net, 89699.625));
  assert('GmbH baseline', close(base.models[2].net, 86258));
  assert('UG missing correctly', base.models[3].net === null);
  assert('12 and 13 month equivalents', run({ salaryPeriod:'month', salary:10000, payCount:13, bonus:10000 }).models[0].volume === 140000);
  assert('Salary not multiplied twice', run({ salary:140000, payCount:13 }).models[0].volume === 140000);
  assert('Monthly wage model changes', run({ salaryPeriod:'month', salary:10000, payCount:12 }).models[0].volume === 120000);
  assert('Partial project, one-off costs', run({ months:6 }).models[1].profit === 109525);
  assert('Day rate equals hourly rate', run({ rateUnit:'day', rate:1105 }).models[1].volume === base.models[1].volume);
  assert('FX and direct billable hours', run({ currency:'EUR', exchange:0.8, billable:100 }).models[1].volume === 10400);
  assert('Zero hours leaves break-even open', run({ billable:0 }).breakEven === null);
  assert('No division by zero for day rate', run({ weekHours:0, rateUnit:'day' }).models[1].net === null);
  assert('Housing never double-counted', run({ accommodation:3000 }).models[0].net === base.models[0].net + 24000);
  assert('Partial housing and other expenses', run({ accommodation:1000, expenses:200 }).models[0].benefits === 14400);
  const dba = run({ withholdingStatus:'confirmed' });
  assert('DBA maximum on gross', close(dba.models[0].withholding.amount, 6300));
  assert('Withholding never double-subtracted', dba.models[0].net === base.models[0].net);
  assert('Actual withholding overrides estimate', run({ withholdingStatus:'confirmed', withholdingCHF:300 }).models[0].withholding.amount === 3600);
  assert('Unconfirmed case open', base.models[0].withholding.amount === null);
  assert('Manual zero tax overrides model', run({ wageTaxCHF:0 }).models[0].tax === 0);
  assert('Confirmed annual tax prorating', run({ wageTaxCHF:20000, months:6 }).models[0].tax === 10000);
  assert('ALV cap', close(run({ salary:200000 }).models[0].payroll.alv, 1630.2));
  assert('Company capital independent', run({ gSetup:0 }).models[2].capital === 20000);
  assert('GmbH zero dividend', run({ distribute:0 }).models[2].dividend === 0);
  assert('GmbH funding', run({ gRate:0 }).models[2].funding === 168000);
  assert('UG confirmed net overrides personal figures', run({ ugNet:-100, ugWage:15000, ugTax:0, ugSocial:0, ugDividend:0 }).models[3].net === -45700);
  assert('UG corporate data stays out of personal total', run({
    ugRevenue:200000, ugCosts:50000, ugCorpTax:20000, ugWage:100000, ugDividend:3000, ugTax:20000, ugSocial:10000,
  }).models[3].net === 27400);
  assert('UG partial stays open', run({ ugRevenue:200000, ugWage:100000, ugDividend:0, ugTax:20000 }).models[3].net === null);
  const special = { currency:'EUR', exchange:0.82, soleSocialCHF:19000, soleTaxCHF:22000 };
  const be = run(special).breakEven;
  assert('Break-even upper cent', run({ ...special, rate:be }).models[1].net >= base.models[0].net);
  assert('Break-even preceding cent', run({ ...special, rate:be - 0.01 }).models[1].net < base.models[0].net);

  const edit = (key, value) => {
    const input = element('f-' + key);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles:true }));
  };
  assert('Four option and four result cards', element('optionCards').children.length === 4 && element('resultCards').children.length === 4);
  assert('Payslip exposes individual rates', ['AHV / IV / EO','5.3','1.1','Pensionskasse'].every(label => element('paySlip').textContent.includes(label)));
  assert('Withholding describes gross cap without assuming status', element('withholding').textContent.includes(fmt(525)) && element('withholding').textContent.includes('noch offen'));
  assert('Advanced fields are initially collapsed', !document.querySelector('.advanced').open);
  edit('accommodation', '1000');
  assert('Live housing calculation', latest.housingSaving === 1000);
  edit('months', '0');
  assert('Invalid inputs keep previous value', latest.months === 12 && element('formStatus').textContent !== '');
  edit('months', '12');
  edit('salaryPeriod', 'month');
  assert('Converted monthly value valid', element('f-salary').validity.valid && !element('f-payCount').disabled);
  edit('ugNet', '60000');
  assert('UG live result', latest.models[3].net === 14400);
  edit('ugNet', '');
  assert('UG optional blank restored', latest.models[3].net === null);
  element('question0').click();
  assert('Saved checklist and inputs', JSON.parse(localStorage.getItem(storageKey)).checks[0] && JSON.parse(localStorage.getItem(storageKey)).values.accommodation === 1000);
  state = { ...defaults };
  checked = checkQuestions.map(() => false);
  load();
  assert('Local restore', state.accommodation === 1000 && checked[0]);
  const theme = document.documentElement.dataset.theme;
  element('theme').click();
  assert('Theme toggle', document.documentElement.dataset.theme !== theme);
  assert('Responsive layout', document.documentElement.scrollWidth === innerWidth);
  let printing = false;
  window.print = () => { printing = true; };
  element('print').click();
  assert('Print entry point', printing);
  window.confirm = () => true;
  element('reset').click();
  assert('Reset clears local data', !localStorage.getItem(storageKey) && !element('question0').checked && latest.housingSaving === 0);
  document.body.dataset.testResult = 'PASS';
  document.body.dataset.testWidth = String(innerWidth);
} catch (error) {
  document.body.dataset.testResult = error.message;
}

if (window.parent !== window) {
  window.parent.postMessage({ result: document.body.dataset.testResult, width: innerWidth }, '*');
}
