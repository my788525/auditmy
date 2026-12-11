interface PageHeroProps {
  title: string;
  subtitle?: string;
  badge?: string;
  variant?: 'primary' | 'secondary' | 'accent' | 'warning';
  date?: string;
}

const variantClasses = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
  warning: 'bg-warning',
};

export function PageHero({
  title,
  subtitle,
  badge,
  variant = 'primary',
  date,
}: PageHeroProps) {
  return (
    <section className={`py-8 ${variantClasses[variant]}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {badge && (
          <span className="inline-block px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-full mb-3">
            {badge}
          </span>
        )}
        <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-white/80 mt-2">{subtitle}</p>}
        {date && <p className="text-white/70 mt-2 text-sm">{date}</p>}
      </div>
    </section>
  );
}
