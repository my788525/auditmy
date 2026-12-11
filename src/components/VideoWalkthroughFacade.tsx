'use client';

import { useState } from 'react';

interface VideoWalkthroughFacadeProps {
  youtubeId: string;
  title: string;
  durationLabel: string;
  thumbnailSrc: string;
  transcript: string;
  toolkitsHref?: string;
  toolkitsLabel?: string;
}

/**
 * Zero-LCP Click-to-Load YouTube Facade + Collapsible SEO/GEO Transcript
 * Loads zero YouTube scripts until the visitor explicitly clicks Play.
 */
export default function VideoWalkthroughFacade({
  youtubeId,
  title,
  durationLabel,
  thumbnailSrc,
  transcript,
  toolkitsHref = '/toolkits/',
  toolkitsLabel = 'Inspect Paid VIP Toolkit (.DOCX / .XLSX) →',
}: VideoWalkthroughFacadeProps) {
  const [playing, setPlaying] = useState(false);

  return (
    <section
      aria-label="Interactive Video Walkthrough"
      className="my-8 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
    >
      <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Institutional Statutory Briefing + VIP Kit Preview
          </span>
        </div>
        <span className="text-xs font-mono text-slate-300">{durationLabel} · HD 1080p</span>
      </div>

      <div className="relative aspect-video bg-slate-950 w-full">
        {playing ? (
          <iframe
            className="w-full h-full border-0"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${title}`}
            className="group relative w-full h-full block text-left cursor-pointer focus:outline-none"
          >
            <img
              src={thumbnailSrc}
              alt={title}
              loading="lazy"
              decoding="async"
              width={1280}
              height={720}
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-center justify-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-400 group-hover:bg-amber-300 group-hover:scale-105 transition flex items-center justify-center shadow-2xl">
                <svg className="w-8 h-8 text-slate-950 ml-1" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
              <span className="text-xs sm:text-sm font-bold drop-shadow line-clamp-1">{title}</span>
              <span className="shrink-0 ml-2 px-2 py-0.5 rounded bg-slate-950/80 text-xs font-mono">
                {durationLabel}
              </span>
            </div>
          </button>
        )}
      </div>

      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <details className="text-xs text-slate-600 max-w-2xl">
          <summary className="cursor-pointer font-bold text-slate-800 hover:text-amber-700 select-none">
            Read Full Walkthrough Transcript (SEO / Accessibility)
          </summary>
          <p className="mt-2 leading-relaxed text-slate-600">{transcript}</p>
        </details>
        <a
          href={toolkitsHref}
          className="text-xs font-extrabold text-amber-700 hover:text-amber-800 underline shrink-0"
        >
          {toolkitsLabel}
        </a>
      </div>
    </section>
  );
}

