import { siteConfig } from '@/lib/site-config';

// AdSense slot (Next port of dayfig's AdSlot). Renders nothing until
// siteConfig.showAds is true and a real client id is configured. YMYL site:
// keeps the "Advertisement" label visible. Never promises rates.
export default function AdSlot({
  slot = '',
  format = 'auto',
  label = 'Advertisement',
  className = 'ad-slot my-8',
}: {
  slot?: string;
  format?: 'auto' | 'fluid';
  label?: string;
  className?: string;
}) {
  const active = siteConfig.showAds && siteConfig.adsenseClient && !siteConfig.adsenseClient.includes('YOUR_ID');
  if (!active) return null;

  return (
    <div className={className}>
      <p className="text-xs uppercase tracking-wide text-text-muted text-center mb-2">
        {label}
      </p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={siteConfig.adsenseClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
      <script
        dangerouslySetInnerHTML={{
          __html: '(adsbygoogle = window.adsbygoogle || []).push({});',
        }}
      />
    </div>
  );
}
