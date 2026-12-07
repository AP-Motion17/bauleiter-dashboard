'use strict';

const contributionRates = {
  2026: { ahv: 0.053, alv: 0.011, cap: 148200 },
  2027: { ahv: 0.053, alv: 0.011, cap: 148200 },
};

const defaults = Object.freeze({
  canton: '', home: '', months: 12, weekHours: 42.5, days: 210,
  salaryPeriod: 'year', salary: 140000, payCount: 13, bonus: 0, accommodation: 0, expenses: 0,
  rateUnit: 'hour', rate: 130, currency: 'CHF', exchange: 0.95, billable: null, soleCosts: 12000,
  rent: 2000, health: 450, food: 800, travel: 400, other: 150,
  residence: '', commute: '', age: null, civil: '', children: null,
  year: '2026', withholdingStatus: 'open', withholdingCHF: null, pk: 10000, otherPayroll: 1, wageTax: 20, wageTaxCHF: null,
  soleSetup: 500, soleInsurance: 0, soleAccounting: 0, soleSocial: 11, soleSocialCHF: null,
  solePension: 15000, soleTax: 25, soleTaxCHF: null,
  gRate: null, gSetup: 2500, gCosts: 16000, gSalary: 130000, gPk: 10000,
  gEmployer: 15, gTax: 15, gTaxCHF: null, gPersonalTax: 20, gDividendTax: 20,
  gPersonalCHF: null, distribute: 100,
  ugRevenue: null, ugCosts: null, ugCorpTax: null, ugWage: null, ugDividend: null,
  ugTax: null, ugSocial: null, ugNet: null,
});

const pct = (amount, rate) => Math.max(0, amount) * rate / 100;
const total = (items) => items.reduce((sum, amount) => sum + amount, 0);

function wages(annual, pension, other, period, rates) {
  const ahv = annual * rates.ahv * period;
  const alv = Math.min(rates.cap, annual) * rates.alv * period;
  const extra = pct(annual, other) * period;
  return { ahv, alv, pension: pension * period, extra, total: ahv + alv + pension * period + extra };
}

function withholdingEstimate(s, gross) {
  if (s.withholdingCHF != null) {
    return { amount: s.withholdingCHF * s.months, basis: 'manual' };
  }
  // The treaty ceiling is informational and never part of the cash-flow model.
  if (s.withholdingStatus === 'confirmed') return { amount: gross * 0.045, basis: 'cap' };
  return { amount: null, basis: 'open' };
}

