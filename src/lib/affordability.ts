// Affordability model used by the live calculators (present-value-of-annuity
// approach based on the 28/36 rule). Solves P&I + property tax + insurance + PMI
// simultaneously so total monthly PITI + PMI equals maxMonthlyPayment.

export interface AffordabilityInput {
  income: number;
  monthlyDebt?: number;
  downPayment?: number;
  annualRate?: number;
  years?: number;
  taxRate?: number; // property tax rate %, used by /tools/affordability-calculator
  insuranceRate?: number; // annual homeowners insurance % of home value (default 0.5%)
  pmiRate?: number; // annual PMI % of loan amount when LTV > 80% (default 0.5%)
  monthlyHoa?: number; // monthly HOA fee ($)
}

export interface AffordabilityResult {
  maxMonthlyPayment: number;
  maxLoanAmount: number;
  maxHomePrice: number;
  frontEndRatio: number;
  backEndRatio: number;
  principalInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyPMI: number;
  minBudget?: number;
}

export function calculateAffordabilitySimple(input: AffordabilityInput): AffordabilityResult {
  const income = Math.max(0, Number.isFinite(input.income) ? input.income : 0);
  const monthlyDebt = Math.max(
    0,
    Number.isFinite(input.monthlyDebt ?? 0) ? (input.monthlyDebt ?? 0) : 0
  );
  const downPayment = Math.max(
    0,
    Number.isFinite(input.downPayment ?? 0) ? (input.downPayment ?? 0) : 0
  );
  const annualRate = Math.max(
    0,
    Number.isFinite(input.annualRate ?? 7) ? (input.annualRate ?? 7) : 7
  );
  const years = Math.max(
    1,
    Number.isFinite(input.years ?? 30) ? (input.years ?? 30) : 30
  );
  const taxRate = Math.max(
    0,
    Number.isFinite(input.taxRate ?? 1.2) ? (input.taxRate ?? 1.2) : 1.2
  );
  const insuranceRate = Math.max(
    0,
    Number.isFinite(input.insuranceRate ?? 0.5) ? (input.insuranceRate ?? 0.5) : 0.5
  );
  const pmiRate = Math.max(
    0,
    Number.isFinite(input.pmiRate ?? 0.5) ? (input.pmiRate ?? 0.5) : 0.5
  );
  const monthlyHoa = Math.max(
    0,
    Number.isFinite(input.monthlyHoa ?? 0) ? (input.monthlyHoa ?? 0) : 0
  );

  const monthlyIncome = income / 12;
  const maxMonthlyPaymentFront = monthlyIncome * 0.28;
  const maxMonthlyPaymentBack = monthlyIncome * 0.36 - monthlyDebt;
  const budgetCap = Math.max(
    0,
    Math.min(maxMonthlyPaymentFront, maxMonthlyPaymentBack) - monthlyHoa
  );

  // Zero-income or zero-headroom guard
  if (monthlyIncome <= 0 || budgetCap <= 0) {
    return {
      maxMonthlyPayment: 0,
      maxLoanAmount: 0,
      maxHomePrice: 0,
      frontEndRatio: 0,
      backEndRatio: monthlyIncome > 0 ? monthlyDebt / monthlyIncome : 0,
      principalInterest: 0,
      monthlyTax: 0,
      monthlyInsurance: 0,
      monthlyPMI: 0,
      minBudget: 0,
    };
  }

  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = years * 12;

  // Monthly P&I per $1 of principal (guarded for 0% interest rate)
  const piFactor =
    monthlyRate === 0
      ? 1 / totalPayments
      : (monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1);

  const taxFactor = taxRate / 100 / 12;
  const insFactor = insuranceRate / 100 / 12;
  const pmiFactor = pmiRate / 100 / 12;
  const escrowFactor = taxFactor + insFactor;

  let maxLoanAmount = 0;
  let maxHomePrice = 0;
  let pmiRequired = false;

  const minCarryOnDown = downPayment * escrowFactor;

  if (budgetCap <= minCarryOnDown) {
    // Budget cannot even cover escrow carrying cost on downPayment alone
    maxLoanAmount = 0;
    maxHomePrice = escrowFactor > 0 ? budgetCap / escrowFactor : downPayment;
    pmiRequired = false;
  } else {
    // First test no-PMI regime: loan <= 4 * downPayment (>= 20% down)
    const loanNoPmi = (budgetCap - minCarryOnDown) / (piFactor + escrowFactor);
    if (loanNoPmi <= 4 * downPayment) {
      maxLoanAmount = loanNoPmi;
      maxHomePrice = maxLoanAmount + downPayment;
      pmiRequired = false;
    } else {
      // Solve with PMI included in the monthly budget: loan > 4 * downPayment (< 20% down)
      const loanWithPmi =
        (budgetCap - minCarryOnDown) / (piFactor + escrowFactor + pmiFactor);
      if (loanWithPmi > 4 * downPayment) {
        maxLoanAmount = loanWithPmi;
        maxHomePrice = maxLoanAmount + downPayment;
        pmiRequired = true;
      } else {
        // Notch edge case: capped at 80% LTV (20% down) so PMI does not push over budget
        maxLoanAmount = 4 * downPayment;
        maxHomePrice = 5 * downPayment;
        pmiRequired = false;
      }
    }
  }

  const principalInterest = maxLoanAmount * piFactor;
  const monthlyTax = maxHomePrice * taxFactor;
  const monthlyInsurance = maxHomePrice * insFactor;
  const monthlyPMI = pmiRequired ? maxLoanAmount * pmiFactor : 0;
  const actualPayment =
    principalInterest + monthlyTax + monthlyInsurance + monthlyPMI + monthlyHoa;

  return {
    maxMonthlyPayment: actualPayment,
    maxLoanAmount,
    maxHomePrice,
    frontEndRatio: actualPayment / monthlyIncome,
    backEndRatio: (actualPayment + monthlyDebt) / monthlyIncome,
    principalInterest,
    monthlyTax,
    monthlyInsurance,
    monthlyPMI,
    minBudget: maxHomePrice * 0.8,
  };
}
