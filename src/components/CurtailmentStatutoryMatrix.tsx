'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';

interface StateCurtailmentRule {
  code: string;
  state: string;
  prepaymentRule: string;
  statute: string;
  pmiNoticeRule: string;
  notes: string;
}

const STATUTORY_DATA: StateCurtailmentRule[] = [
  {
    code: 'AL',
    state: 'Alabama',
    prepaymentRule: 'Allowed anytime; no penalty on residential conforming loans',
    statute: 'Ala. Code § 5-19-13',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 applies (80% request / 78% auto)',
    notes: 'Servicer must promptly credit extra funds when labeled Principal Only.',
  },
  {
    code: 'AK',
    state: 'Alaska',
    prepaymentRule: 'Prepayment penalty banned on standard residential mortgages',
    statute: 'Alaska Stat. § 45.45.010',
    pmiNoticeRule: 'HPA standard applies at 80% LTV',
    notes: 'Written directive prevents unapplied suspense allocation.',
  },
  {
    code: 'AZ',
    state: 'Arizona',
    prepaymentRule: 'Prepayment penalty permitted only if expressly stated; QM exempt',
    statute: 'A.R.S. § 44-1205',
    pmiNoticeRule: 'HPA standard (80% borrower request / 78% automatic)',
    notes: 'Prompt satisfaction recording required within 30 days under § 33-712.',
  },
  {
    code: 'AR',
    state: 'Arkansas',
    prepaymentRule: 'No prepayment penalty on residential loans after 36 months',
    statute: 'Ark. Code Ann. § 23-39-502',
    pmiNoticeRule: 'HPA 80% / 78% LTV thresholds',
    notes: 'CFPB 12 CFR § 1024.36 rules govern servicer response timelines.',
  },
  {
    code: 'CA',
    state: 'California',
    prepaymentRule: 'Max 6 mos interest on amount prepaid >20% within first 5 yrs only',
    statute: 'Cal. Civ. Code § 2954.9',
    pmiNoticeRule: 'Cal. Civ. Code § 2954.6 requires annual written disclosure of PMI rights',
    notes: 'Under § 2954.9, borrowers have absolute statutory right to prepay at any time.',
  },
  {
    code: 'CO',
    state: 'Colorado',
    prepaymentRule: 'Prepayment penalties restricted under UCCC consumer lending guidelines',
    statute: 'C.R.S. § 5-3-209',
    pmiNoticeRule: 'Federal HPA guidelines govern cancellation at 80% LTV',
    notes: 'Servicer must provide payoff statement within 10 days of request.',
  },
  {
    code: 'CT',
    state: 'Connecticut',
    prepaymentRule: 'No prepayment penalty permitted on prime first-lien residential mortgages',
    statute: 'Conn. Gen. Stat. § 36a-519',
    pmiNoticeRule: 'Conn. Gen. Stat. § 36a-726 requires prompt PMI termination',
    notes: 'Servicer prohibited from charging fees for processing curtailment checks.',
  },
  {
    code: 'DE',
    state: 'Delaware',
    prepaymentRule: 'Prepayment penalties prohibited on residential secondary & QM loans',
    statute: '5 Del. C. § 2234',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 standards apply',
    notes: 'Unapplied funds must be tracked in transparent monthly statements.',
  },
  {
    code: 'DC',
    state: 'District of Columbia',
    prepaymentRule: 'Prepayment penalty prohibited after 3 years; capped at 2 months interest',
    statute: 'D.C. Code § 28-3301(f)',
    pmiNoticeRule: 'Federal HPA cancellation at 80% LTV',
    notes: 'Strict consumer protections against predatory servicer fee deductions.',
  },
  {
    code: 'FL',
    state: 'Florida',
    prepaymentRule: 'Prepayment authorized at any time; no penalty on conforming mortgages',
    statute: 'Fla. Stat. § 687.0304',
    pmiNoticeRule: 'Federal HPA 80% LTV cancellation applies',
    notes: 'Fla. Stat. § 701.04 requires satisfaction release within 60 days of payoff.',
  },
  {
    code: 'GA',
    state: 'Georgia',
    prepaymentRule: 'Georgia Fair Lending Act (GRMA) restricts prepayment penalties to 24 mos',
    statute: 'O.C.G.A. § 7-1-1014',
    pmiNoticeRule: 'Federal HPA standards govern PMI elimination',
    notes: 'Servicer must credit curtailment on date payment is received.',
  },
  {
    code: 'HI',
    state: 'Hawaii',
    prepaymentRule: 'Prepayment penalties prohibited on residential consumer mortgage loans',
    statute: 'Haw. Rev. Stat. § 478-8',
    pmiNoticeRule: 'Federal HPA applies across all island county jurisdictions',
    notes: 'Strict enforcement of prompt crediting under RESPA Regulation X.',
  },
  {
    code: 'ID',
    state: 'Idaho',
    prepaymentRule: 'Allowed anytime without penalty unless contractually specified in non-QM',
    statute: 'Idaho Code § 28-43-301',
    pmiNoticeRule: 'Federal HPA 80% request / 78% automatic rules',
    notes: 'Curtailments reduce amortized interest effective the next calculation date.',
  },
  {
    code: 'IL',
    state: 'Illinois',
    prepaymentRule: 'Prepayment penalty strictly prohibited if note rate exceeds 8% APR',
    statute: '815 ILCS 205/4.1a',
    pmiNoticeRule: '765 ILCS 930/10 requires notice of cancellation rights',
    notes: 'Illinois law heavily protects homeowners making unscheduled curtailments.',
  },
  {
    code: 'IN',
    state: 'Indiana',
    prepaymentRule: 'Borrower may prepay in full or in part at any time without penalty',
    statute: 'Ind. Code § 24-4.5-3-209',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 standards apply',
    notes: 'No administrative charge may be levied for extra principal applications.',
  },
  {
    code: 'IA',
    state: 'Iowa',
    prepaymentRule: 'Prepayment penalty prohibited on residential 1-4 family dwellings',
    statute: 'Iowa Code § 535.9',
    pmiNoticeRule: 'Federal HPA standards apply',
    notes: 'One of the strongest statutory prepayment bans in the Midwest.',
  },
  {
    code: 'KS',
    state: 'Kansas',
    prepaymentRule: 'Prepayment allowed at any time without penalty on consumer home loans',
    statute: 'K.S.A. § 16a-3-209',
    pmiNoticeRule: 'Federal HPA cancellation benchmark',
    notes: 'Uniform Consumer Credit Code protects borrower rights to accelerate payoff.',
  },
  {
    code: 'KY',
    state: 'Kentucky',
    prepaymentRule: 'Prepayment penalty prohibited on residential loans with rate over 8%',
    statute: 'KRS § 360.010',
    pmiNoticeRule: 'Federal HPA 80% LTV notice',
    notes: 'Servicers must provide annual breakdown of principal versus interest.',
  },
  {
    code: 'LA',
    state: 'Louisiana',
    prepaymentRule: 'Prepayment penalty prohibited on primary consumer residential mortgages',
    statute: 'La. R.S. § 9:3532',
    pmiNoticeRule: 'Federal HPA guidelines apply',
    notes: 'Louisiana Civil Code requires prompt recordation of loan cancellation.',
  },
  {
    code: 'ME',
    state: 'Maine',
    prepaymentRule: 'Consumer credit code bans prepayment penalty on consumer home loans',
    statute: '9-A M.R.S. § 3-209',
    pmiNoticeRule: 'Federal HPA standards govern',
    notes: 'Maine Bureau of Consumer Credit Protection regulates loan servicers.',
  },
  {
    code: 'MD',
    state: 'Maryland',
    prepaymentRule: 'Prepayment penalty prohibited on residential consumer real estate mortgages',
    statute: 'Md. Code, Com. Law § 12-105',
    pmiNoticeRule: 'Md. Code, Fin. Inst. § 11-501 et seq. consumer disclosures',
    notes: 'Statute guarantees right to prepay unpaid principal balance in full or part.',
  },
  {
    code: 'MA',
    state: 'Massachusetts',
    prepaymentRule: 'Prepayment penalty barred after 36 months; strictly limited to 3 mos interest',
    statute: 'M.G.L. c. 183 § 56',
    pmiNoticeRule: 'M.G.L. c. 167F § 2 requires explicit notice of PMI termination',
    notes: 'Penalty prohibited entirely if loan is refinanced with a different lender.',
  },
  {
    code: 'MI',
    state: 'Michigan',
    prepaymentRule: 'Prepayment fee capped at 1% within first 3 years; $0 thereafter',
    statute: 'MCL § 438.31c',
    pmiNoticeRule: 'Federal HPA standards apply (80% LTV request / 78% automatic)',
    notes: 'Servicer must provide clear accounting of extra principal applied.',
  },
  {
    code: 'MN',
    state: 'Minnesota',
    prepaymentRule: 'Prepayment penalty prohibited on residential conventional mortgages',
    statute: 'Minn. Stat. § 47.20 subd. 5',
    pmiNoticeRule: 'Minn. Stat. § 47.207 mandates annual PMI rights notice',
    notes: 'Servicers violating prompt crediting subject to statutory penalties.',
  },
  {
    code: 'MS',
    state: 'Mississippi',
    prepaymentRule: 'Prepayment penalty banned after 5 years; tiered declining scale prior',
    statute: 'Miss. Code Ann. § 75-17-31',
    pmiNoticeRule: 'Federal HPA standards apply',
    notes: 'Conforming Fannie/Freddie loans remain 100% penalty-free.',
  },
  {
    code: 'MO',
    state: 'Missouri',
    prepaymentRule: 'Prepayment penalty capped at 2% within 5 years; prohibited thereafter',
    statute: 'Mo. Rev. Stat. § 408.036',
    pmiNoticeRule: 'Federal HPA cancellation standard',
    notes: 'Prompt crediting required under Missouri Division of Finance rules.',
  },
  {
    code: 'MT',
    state: 'Montana',
    prepaymentRule: 'Prepayment penalty allowed only if contractually stipulated; QM exempt',
    statute: 'Mont. Code Ann. § 31-1-106',
    pmiNoticeRule: 'Federal HPA 80% / 78% LTV thresholds',
    notes: 'Written letter prevents servicer from holding funds in suspense.',
  },
  {
    code: 'NE',
    state: 'Nebraska',
    prepaymentRule: 'Prepayment penalty prohibited on loans made by state-chartered lenders',
    statute: 'Neb. Rev. Stat. § 45-101.04',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 standards',
    notes: 'Extra principal payments immediately reduce total accrued interest.',
  },
  {
    code: 'NV',
    state: 'Nevada',
    prepaymentRule: 'Prepayment penalties restricted on home loans; prohibited on high-cost',
    statute: 'NRS § 598D.100',
    pmiNoticeRule: 'Federal HPA rules apply across Nevada mortgages',
    notes: 'Servicers must deliver prompt reconveyance upon final loan payoff.',
  },
  {
    code: 'NH',
    state: 'New Hampshire',
    prepaymentRule: 'Prepayment allowed at any time without fee unless explicitly agreed',
    statute: 'N.H. Rev. Stat. § 397-A:15',
    pmiNoticeRule: 'Federal HPA standards govern',
    notes: 'Consumer protection division audits servicer allocation of curtailments.',
  },
  {
    code: 'NJ',
    state: 'New Jersey',
    prepaymentRule: 'Prepayment penalties strictly prohibited on all residential mortgages',
    statute: 'N.J. Stat. § 46:10B-2',
    pmiNoticeRule: 'N.J. Stat. § 46:10B-8 mandates PMI disclosure',
    notes: 'One of the nation’s absolute bans on mortgage prepayment penalties.',
  },
  {
    code: 'NM',
    state: 'New Mexico',
    prepaymentRule: 'Prepayment penalty prohibited on residential home mortgages',
    statute: 'NMSA 1978 § 58-21A-5',
    pmiNoticeRule: 'Federal HPA cancellation rules',
    notes: 'New Mexico Home Loan Protection Act prohibits abusive servicer tactics.',
  },
  {
    code: 'NY',
    state: 'New York',
    prepaymentRule: 'Prepayment penalty barred after 1 year on residential mortgages',
    statute: 'N.Y. Banking Law § 6-l & Gen. Oblig. § 5-501',
    pmiNoticeRule: 'N.Y. Ins. Law § 6503 requires PMI termination at 75% LTV in certain loans',
    notes: 'New York law provides earlier PMI termination rights than federal baseline.',
  },
  {
    code: 'NC',
    state: 'North Carolina',
    prepaymentRule: 'Prepayment penalty prohibited on residential home loans under $150,000',
    statute: 'N.C. Gen. Stat. § 24-2.4',
    pmiNoticeRule: 'Federal HPA guidelines govern',
    notes: 'No fee permitted for partial principal curtailments on primary homes.',
  },
  {
    code: 'ND',
    state: 'North Dakota',
    prepaymentRule: 'Prepayment allowed at any time without penalty on residential loans',
    statute: 'N.D. Cent. Code § 47-14-11',
    pmiNoticeRule: 'Federal HPA standards apply',
    notes: 'North Dakota Century Code guarantees borrower early payoff privileges.',
  },
  {
    code: 'OH',
    state: 'Ohio',
    prepaymentRule: 'Prepayment penalty prohibited on residential loans under $75,000 threshold',
    statute: 'Ohio Rev. Code § 1343.011',
    pmiNoticeRule: 'Federal HPA 80% LTV cancellation applies',
    notes: 'Curtailment payments must be posted on transaction date under RESPA.',
  },
  {
    code: 'OK',
    state: 'Oklahoma',
    prepaymentRule: 'Prepayment allowed without penalty under Uniform Consumer Credit Code',
    statute: '14A O.S. § 3-209',
    pmiNoticeRule: 'Federal HPA benchmarks govern',
    notes: 'Servicer cannot penalize homeowner for paying down principal early.',
  },
  {
    code: 'OR',
    state: 'Oregon',
    prepaymentRule: 'Prepayment penalty banned on residential trust deeds and QM mortgages',
    statute: 'ORS § 86.150',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 standards apply',
    notes: 'Servicers must issue statement within 5 business days of payoff request.',
  },
  {
    code: 'PA',
    state: 'Pennsylvania',
    prepaymentRule: 'Prepayment penalty prohibited on residential mortgages under $312,000 baseline',
    statute: '41 P.S. § 405 (Act 6)',
    pmiNoticeRule: 'Federal HPA 80% / 78% rules apply',
    notes: 'Pennsylvania Act 6 provides strong homeowner protection against fees.',
  },
  {
    code: 'RI',
    state: 'Rhode Island',
    prepaymentRule: 'Prepayment penalty prohibited after 1 year on residential mortgages',
    statute: 'R.I. Gen. Laws § 34-23-5',
    pmiNoticeRule: 'Federal HPA guidelines apply',
    notes: 'Max penalty in year 1 limited to 2% of original balance.',
  },
  {
    code: 'SC',
    state: 'South Carolina',
    prepaymentRule: 'Prepayment penalty prohibited on consumer loans of $150,000 or less',
    statute: 'S.C. Code Ann. § 37-10-103',
    pmiNoticeRule: 'Federal HPA standards govern',
    notes: 'Borrowers have absolute right to prepay balance without extra charges.',
  },
  {
    code: 'SD',
    state: 'South Dakota',
    prepaymentRule: 'Prepayment permitted anytime; no penalty on conforming residential loans',
    statute: 'SDCL § 54-3-1.1',
    pmiNoticeRule: 'Federal HPA 80% request / 78% auto cancellation',
    notes: 'Written directive required for clear loan amortization re-benchmarking.',
  },
  {
    code: 'TN',
    state: 'Tennessee',
    prepaymentRule: 'Prepayment penalty permitted only if expressly contracted; prohibited on QM',
    statute: 'Tenn. Code Ann. § 47-14-108',
    pmiNoticeRule: 'Federal HPA cancellation rules',
    notes: 'Extra principal applied immediately reduces subsequent monthly interest.',
  },
  {
    code: 'TX',
    state: 'Texas',
    prepaymentRule: 'Prepayment penalty strictly unconstitutional on home equity & HELOC loans',
    statute: 'Tex. Const. art. XVI § 50(a)(6) & Tex. Fin. Code § 343.205',
    pmiNoticeRule: 'Tex. Ins. Code § 3502 requires annual PMI cancellation disclosures',
    notes: 'Texas Constitution provides extraordinary borrower protection against prepay fees.',
  },
  {
    code: 'UT',
    state: 'Utah',
    prepaymentRule: 'Prepayment allowed anytime without penalty on residential credit loans',
    statute: 'Utah Code Ann. § 70C-3-101',
    pmiNoticeRule: 'Federal HPA 80% / 78% thresholds govern',
    notes: 'Utah Consumer Credit Code prohibits prepayment charges on consumer credit.',
  },
  {
    code: 'VT',
    state: 'Vermont',
    prepaymentRule: 'Prepayment penalty prohibited on all residential 1-4 family dwellings',
    statute: '8 V.S.A. § 10404',
    pmiNoticeRule: 'Federal HPA standards apply',
    notes: 'Vermont law guarantees penalty-free prepayment across all lender types.',
  },
  {
    code: 'VA',
    state: 'Virginia',
    prepaymentRule: 'Prepayment penalty barred after 36 mos; capped at 1% only if contracted',
    statute: 'Va. Code § 6.2-422',
    pmiNoticeRule: 'Federal HPA 80% cancellation notice',
    notes: 'Servicer must accept and credit partial curtailment without surcharge.',
  },
  {
    code: 'WA',
    state: 'Washington',
    prepaymentRule: 'Prepayment restrictions strictly enforced; QM conforming loans exempt',
    statute: 'RCW § 19.144.020 & 31.04.102',
    pmiNoticeRule: 'Federal HPA 12 U.S.C. § 4901 standards apply',
    notes: 'Washington Consumer Loan Act protects borrower curtailment crediting.',
  },
  {
    code: 'WV',
    state: 'West Virginia',
    prepaymentRule: 'Prepayment penalty prohibited on residential consumer credit home loans',
    statute: 'W. Va. Code § 46A-3-110',
    pmiNoticeRule: 'Federal HPA guidelines apply',
    notes: 'West Virginia Consumer Credit and Protection Act bans penalty fees.',
  },
  {
    code: 'WI',
    state: 'Wisconsin',
    prepaymentRule: 'Prepayment penalty prohibited on first-lien residential 1-4 family loans',
    statute: 'Wis. Stat. § 138.052(2)(a)',
    pmiNoticeRule: 'Federal HPA cancellation standard',
    notes: 'Borrowers entitled to prepay in full or in part at any time without fee.',
  },
  {
    code: 'WY',
    state: 'Wyoming',
    prepaymentRule: 'Prepayment allowed without penalty under Uniform Consumer Credit Code',
    statute: 'Wyo. Stat. § 40-14-309',
    pmiNoticeRule: 'Federal HPA standards govern',
    notes: 'No penalty may be assessed against borrowers making curtailments.',
  },
];