function calculate(s) {
  const yearFraction = s.months / 12;
  const rates = contributionRates[s.year];
  const hoursPerDay = s.weekHours / 5;
  const hours = s.billable ?? (s.days * hoursPerDay * yearFraction);
  const exchange = s.currency === 'EUR' ? s.exchange : 1;
  const equivalentRate = s.rateUnit === 'day' ? (hoursPerDay > 0 ? s.rate / hoursPerDay : null) : s.rate;
  const revenue = equivalentRate == null ? null : hours * equivalentRate * exchange;
  const monthlyLiving = total([s.rent, s.health, s.food, s.travel, s.other]);
  const living = monthlyLiving * s.months;

  const baseSalary = s.salary * (s.salaryPeriod === 'month' ? s.payCount : 1);
  const salary = (baseSalary + s.bonus) * yearFraction;
  const payroll = wages(baseSalary + s.bonus, s.pk, s.otherPayroll, yearFraction, rates);
  const wageTax = s.wageTaxCHF == null ? pct(salary - payroll.total, s.wageTax) : s.wageTaxCHF * yearFraction;
  const housingSaving = Math.min(s.accommodation, s.rent);
  const benefits = (housingSaving + s.expenses) * s.months;
  const netWage = salary - payroll.total - wageTax;
  const employee = {
    volume: salary, deductions: payroll.total, payroll, tax: wageTax, netWage, benefits,
    withholding: withholdingEstimate(s, salary), net: netWage + benefits - living, setup: 0, running: 0,
  };

  const soleRunning = s.soleCosts + s.soleInsurance + s.soleAccounting;
  const soleCost = soleRunning * yearFraction + s.soleSetup;
  const soleRetirement = s.solePension * yearFraction;
  const fixedSocial = s.soleSocialCHF == null ? null : s.soleSocialCHF * yearFraction;
  const fixedSoleTax = s.soleTaxCHF == null ? null : s.soleTaxCHF * yearFraction;

  function soleAt(amount) {
    const profit = amount - soleCost;
    const social = fixedSocial ?? pct(profit, s.soleSocial);
    const tax = fixedSoleTax ?? pct(profit - social - soleRetirement, s.soleTax);
    return { profit, social, pension: soleRetirement, tax, net: profit - social - soleRetirement - tax - living };
  }
  const sole = {
    volume: revenue, setup: s.soleSetup, running: soleRunning,
    ...(revenue === null ? { net: null } : soleAt(revenue)),
  };

  const gRevenue = s.gRate == null ? revenue : s.gRate * hours;
  const gSalary = s.gSalary * yearFraction;
  const gPayroll = wages(s.gSalary, s.gPk, s.otherPayroll, yearFraction, rates);
  const employerCosts = pct(gSalary, s.gEmployer);
  const gProfit = gRevenue == null ? null : gRevenue - s.gCosts * yearFraction - s.gSetup - gSalary - employerCosts;
  const companyTax = gProfit == null ? null : s.gTaxCHF == null ? pct(gProfit, s.gTax) : s.gTaxCHF * yearFraction;
  const retainedBeforeDividend = gProfit == null ? null : gProfit - companyTax;
  const dividend = retainedBeforeDividend == null ? null : pct(retainedBeforeDividend, s.distribute);
  const gPersonalTax = dividend == null ? null : s.gPersonalCHF == null
    ? pct(gSalary - gPayroll.total, s.gPersonalTax) + pct(dividend, s.gDividendTax) : s.gPersonalCHF * yearFraction;
  const funding = retainedBeforeDividend == null ? null : Math.max(0, -retainedBeforeDividend);
  const gmbh = {
    volume: gRevenue, setup: s.gSetup, running: s.gCosts, capital: 20000, profit: gProfit,
    gSalary, employerCosts, deductions: gPayroll.total, companyTax, dividend, tax: gPersonalTax,
    retained: retainedBeforeDividend == null ? null : Math.max(0, retainedBeforeDividend - dividend),
    funding,
    net: dividend == null ? null : gSalary - gPayroll.total + dividend - gPersonalTax - funding - living,
  };

  // Business figures explain the project; only personal amounts enter the UG result.
  const ugPersonal = [s.ugWage, s.ugDividend, s.ugTax, s.ugSocial];
  const decomposed = ugPersonal.every(Number.isFinite) ? s.ugWage + s.ugDividend - s.ugTax - s.ugSocial : null;
  const ugBeforeLiving = s.ugNet ?? decomposed;
  const ug = {
    volume: s.ugRevenue, running: s.ugCosts == null ? null : s.ugCosts / yearFraction,
    companyTax: s.ugCorpTax, tax: s.ugTax, deductions: s.ugSocial, netWage: ugBeforeLiving,
    setup: null, net: ugBeforeLiving == null ? null : ugBeforeLiving - living,
  };

  const taxFactor = fixedSoleTax == null ? 1 - s.soleTax / 100 : 1;
  const socialFactor = fixedSocial == null ? 1 - s.soleSocial / 100 : 1;
  const target = employee.net + living + (fixedSoleTax ?? 0);
  const preTaxTarget = target <= 0 ? target : taxFactor > 0 ? target / taxFactor : Infinity;
  const profitTarget = preTaxTarget + soleRetirement + (fixedSocial ?? 0);
  const taxableProfit = profitTarget <= 0 ? profitTarget : socialFactor > 0 ? profitTarget / socialFactor : Infinity;
  const requiredRevenue = Math.max(0, soleCost + taxableProfit);
  const breakEven = hours > 0 && Number.isFinite(requiredRevenue)
    ? Math.ceil(requiredRevenue / (hours * exchange) * 100 - 1e-9) / 100 : null;

  return {
    models: [employee, sole, gmbh, ug], months: s.months, hours, hoursPerDay, monthlyLiving, living,
    housingSaving, breakEven, annualRevenueRequired: breakEven == null ? null : requiredRevenue / yearFraction,
  };
}
