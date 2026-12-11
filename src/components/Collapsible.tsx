'use client';

import { useState } from 'react';

interface CollapsibleProps {
  title: string;
  children: React.ReactNode;
  accent?: 'primary' | 'secondary' | 'accent';
}

const accentClasses = {
  primary: 'hover:text-primary',
  secondary: 'hover:text-secondary',
  accent: 'hover:text-accent',
};

export function Collapsible({
  title,
  children,
  accent = 'primary',
}: CollapsibleProps) {
  const [open, setOpen] = useState(false);

  return (
    <details
      className="mt-4 border-t border-border pt-4"
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
    >
      <summary
        className={`flex items-center justify-between cursor-pointer list-none ${accentClasses[accent]} transition-colors`}
      >
        <span className="text-sm font-medium text-text-muted">{title}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-4 w-4 text-text-muted transition-transform ${open ? 'rotate-180' : ''}`}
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
      </summary>
      <div className="mt-4 space-y-3 text-sm text-text-muted">{children}</div>
    </details>
  );
}
