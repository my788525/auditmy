'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'ratefig_cookie_consent';

const UK_EEA_SET = new Set(['GB','UK','IE','AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','CH']);
async function isUkOrEeaVisitor(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const p = window.location.pathname.toLowerCase();
  if (p === '/uk' || p.startsWith('/uk/') || p === '/ie' || p.startsWith('/ie/')) return true;
  try {
    const res = await fetch('/cdn-cgi/trace', { cache: 'no-store' });
    if (res.ok) {
      const txt = await res.text();
      const m = txt.match(/loc=([A-Z]{2})/);
      if (m && m[1]) return UK_EEA_SET.has(m[1].toUpperCase());
    }
  } catch {}
  return false;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY);
    if (!consent) {
      isUkOrEeaVisitor().then((yes) => { if (yes) setVisible(true); });
    }
  }, []);

  const decide = (value: 'accepted' | 'rejected') => {
    localStorage.setItem(STORAGE_KEY, value);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      id="cookie-consent"
      className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-start space-x-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-accent flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <div>
              <p className="font-medium">Cookie Consent</p>
              <p className="text-sm text-gray-400 mt-1">
                We use cookies to improve your experience and for advertising purposes. By using our site, you consent to our use of cookies as described in our Privacy Policy.
              </p>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => decide('rejected')}
              className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              Reject
            </button>
            <button
              onClick={() => decide('accepted')}
              className="px-4 py-2 text-sm bg-primary hover:bg-primary-light rounded-lg transition-colors"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
