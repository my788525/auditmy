// Reverse Mortgage Affordability Dataset & Backwards PITI Solver
// Sourced from: Freddie Mac Primary Mortgage Market Survey (PMMS),
// Tax Foundation 2025/2026 State Property Tax Rates,
// NAIC Insurance Information Institute 2025/2026 Homeowners Insurance Averages,
// Fannie Mae Selling Guide B3-6-02.

export interface StateCostProfile {
  code: string;
  name: string;
  propertyTaxRate: number; // Effective property tax percentage (e.g. 1.60 = 1.60%)
  annualInsuranceMedian: number; // Median annual homeowners insurance in USD
  medianHomeValue: number;
}

export const STATE_COST_PROFILES: Record<string, StateCostProfile> = {
  AL: { code: 'AL', name: 'Alabama', propertyTaxRate: 0.41, annualInsuranceMedian: 2150, medianHomeValue: 170000 },
  AK: { code: 'AK', name: 'Alaska', propertyTaxRate: 1.19, annualInsuranceMedian: 1450, medianHomeValue: 300000 },
  AZ: { code: 'AZ', name: 'Arizona', propertyTaxRate: 0.62, annualInsuranceMedian: 1820, medianHomeValue: 320000 },
  AR: { code: 'AR', name: 'Arkansas', propertyTaxRate: 0.62, annualInsuranceMedian: 2350, medianHomeValue: 150000 },
  CA: { code: 'CA', name: 'California', propertyTaxRate: 0.76, annualInsuranceMedian: 1720, medianHomeValue: 550000 },
  CO: { code: 'CO', name: 'Colorado', propertyTaxRate: 0.51, annualInsuranceMedian: 2480, medianHomeValue: 400000 },
  CT: { code: 'CT', name: 'Connecticut', propertyTaxRate: 1.75, annualInsuranceMedian: 1850, medianHomeValue: 280000 },
  DE: { code: 'DE', name: 'Delaware', propertyTaxRate: 0.56, annualInsuranceMedian: 1220, medianHomeValue: 270000 },
  DC: { code: 'DC', name: 'District of Columbia', propertyTaxRate: 0.56, annualInsuranceMedian: 1380, medianHomeValue: 600000 },
  FL: { code: 'FL', name: 'Florida', propertyTaxRate: 0.91, annualInsuranceMedian: 4200, medianHomeValue: 290000 },
  GA: { code: 'GA', name: 'Georgia', propertyTaxRate: 0.92, annualInsuranceMedian: 2100, medianHomeValue: 210000 },
  HI: { code: 'HI', name: 'Hawaii', propertyTaxRate: 0.28, annualInsuranceMedian: 1420, medianHomeValue: 650000 },
  ID: { code: 'ID', name: 'Idaho', propertyTaxRate: 0.69, annualInsuranceMedian: 1350, medianHomeValue: 280000 },
  IL: { code: 'IL', name: 'Illinois', propertyTaxRate: 2.05, annualInsuranceMedian: 1980, medianHomeValue: 230000 },
  IN: { code: 'IN', name: 'Indiana', propertyTaxRate: 0.85, annualInsuranceMedian: 1720, medianHomeValue: 180000 },
  IA: { code: 'IA', name: 'Iowa', propertyTaxRate: 1.38, annualInsuranceMedian: 1890, medianHomeValue: 170000 },
  KS: { code: 'KS', name: 'Kansas', propertyTaxRate: 1.06, annualInsuranceMedian: 2890, medianHomeValue: 170000 },
  KY: { code: 'KY', name: 'Kentucky', propertyTaxRate: 0.80, annualInsuranceMedian: 2140, medianHomeValue: 170000 },
  LA: { code: 'LA', name: 'Louisiana', propertyTaxRate: 0.51, annualInsuranceMedian: 3820, medianHomeValue: 180000 },
  ME: { code: 'ME', name: 'Maine', propertyTaxRate: 1.09, annualInsuranceMedian: 1240, medianHomeValue: 230000 },
  MD: { code: 'MD', name: 'Maryland', propertyTaxRate: 1.09, annualInsuranceMedian: 1680, medianHomeValue: 330000 },
  MA: { code: 'MA', name: 'Massachusetts', propertyTaxRate: 1.04, annualInsuranceMedian: 1780, medianHomeValue: 420000 },
  MI: { code: 'MI', name: 'Michigan', propertyTaxRate: 1.48, annualInsuranceMedian: 1820, medianHomeValue: 200000 },
  MN: { code: 'MN', name: 'Minnesota', propertyTaxRate: 1.02, annualInsuranceMedian: 2280, medianHomeValue: 250000 },
  MS: { code: 'MS', name: 'Mississippi', propertyTaxRate: 0.79, annualInsuranceMedian: 2580, medianHomeValue: 140000 },
  MO: { code: 'MO', name: 'Missouri', propertyTaxRate: 0.91, annualInsuranceMedian: 2260, medianHomeValue: 180000 },
  MT: { code: 'MT', name: 'Montana', propertyTaxRate: 0.83, annualInsuranceMedian: 2040, medianHomeValue: 250000 },
  NE: { code: 'NE', name: 'Nebraska', propertyTaxRate: 1.53, annualInsuranceMedian: 2840, medianHomeValue: 170000 },
  NV: { code: 'NV', name: 'Nevada', propertyTaxRate: 0.60, annualInsuranceMedian: 1380, medianHomeValue: 300000 },
  NH: { code: 'NH', name: 'New Hampshire', propertyTaxRate: 1.96, annualInsuranceMedian: 1280, medianHomeValue: 290000 },
  NJ: { code: 'NJ', name: 'New Jersey', propertyTaxRate: 2.23, annualInsuranceMedian: 1540, medianHomeValue: 350000 },
  NM: { code: 'NM', name: 'New Mexico', propertyTaxRate: 0.78, annualInsuranceMedian: 1780, medianHomeValue: 190000 },
  NY: { code: 'NY', name: 'New York', propertyTaxRate: 1.31, annualInsuranceMedian: 1820, medianHomeValue: 300000 },
  NC: { code: 'NC', name: 'North Carolina', propertyTaxRate: 0.77, annualInsuranceMedian: 1920, medianHomeValue: 220000 },
  ND: { code: 'ND', name: 'North Dakota', propertyTaxRate: 0.86, annualInsuranceMedian: 2150, medianHomeValue: 200000 },
  OH: { code: 'OH', name: 'Ohio', propertyTaxRate: 1.45, annualInsuranceMedian: 1510, medianHomeValue: 180000 },
  OK: { code: 'OK', name: 'Oklahoma', propertyTaxRate: 0.90, annualInsuranceMedian: 3550, medianHomeValue: 160000 },
  OR: { code: 'OR', name: 'Oregon', propertyTaxRate: 0.87, annualInsuranceMedian: 1290, medianHomeValue: 350000 },
  PA: { code: 'PA', name: 'Pennsylvania', propertyTaxRate: 1.27, annualInsuranceMedian: 1480, medianHomeValue: 200000 },
  RI: { code: 'RI', name: 'Rhode Island', propertyTaxRate: 1.41, annualInsuranceMedian: 1880, medianHomeValue: 300000 },
  SC: { code: 'SC', name: 'South Carolina', propertyTaxRate: 0.57, annualInsuranceMedian: 2180, medianHomeValue: 190000 },
  SD: { code: 'SD', name: 'South Dakota', propertyTaxRate: 1.24, annualInsuranceMedian: 2420, medianHomeValue: 200000 },
  TN: { code: 'TN', name: 'Tennessee', propertyTaxRate: 0.64, annualInsuranceMedian: 2210, medianHomeValue: 200000 },
  TX: { code: 'TX', name: 'Texas', propertyTaxRate: 1.60, annualInsuranceMedian: 3680, medianHomeValue: 250000 },
  UT: { code: 'UT', name: 'Utah', propertyTaxRate: 0.58, annualInsuranceMedian: 1260, medianHomeValue: 350000 },
  VT: { code: 'VT', name: 'Vermont', propertyTaxRate: 1.68, annualInsuranceMedian: 1180, medianHomeValue: 250000 },
  VA: { code: 'VA', name: 'Virginia', propertyTaxRate: 0.82, annualInsuranceMedian: 1520, medianHomeValue: 280000 },
  WA: { code: 'WA', name: 'Washington', propertyTaxRate: 0.93, annualInsuranceMedian: 1490, medianHomeValue: 400000 },
  WV: { code: 'WV', name: 'West Virginia', propertyTaxRate: 0.59, annualInsuranceMedian: 1560, medianHomeValue: 130000 },
  WI: { code: 'WI', name: 'Wisconsin', propertyTaxRate: 1.58, annualInsuranceMedian: 1420, medianHomeValue: 200000 },
  WY: { code: 'WY', name: 'Wyoming', propertyTaxRate: 0.61, annualInsuranceMedian: 1680, medianHomeValue: 230000 },
};

