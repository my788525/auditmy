// Rent vs Buy year-by-year model. Ported verbatim from the inline script in
// rent-vs-buy-calculator.astro to preserve current on-site behavior.

import { calculateMonthlyPayment } from './mortgage';

export interface RentVsBuyInput {
  monthlyRent: number;
  rentIncrease: number; // %
  homePrice: number;
  downPayment: number;
  annualRate: number; // %
  years: number;
  taxRate: number; // %
  annualInsurance: number;
  appreciation: number; // %
}

export interface RentVsBuyYearRow {
  year: number;
  cumulativeRent: number;
  cumulativeBuy: number;
  difference: number;
}

export interface RentVsBuyResult {
  comparisonData: RentVsBuyYearRow[];
  totalRentCost: number;
  totalBuyCost: number;
  finalEquity: number;
  savings: number;
  breakEvenYears: number | string;
}

export function calculateRentVsBuy(input: RentVsBuyInput): RentVsBuyResult {
  const {
    monthlyRent,
    rentIncrease = 3,
    homePrice,
    downPayment,
    annualRate = 7,
    years = 10,
    taxRate = 1.2,
    annualInsurance = 2000,
    appreciation = 3,
  } = input;

  const loanAmount = Math.max(0, homePrice - downPayment);
  const safeRate = Math.max(0, annualRate);
  const monthlyRate = safeRate / 100 / 12;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, safeRate, 30);

  let cumulativeRent = 0;
  let cumulativeBuy = 0;
  let currentRent = monthlyRent;
  let currentHomeValue = homePrice;
  let remainingPrincipal = loanAmount;

  const comparisonData: RentVsBuyYearRow[] = [];

  for (let year = 1; year <= years; year++) {
    for (let month = 1; month <= 12; month++) {
      cumulativeRent += currentRent;

      const interestPayment = remainingPrincipal * monthlyRate;
      const principalPayment = monthlyPayment - interestPayment;
      remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment);

      cumulativeBuy += monthlyPayment;
    }

    const annualTax = (currentHomeValue * taxRate) / 100;
    cumulativeBuy += annualTax + annualInsurance;

    currentRent *= 1 + rentIncrease / 100;
    currentHomeValue *= 1 + appreciation / 100;

    comparisonData.push({
      year,
      cumulativeRent,
      cumulativeBuy,
      difference: cumulativeBuy - cumulativeRent,
    });
  }

  const sellingCosts = currentHomeValue * 0.06;
  const finalEquity = currentHomeValue - remainingPrincipal - sellingCosts;
  const totalRentCost = cumulativeRent;
  const totalBuyCost = cumulativeBuy - finalEquity;
  const savings = totalRentCost - totalBuyCost;

  let breakEvenYears: number | string = 'N/A';
  for (const data of comparisonData) {
    if (data.difference <= 0) {
      breakEvenYears = data.year;
      break;
    }
  }
  if (breakEvenYears === 'N/A' && comparisonData.length > 1) {
    const lastDiff = comparisonData[comparisonData.length - 1].difference;
    const prevDiff = comparisonData[comparisonData.length - 2].difference;
    if (prevDiff > lastDiff && lastDiff - prevDiff < 0) {
      breakEvenYears = years + lastDiff / (lastDiff - prevDiff);
    }
  }

  return {
    comparisonData,
    totalRentCost,
    totalBuyCost,
    finalEquity,
    savings,
    breakEvenYears,
  };
}

// Reference export to keep the import used if calculateMonthlyPayment is needed
// by external consumers of this module.
export { calculateMonthlyPayment };
