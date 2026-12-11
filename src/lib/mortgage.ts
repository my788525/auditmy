// Faithful TypeScript port of src/lib/mortgage.js.
// Preserves the original US mortgage amortization formulas, PMI 78%/80% rules,
// and property tax logic. Formatters are re-exported so the public API is unchanged.

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  pmi: number;
  propertyTax: number;
  remainingPrincipal: number;
}

export interface AmortizationResult {
  schedule: AmortizationRow[];
  totalPayment: number;
  totalPrincipal: number;
  totalInterest: number;
  totalPMI: number;
  totalPropertyTax: number;
  monthlyPayment: number;
  monthlyPMI: number;
  monthlyPropertyTax: number;
  totalMonthlyPayment: number;
  pmiAutoCancelThreshold: number;
  pmiRequestCancelThreshold: number;
}

export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  years: number
): number {
  if (principal <= 0 || annualRate < 0 || years <= 0) return 0;

  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = years * 12;

  if (monthlyRate === 0) {
    return principal / totalPayments;
  }

  const payment =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
    (Math.pow(1 + monthlyRate, totalPayments) - 1);

  return payment;
}

export function calculateAmortizationSchedule(
  principal: number,
  annualRate: number,
  years: number,
  homeValue = 0,
  propertyTax = 0,
  pmiRate = 0.5
): AmortizationResult {
  const schedule: AmortizationRow[] = [];
  if (principal <= 0 || annualRate < 0 || years <= 0) {
    return {
      schedule,
      totalPayment: 0,
      totalPrincipal: 0,
      totalInterest: 0,
      totalPMI: 0,
      totalPropertyTax: 0,
      monthlyPayment: 0,
      monthlyPMI: 0,
      monthlyPropertyTax: 0,
      totalMonthlyPayment: 0,
      pmiAutoCancelThreshold: 0,
      pmiRequestCancelThreshold: 0,
    };
  }
  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = years * 12;
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, years);

  let remainingPrincipal = principal;
  let totalInterest = 0;
  let totalPrincipal = 0;
  let totalPMI = 0;

  const monthlyPropertyTax = Math.max(0, propertyTax) / 12;
  const originalHomeValue = homeValue > 0 ? homeValue : principal;
  const pmiAutoCancelThreshold = originalHomeValue * 0.78;
  const pmiRequestCancelThreshold = originalHomeValue * 0.8;

  let pmiRequired = principal > originalHomeValue * 0.8;
  const initialMonthlyPMI = pmiRequired ? (principal * Math.max(0, pmiRate)) / 100 / 12 : 0;
  let monthlyPMI = initialMonthlyPMI;

  for (let i = 1; i <= totalPayments; i++) {
    const interestPayment = remainingPrincipal * monthlyRate;
    const principalPayment = Math.min(remainingPrincipal, monthlyPayment - interestPayment);
    remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment);

    if (pmiRequired && remainingPrincipal <= pmiAutoCancelThreshold) {
      pmiRequired = false;
      monthlyPMI = 0;
    }

    totalInterest += interestPayment;
    totalPrincipal += principalPayment;
    totalPMI += monthlyPMI;

    const totalMonthlyPayment = monthlyPayment + monthlyPropertyTax + monthlyPMI;

    schedule.push({
      month: i,
      payment: totalMonthlyPayment,
      principal: principalPayment,
      interest: interestPayment,
      pmi: monthlyPMI,
      propertyTax: monthlyPropertyTax,
      remainingPrincipal,
    });
  }

  const finalTotalMonthlyPayment =
    monthlyPayment + monthlyPropertyTax + initialMonthlyPMI;

  return {
    schedule,
    totalPayment: schedule.reduce((sum, p) => sum + p.payment, 0),
    totalPrincipal,
    totalInterest,
    totalPMI,
    totalPropertyTax: monthlyPropertyTax * totalPayments,
    monthlyPayment,
    monthlyPMI: initialMonthlyPMI,
    monthlyPropertyTax,
    totalMonthlyPayment: finalTotalMonthlyPayment,
    pmiAutoCancelThreshold,
    pmiRequestCancelThreshold,
  };
}

export interface PmiResult {
  ltv: number;
  pmiRequired: boolean;
  monthlyPMI: number;
  annualPMI: number;
  autoCancelThreshold: number;
  requestCancelThreshold: number;
}

export function calculatePMI(
  principal: number,
  homeValue: number,
  pmiRate = 0.5
): PmiResult {
  const originalHomeValue = homeValue > 0 ? homeValue : principal;
  if (principal <= 0 || originalHomeValue <= 0) {
    return {
      ltv: 0,
      pmiRequired: false,
      monthlyPMI: 0,
      annualPMI: 0,
      autoCancelThreshold: 0,
      requestCancelThreshold: 0,
    };
  }
  const ltv = (principal / originalHomeValue) * 100;
  const pmiRequired = ltv > 80;
  const monthlyPMI = pmiRequired ? (principal * Math.max(0, pmiRate)) / 100 / 12 : 0;

  return {
    ltv,
    pmiRequired,
    monthlyPMI,
    annualPMI: monthlyPMI * 12,
    autoCancelThreshold: originalHomeValue * 0.78,
    requestCancelThreshold: originalHomeValue * 0.8,
  };
}

export interface PropertyTaxResult {
  annualTax: number;
  monthlyTax: number;
  taxRate: number;
}

export function calculatePropertyTax(
  homeValue: number,
  taxRate = 1.2
): PropertyTaxResult {
  const annualTax = (homeValue * taxRate) / 100;
  const monthlyTax = annualTax / 12;

  return { annualTax, monthlyTax, taxRate };
}

export function calculateTotalInterest(
  principal: number,
  annualRate: number,
  years: number
): number {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, years);
  return monthlyPayment * years * 12 - principal;
}

export function formatCurrency(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
