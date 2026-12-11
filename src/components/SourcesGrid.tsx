interface SourceItem {
  name: string;
  desc: string;
  url: string;
  link: string;
  color: 'primary' | 'secondary' | 'accent' | 'warning' | 'success' | 'danger';
}

const colorClasses = {
  primary: 'bg-primary/5 text-primary',
  secondary: 'bg-secondary/5 text-secondary',
  accent: 'bg-accent/5 text-accent',
  warning: 'bg-warning/5 text-warning',
  success: 'bg-success/5 text-success',
  danger: 'bg-danger/5 text-danger',
};

export function SourcesGrid({ sources }: { sources: SourceItem[] }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-border mt-6">
      <h2 className="text-xl font-semibold text-text mb-6">
        Official Standards &amp; Authoritative Sources
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sources.map((s) => (
          <div key={s.name} className={`${colorClasses[s.color]} rounded-lg p-4`}>
            <h3 className={`font-medium mb-2 ${colorClasses[s.color].split(' ')[1]}`}>{s.name}</h3>
            <p className="text-sm text-text-muted mb-2">{s.desc}</p>
            <a
              href={s.url}
              target="_blank"
              rel="nofollow noopener"
              className={`text-xs ${colorClasses[s.color].split(' ')[1]} hover:underline`}
            >
              {s.link}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
