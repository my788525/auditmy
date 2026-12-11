'use client';

import { useMemo, useState } from 'react';
import { Collapsible } from '../Collapsible';

function fmt0(n: number): string {
  if (!isFinite(n)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

export function RentVsBuyWidget() {
  const [rent, setRent] = useState(2000);
  const [price, setPrice] = useState(400000);
  const [years, setYears] = useState(10);

  const result = useMemo(() => {
    const downPayment = price * 0.2;
    const loanAmount = price - downPayment;
    const annualRate = 7;
    const rentIncrease = 3;
    const appreciation = 3;
    const closingCosts = price * 0.03;

    const monthlyRate = annualRate / 100 / 12;
    const totalPayments = years * 12;

    if (loanAmount <= 0 || annualRate <= 0 || years <= 0) {
      return { breakEven: 'N/A', savings: 0 };
    }

    const monthlyPayment =
      (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1);

    const totalMortgagePayments = monthlyPayment * totalPayments;
    const homeValue = price * Math.pow(1 + appreciation / 100, years);
    const remainingBalance =
      loanAmount * Math.pow(1 + monthlyRate, totalPayments) -
      (monthlyPayment * (Math.pow(1 + monthlyRate, totalPayments) - 1)) /
        monthlyRate;
    const equity = Math.max(0, homeValue - remainingBalance);
    const totalBuyCost = downPayment + totalMortgagePayments - equity + closingCosts;

    let totalRentCost = 0;
    for (let i = 0; i < years; i++) {
      totalRentCost += rent * 12 * Math.pow(1 + rentIncrease / 100, i);
    }

    const savings = totalRentCost - totalBuyCost;
    let breakEven = 'N/A';

    if (savings > 0) {
      let cumulativeRent = 0;
      let cumulativeBuy = closingCosts;
      let found = false;
      for (let year = 1; year <= years; year++) {
        cumulativeRent += rent * 12 * Math.pow(1 + rentIncrease / 100, year - 1);
        cumulativeBuy += monthlyPayment * 12;
        if (cumulativeRent >= cumulativeBuy) {
          breakEven = `~${year} years`;
          found = true;
          break;
        }
      }
      if (!found && years <= 30) breakEven = '> 30 years';
    } else {
      breakEven = 'Never';
    }

    return { breakEven, savings };
  }, [rent, price, years]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-border">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-secondary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-text">Rent vs Buy Calculator</h3>
          <p className="text-sm text-text-muted">Compare housing costs</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Monthly Rent</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
            <input
              type="number"
              value={rent}
              onChange={(e) => setRent(Number(e.target.value) || 0)}
              className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
              placeholder="2,000"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Home Price</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="w-full pl-8 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
                placeholder="400,000"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Holding Years</label>
            <input
              type="number"
              value={years}
              onChange={(e) => setYears(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-secondary/50 focus:border-secondary transition-all"
              placeholder="10"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-text-muted">Break-Even Point</span>
          <span className="text-2xl font-bold text-secondary">{result.breakEven}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-muted">Savings (Buy vs Rent)</span>
          <span className="text-text">
            {result.savings >= 0
              ? `+$${(result.savings / 1000).toFixed(0)}K`
              : `-$${(-result.savings / 1000).toFixed(0)}K`}
          </span>
        </div>
      </div>

      <a
        href="/rent-vs-buy-calculator/"
        className="mt-4 block w-full py-3 bg-secondary hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-center"
      >
        Compare Full Costs
      </a>

      <Collapsible title="Learn More About Rent vs Buy" accent="secondary">
        <p>
          Should you rent or buy a home? Our rent vs buy calculator compares the long-term costs of renting versus homeownership, helping you make a data-driven decision about your housing situation.
        </p>
        <p>
          Key considerations include monthly rent, home price, down payment, interest rates, property taxes, insurance, and expected home appreciation. The break-even point shows when buying becomes more cost-effective than renting.
        </p>
        <p>
          Factors like flexibility needs, market conditions, and personal financial goals play a significant role in the rent versus buy decision. Use this calculator to understand the financial implications of each choice.
        </p>
      </Collapsible>
    </div>
  );
}