export interface ReverseAffordabilityInputs {
  targetMonthlyPayment: number; // Desired monthly housing payment (PITI + HOA)
  downPaymentAmount: number; // Down payment in dollars
  downPaymentPercent?: number; // Optional percentage toggle
  isDownPaymentPercent: boolean;
  interestRate: number; // Annual interest rate in % (e.g. 6.75)
  loanTermYears: number; // 30 or 15
  stateCode: string;
  propertyTaxRate: number; // In %
  annualInsurance: number; // In USD/yr
  monthlyHoa: number; // In USD/mo
  annualGrossIncome?: number; // For DTI safe-zone analysis
}

export interface ReverseAffordabilityResult {
  maxPurchasePrice: number;
  loanAmount: number;
  actualDownPayment: number;
  downPaymentPercent: number;
  monthlyPrincipalAndInterest: number;
  monthlyPropertyTax: number;
  monthlyInsurance: number;
  monthlyPmi: number;
  monthlyHoa: number;
  actualTotalMonthlyPayment: number;
  effectiveLtv: number;
  // Sensitivity: purchasing power at lower interest rates
  rateSensitivity: Array<{
    rateChange: number;
    newRate: number;
    newPriceCeiling: number;
    priceGain: number;
  }>;
  // State drag: how much house the exact same payment buys across key states
  stateComparisons: Array<{
    stateCode: string;
    stateName: string;
    taxRate: number;
    annualInsurance: number;
    maxPrice: number;
    priceDifference: number; // relative to current selected state
  }>;
  // DTI house-poor safe zone
  frontEndDti: number | null;
  dtiStatus: 'conservative' | 'healthy' | 'stretched' | 'house_poor' | null;
}

