'use client';

import { useEffect } from 'react';
import {
  SeoVariant,
  getSeoVariant,
  applySeoVariant,
  trackSeoAb,
} from '@/lib/ab-test';

/**
 * Client component that applies an A/B title/description variant and reports
 * view + first-click events to GA4. Render it inside any page that defines
 * `seoVariants`. See src/lib/ab-test.ts for the GSC-vs-GA4 testing strategy.
 *
 * Example:
 *   <SeoAbTest variants={[
 *     { name: 'control', title: '...', description: '...' },
 *     { name: 'v1_benefit_led', title: '...', description: '...' },
 *   ]} />
 */
export function SeoAbTest({ variants }: { variants: SeoVariant[] }) {
  useEffect(() => {
    if (!variants || variants.length < 2) return;
    const v = getSeoVariant(variants);
    if (!v) return;

    applySeoVariant(v);
    trackSeoAb('seo_ab_view', v.name);

    const onClick = () => trackSeoAb('seo_ab_click', v.name);
    window.addEventListener('click', onClick, { once: true });
    return () => window.removeEventListener('click', onClick);
  }, [variants]);

  return null;
}