export function CurtailmentStatutoryMatrix() {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedBadge, setCopiedBadge] = useState(false);

  const filtered = useMemo(() => {
    if (!searchTerm.trim()) return STATUTORY_DATA;
    const q = searchTerm.toLowerCase();
    return STATUTORY_DATA.filter(
      (item) =>
        item.state.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.statute.toLowerCase().includes(q) ||
        item.prepaymentRule.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  const badgeSnippet = `[![Curtailment Engine: CFPB 12 CFR § 1024.36](https://ratefig.com/badges/curtailment-cfpb-compliant.svg)](https://ratefig.com/principal-curtailment-calculator/)`;

  const copySnippet = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(badgeSnippet);
      setCopiedBadge(true);
      setTimeout(() => setCopiedBadge(false), 2500);
    }
  };

  return (
    <div className="mt-12 space-y-8">
      {/* 50-State Statutory Matrix */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              50-State Statutory Matrix (2026)
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Mortgage Prepayment Penalty Bans & Curtailment Rights by State
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Federal Dodd-Frank regulations (12 CFR § 1026.43(g)) ban prepayment penalties on Qualified Mortgages (QM). State statutes below govern non-QM caps, statutory prompt crediting rules, and PMI cancellation disclosures.
            </p>
          </div>
          <div className="sm:w-72">
            <input
              type="text"
              placeholder="Search state, code, or statute..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="min-w-full text-xs text-left divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-3 py-3 w-16">State</th>
                <th scope="col" className="px-4 py-3">Statutory Prepayment Rule</th>
                <th scope="col" className="px-4 py-3 w-48">Governing Legal Code</th>
                <th scope="col" className="px-4 py-3">PMI Notice / Statutory Benchmark</th>
                <th scope="col" className="px-4 py-3">Servicer Curtailment Directive</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((item) => (
                <tr key={item.code} className="hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                    <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs mr-1">
                      {item.code}
                    </span>
                    <span className="hidden sm:inline text-xs">{item.state}</span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 font-medium">{item.prepaymentRule}</td>
                  <td className="px-4 py-2.5 text-emerald-800 font-mono font-semibold whitespace-nowrap">
                    {item.statute}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{item.pmiNoticeRule}</td>
                  <td className="px-4 py-2.5 text-slate-500 text-[11px]">{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-3 italic">
          *Note: Conforming conventional mortgages backed by Fannie Mae and Freddie Mac, as well as government-insured FHA and VA loans, are protected by federal regulations prohibiting prepayment penalties nationwide.
        </p>
      </div>

      {/* Twin-Page Cluster Interlocking Card */}
      <div className="bg-gradient-to-br from-emerald-50 via-slate-50 to-emerald-100/50 rounded-xl p-6 sm:p-8 border border-emerald-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase tracking-wider">
            <span>📚</span> Statutory Deep-Dive Reference
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Mortgage Principal Curtailment Explained: 2026 Servicer Allocation Guide
          </h3>
          <p className="text-sm text-slate-700">
            Read our companion legal breakdown covering CFPB 12 CFR § 1024.36 Qualified Written Requests (QWR), Fannie Mae Servicing Guide C-1.1-01 unapplied suspense rules, and how to verify your servicer applied 100% of funds to balance reduction.
          </p>
        </div>
        <Link
          href="/blog/principal-curtailment-explained/"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow transition-all shrink-0"
        >
          Read Servicer Legal Guide &rarr;
        </Link>
      </div>

      {/* Embed Badge & Open Source MCP Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Open Source / MCP Repository Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-mono font-bold">
                MCP / PyPI Certified
              </span>
              <span className="text-xs text-slate-500">v1.0.0 Open Access</span>
            </div>
            <h4 className="font-bold text-slate-900 text-base mb-2">
              US Statutory Calculators Model Context Protocol
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Our curtailment algorithms and statutory prepayment matrix are exposed via the open-source <code className="text-emerald-700 font-mono">us-statutory-calc</code> PyPI engine and MCP server for autonomous LLM agents and legal-tech systems.
            </p>
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-slate-100 text-xs">
            <a
              href="https://github.com/my788525/us-statutory-calculators-mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 font-semibold hover:underline"
            >
              GitHub MCP Server &rarr;
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="https://github.com/my788525/us-statutory-benchmarks-2026"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 font-semibold hover:underline"
            >
              50-State Dataset &rarr;
            </a>
          </div>
        </div>

        {/* Embeddable Status Badge Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Embeddable Statutory Badge
              </span>
              <img
                src="/badges/curtailment-cfpb-compliant.svg"
                alt="CFPB 12 CFR § 1024.36 Badge"
                className="h-5"
              />
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Embed this verified statutory calculation badge on your financial blog, real estate portal, or institutional resource page:
            </p>
            <div className="bg-slate-900 text-slate-200 p-2.5 rounded text-[11px] font-mono break-all mb-3 select-all">
              {badgeSnippet}
            </div>
          </div>
          <button
            onClick={copySnippet}
            type="button"
            className="w-full py-2 px-3 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {copiedBadge ? (
              <span className="text-emerald-700 font-bold">✓ Copied to Clipboard!</span>
            ) : (
              <span>Copy Markdown Embed Snippet</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
