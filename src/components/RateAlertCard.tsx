'use client'

import { useState } from 'react'

/**
 * RateAlertCard — Rate change alert subscription hook.
 * Client-side alert subscription via mailto and localStorage persistence.
 * Privacy-first: email remains strictly inside client application.
 */
const SUBSCRIBE_EMAIL = 'team@ratefig.com'
const LS_KEY = 'ratefig_rate_subscribed'

export default function RateAlertCard() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sent'>('idle')
  const [error, setError] = useState('')

  const already = typeof window !== 'undefined' && window.localStorage.getItem(LS_KEY) === '1'

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    const subject = encodeURIComponent('Mortgage rate alert signup')
    const body = encodeURIComponent(`Please add this email to the mortgage rate alert list:\n\n${value}`)
    window.location.href = `mailto:${SUBSCRIBE_EMAIL}?subject=${subject}&body=${body}`
    try {
      window.localStorage.setItem(LS_KEY, '1')
    } catch {
      /* private mode — ignore */
    }
    setState('sent')
  }

  if (already || state === 'sent') {
    return (
      <div className="rounded-2xl p-6" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
        <h3 className="text-lg font-bold text-text mb-1">You&apos;re on the rate alert list ✓</h3>
        <p className="text-sm text-text-muted leading-relaxed">
          We&apos;ll send a short note when mortgage rates move meaningfully or when FHA / conforming loan
          limits change. No spam — your email stays in your own mail client; we store nothing on our
          servers.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl p-6" style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
      <h3 className="text-lg font-bold text-text mb-1">Get notified when mortgage rates move</h3>
      <p className="text-sm text-text-muted leading-relaxed mb-3">
        Rates and loan limits change faster than the news covers them. Leave your email and we&apos;ll
        alert you when rates shift or when FHA / conforming limits are updated — so you know when to
        lock in.
      </p>
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2" noValidate>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email address"
          className="flex-1 max-w-xs px-3 py-2 rounded-lg border border-ink-200 bg-white text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-light transition-colors"
        >
          Subscribe
        </button>
      </form>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
      <p className="text-xs text-text-muted mt-3">
        Clicking Subscribe opens your mail app with a ready-to-send note; nothing is stored on this
        website. Rate alerts are informational — not financial advice.
      </p>
    </div>
  )
}
