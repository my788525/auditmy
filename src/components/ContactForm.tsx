'use client';

import { useState } from 'react';
import { WEB3FORMS_ACCESS_KEY, CONTACT_EMAIL } from '@/lib/web3forms';

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload: Record<string, string> = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `[ratefig.com] ${data.get('subject') as string}`,
      from_name: data.get('name') as string,
      email: data.get('email') as string,
      message: data.get('message') as string,
      // Honeypot — hidden field; bots that fill it are silently dropped.
      site: 'ratefig.com',
      page_url: typeof window !== 'undefined' ? window.location.href : '',
      botcheck: (data.get('botcheck') as string) || '',
    };
    try {
      const res = await fetch('https://mail.lianu.com/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        setStatus('sent');
        form.reset();
      } else {
        setStatus('error');
        setErrorMsg(json.message || 'Submission failed. Please email us directly instead.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network error. Please email us directly instead.');
    }
  }

  const inputClass =
    'w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all';

  return (
    <>
      {status === 'sent' ? (
        <div className="mt-4 p-4 bg-success/5 rounded-lg border border-success/20">
          <p className="text-success text-sm">
            Thank you for your message — it was sent successfully. We typically reply within a few
            business days. If it&apos;s urgent, email us at {CONTACT_EMAIL}.
          </p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
          <p className="text-red-700 text-sm">
            <strong>Something went wrong.</strong> {errorMsg}
          </p>
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2" htmlFor="name">
            Name
          </label>
          <input id="name" name="name" type="text" required maxLength={80} className={inputClass} placeholder="Your name" />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" required maxLength={120} className={inputClass} placeholder="your@email.com" />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2" htmlFor="subject">
            Subject
          </label>
          <input id="subject" name="subject" type="text" required maxLength={150} className={inputClass} placeholder="What is this about?" />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2" htmlFor="message">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            maxLength={3000}
            className={`${inputClass} resize-none`}
            placeholder="How can we help you? Please include the page URL if your message relates to a specific page or figure."
          />
        </div>
        <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

        <button
          type="submit"
          disabled={status === 'sending'}
          className="w-full py-3 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-colors disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send Message'}
        </button>
      </form>

      <p className="mt-4 text-xs text-text-muted">
        Messages are processed directly and used only to respond to your inquiry — never for
        marketing, and never shared or sold. See our{' '}
        <a href="/privacy-policy/" className="text-primary hover:underline">privacy policy</a> for
        details.
      </p>
    </>
  );
}