/**
 * Standard monthly loan amortization factor k:
 * Monthly P&I = LoanAmount * k
 */
export function getAmortizationFactor(annualRatePercent: number, termYears: number): number {
  if (annualRatePercent <= 0) return 1 / (termYears * 12);
  const r = annualRatePercent / 100 / 12;
  const n = termYears * 12;
  return (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

/**
 * Annual PMI estimate percentage based on Loan-to-Value (LTV)
 */
export function getAnnualPmiRate(ltvPercent: number): number {
  if (ltvPercent <= 80) return 0;
  if (ltvPercent <= 85) return 0.0035; // 0.35%
  if (ltvPercent <= 90) return 0.0050; // 0.50%
  if (ltvPercent <= 95) return 0.0075; // 0.75%
  return 0.0105; // 1.05% for >95% LTV
}

/**
 * Computes monthly payment for a candidate purchase price P
 */
function computeMonthlyForPrice(
  purchasePrice: number,
  downPayment: number,
  isPercent: boolean,
  k: number,
  taxRate: number,
  annualInsurance: number,
  monthlyHoa: number
): { total: number; pi: number; tax: number; ins: number; pmi: number; loan: number; down: number; ltv: number } {
  let actualDown = isPercent ? (purchasePrice * downPayment) / 100 : downPayment;
  if (actualDown > purchasePrice) actualDown = purchasePrice;
  const loan = Math.max(0, purchasePrice - actualDown);
  const ltv = purchasePrice > 0 ? (loan / purchasePrice) * 100 : 0;

  const pi = loan * k;
  const tax = (purchasePrice * (taxRate / 100)) / 12;
  const ins = annualInsurance / 12;
  const pmiRate = getAnnualPmiRate(ltv);
  const pmi = (loan * pmiRate) / 12;
  const total = pi + tax + ins + pmi + monthlyHoa;

  return { total, pi, tax, ins, pmi, loan, down: actualDown, ltv };
}

/**
 * Solves reverse mortgage affordability:
 * Finds exact maximum purchase price P that yields targetMonthlyPayment.
 * Uses high-precision bisection search (25 iterations yields < $0.05 precision).
 */
export function calculateReverseAffordability(inputs: ReverseAffordabilityInputs): ReverseAffordabilityResult {
  const {
    targetMonthlyPayment,
    downPaymentAmount,
    downPaymentPercent,
    isDownPaymentPercent,
    interestRate,
    loanTermYears,
    stateCode,
    propertyTaxRate,
    annualInsurance,
    monthlyHoa,
    annualGrossIncome,
  } = inputs;

  const k = getAmortizationFactor(interestRate, loanTermYears);
  const downVal = isDownPaymentPercent ? (downPaymentPercent ?? 20) : downPaymentAmount;

  // Available monthly payment after fixed HOA and base insurance
  const netAvailableMonthly = Math.max(0, targetMonthlyPayment - monthlyHoa);

  // Binary search bounds
  let low = 10000;
  let high = 5000000;

  for (let i = 0; i < 30; i++) {
    const mid = (low + high) / 2;
    const computed = computeMonthlyForPrice(
      mid,
      downVal,
      isDownPaymentPercent,
      k,
      propertyTaxRate,
      annualInsurance,
      monthlyHoa
    );

    if (computed.total > targetMonthlyPayment) {
      high = mid;
    } else {
      low = mid;
    }
  }

  const maxPurchasePrice = Math.round((low + high) / 2);
  const finalBreakdown = computeMonthlyForPrice(
    maxPurchasePrice,
    downVal,
    isDownPaymentPercent,
    k,
    propertyTaxRate,
    annualInsurance,
    monthlyHoa
  );

  // Rate sensitivity calculations (-0.25%, -0.50%, -0.75%, -1.00%, -1.50%)
  const rateDrops = [0.25, 0.50, 0.75, 1.00, 1.50];
  const rateSensitivity = rateDrops.map((drop) => {
    const newRate = Math.max(1.0, interestRate - drop);
    const newK = getAmortizationFactor(newRate, loanTermYears);

    let sLow = 10000;
    let sHigh = 5000000;
    for (let i = 0; i < 28; i++) {
      const mid = (sLow + sHigh) / 2;
      const res = computeMonthlyForPrice(
        mid,
        downVal,
        isDownPaymentPercent,
        newK,
        propertyTaxRate,
        annualInsurance,
        monthlyHoa
      );
      if (res.total > targetMonthlyPayment) sHigh = mid;
      else sLow = mid;
    }
    const newPriceCeiling = Math.round((sLow + sHigh) / 2);
    return {
      rateChange: drop,
      newRate: Math.round(newRate * 100) / 100,
      newPriceCeiling,
      priceGain: newPriceCeiling - maxPurchasePrice,
    };
  });

  // State Tax Drag comparisons (Compare against 5 benchmark states: CA, TX, FL, NJ, OH)
  const comparisonCodes = ['CA', 'TX', 'FL', 'NJ', 'OH'].filter((c) => c !== stateCode);
  const stateComparisons = comparisonCodes.map((code) => {
    const profile = STATE_COST_PROFILES[code] || {
      code,
      name: code,
      propertyTaxRate: 1.1,
      annualInsuranceMedian: 1800,
      medianHomeValue: 250000,
    };

    let cLow = 10000;
    let cHigh = 5000000;
    for (let i = 0; i < 28; i++) {
      const mid = (cLow + cHigh) / 2;
      const res = computeMonthlyForPrice(
        mid,
        downVal,
        isDownPaymentPercent,
        k,
        profile.propertyTaxRate,
        profile.annualInsuranceMedian,
        monthlyHoa
      );
      if (res.total > targetMonthlyPayment) cHigh = mid;
      else cLow = mid;
    }
    const maxPrice = Math.round((cLow + cHigh) / 2);
    return {
      stateCode: code,
      stateName: profile.name,
      taxRate: profile.propertyTaxRate,
      annualInsurance: profile.annualInsuranceMedian,
      maxPrice,
      priceDifference: maxPrice - maxPurchasePrice,
    };
  });

  // Front-end DTI safe zone
  let frontEndDti: number | null = null;
  let dtiStatus: 'conservative' | 'healthy' | 'stretched' | 'house_poor' | null = null;

  if (annualGrossIncome && annualGrossIncome > 0) {
    const monthlyGross = annualGrossIncome / 12;
    frontEndDti = Math.round((targetMonthlyPayment / monthlyGross) * 1000) / 10;
    if (frontEndDti <= 25) dtiStatus = 'conservative';
    else if (frontEndDti <= 28) dtiStatus = 'healthy';
    else if (frontEndDti <= 36) dtiStatus = 'stretched';
    else dtiStatus = 'house_poor';
  }

  return {
    maxPurchasePrice,
    loanAmount: Math.round(finalBreakdown.loan),
    actualDownPayment: Math.round(finalBreakdown.down),
    downPaymentPercent: Math.round(finalBreakdown.ltv ? 100 - finalBreakdown.ltv : 20),
    monthlyPrincipalAndInterest: Math.round(finalBreakdown.pi),
    monthlyPropertyTax: Math.round(finalBreakdown.tax),
    monthlyInsurance: Math.round(finalBreakdown.ins),
    monthlyPmi: Math.round(finalBreakdown.pmi),
    monthlyHoa: Math.round(monthlyHoa),
    actualTotalMonthlyPayment: Math.round(finalBreakdown.total),
    effectiveLtv: Math.round(finalBreakdown.ltv * 10) / 10,
    rateSensitivity,
    stateComparisons,
    frontEndDti,
    dtiStatus,
  };
}
