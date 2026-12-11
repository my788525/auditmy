'use client';

import { useState } from 'react';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/tools/mortgage-calculator/', label: 'Mortgage Calculator' },
  { href: '/tools/affordability-calculator/', label: 'Affordability' },
  { href: '/tools/refinance-calculator/', label: 'Refinance' },
  { href: '/tools/', label: 'All Tools' },
  { href: '/tools/dti-ratio-calculator/', label: 'DTI Calculator' },
  { href: '/tools/apr-calculator/', label: 'APR Calculator' },
  { href: '/property-tax-appeal/', label: 'Property Tax Appeal' },
  { href: '/fha-loan-limits/', label: 'FHA Loan Limits 2026' },
  { href: '/blog/', label: 'Blog' },
];

const legalLinks = [
  { href: '/privacy-policy/', label: 'Privacy Policy' },
  { href: '/terms-of-service/', label: 'Terms of Service' },
  { href: '/disclaimer/', label: 'Financial Disclaimer' },
  { href: '/contact/', label: 'Contact' },
];

export function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">R</span>
            </div>
            <span className="text-xl font-bold text-primary">RateFig</span>
          </div>

          <div className="hidden md:flex items-center space-x-1">
            <a
              href="/"
              className="px-4 py-2 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary/5"
            >
              Home
            </a>
            <a
              href="/tools/mortgage-action-plan/"
              className="px-4 py-2 rounded-lg bg-white border-2 border-primary text-primary font-bold hover:bg-primary/5 transition-colors"
            >
              ★ Mortgage Plan
            </a>

            <div className="relative group">
              <button className="flex items-center space-x-1 px-4 py-2 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary/5">
                <span>Calculators</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 group-hover:rotate-180 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-2">
                  {links.slice(1).map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className="block px-4 py-2 text-text-muted hover:text-primary hover:bg-primary/5 transition-colors"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="/toolkits/"
              className="px-4 py-2 text-primary font-semibold hover:text-primary-light transition-colors rounded-lg hover:bg-primary/5"
            >
              Toolkits
            </a>

            <a
              href="/blog/"
              className="px-4 py-2 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary/5"
            >
              Blog
            </a>

            <div className="relative group">
              <button className="flex items-center space-x-1 px-4 py-2 text-text-muted hover:text-primary transition-colors rounded-lg hover:bg-primary/5">
                <span>Legal</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 group-hover:rotate-180 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="py-2">
                  {legalLinks.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className="block px-4 py-2 text-text-muted hover:text-primary hover:bg-primary/5 transition-colors"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            className="md:hidden p-2 text-text-muted hover:text-primary"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-border">
          <div className="px-4 py-3 space-y-1">
            <a
              href="/"
              className="block py-2 text-text-muted hover:text-primary"
            >
              Home
            </a>
            <a
              href="/tools/mortgage-action-plan/"
              className="block py-2 font-bold text-primary"
            >
              ★ Mortgage Plan
            </a>

            <div className="pt-2 border-t border-border mt-2">
              <button
                className="flex items-center justify-between w-full py-2 text-text-muted hover:text-primary"
                onClick={() => setCalcOpen((v) => !v)}
              >
                <span>Calculators</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 transition-transform ${calcOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {calcOpen && (
                <div className="pl-4 space-y-1 mt-1">
                  {links.slice(1).map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className="block py-2 text-text-muted hover:text-primary text-sm"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/toolkits/"
              className="block py-2 font-semibold text-primary hover:text-primary-light"
            >
              Toolkits
            </a>

            <a
              href="/blog/"
              className="block py-2 text-text-muted hover:text-primary"
            >
              Blog
            </a>

            <div className="pt-2 border-t border-border mt-2">
              <button
                className="flex items-center justify-between w-full py-2 text-text-muted hover:text-primary"
                onClick={() => setLegalOpen((v) => !v)}
              >
                <span>Legal</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 transition-transform ${legalOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {legalOpen && (
                <div className="pl-4 space-y-1 mt-1">
                  {legalLinks.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      className="block py-2 text-text-muted hover:text-primary text-sm"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
