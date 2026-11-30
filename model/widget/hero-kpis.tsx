// Hero banner with animated KPIs and a sparkline. Registered by hero-kpis.json ("source-pointer": "tsx").
//
//   { "widget": "hero-kpis",
//     "heading": "Northwind Live", "subheading": "...",
//     "database": "northwind",
//     "query": "nw-kpis",               one row: each column is a KPI
//     "trendQuery": "nw-revenue-month", rows of label | value for the sparkline
//     "currency": ["Revenue", "Avg order"] }
//
// Colors come from the theme tokens (--primary, --chart-2, --primary-foreground), so tenant themes
// and dark mode apply. The count-up is skipped for users who prefer reduced motion.

export default ({ React, sdk, ui }) => {
  const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function useCountUp(target, ms = 1400) {
    const [value, setValue] = React.useState(0);
    React.useEffect(() => {
      if (typeof target !== 'number') return;
      if (reduceMotion()) return setValue(target);
      let frame;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / ms);
        setValue(target * (1 - Math.pow(1 - p, 3))); // ease out
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(frame);
    }, [target]);
    return value;
  }

  const glass = {
    background: 'color-mix(in oklch, currentColor 12%, transparent)',
    border: '1px solid color-mix(in oklch, currentColor 22%, transparent)',
    borderRadius: 'calc(var(--radius) + 2px)',
    padding: '0.9rem 1rem',
    backdropFilter: 'blur(6px)',
  };

  function Kpi({ label, value, currency, delay }) {
    const t = sdk.useTranslate();
    const locale = sdk.useLocale();
    const shown = useCountUp(value, 1400 + delay);
    const big = Math.abs(value) >= 1e6;
    const format = new Intl.NumberFormat(
      locale,
      currency
        ? { style: 'currency', currency: 'USD', notation: big ? 'compact' : 'standard', maximumFractionDigits: big ? 2 : 0 }
        : { maximumFractionDigits: 0 },
    );
    return (
      <div style={glass}>
        <div style={{ fontSize: 12, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t(label)}</div>
        <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>{format.format(shown)}</div>
      </div>
    );
  }

  function Sparkline({ values }) {
    if (values.length < 2) return null;
    const w = 600, h = 110, pad = 6;
    const min = Math.min(...values), max = Math.max(...values);
    const x = (i) => pad + (i * (w - 2 * pad)) / (values.length - 1);
    const y = (v) => h - pad - ((v - min) / (max - min || 1)) * (h - 2 * pad);
    const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const last = values.length - 1;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: '100%', height: 110, display: 'block' }} aria-hidden="true">
        <defs>
          <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.35" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${x(last)},${h} L${x(0)},${h} Z`} fill="url(#hero-area)" />
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <circle cx={x(last)} cy={y(values[last])} r="4" fill="currentColor" />
      </svg>
    );
  }

  return function HeroKpis({ widget }) {
    const t = sdk.useTranslate();
    const kpis = sdk.useDjQuery({ database: widget.database, query: widget.query });
    const trend = sdk.useDjQuery({ database: widget.database, query: widget.trendQuery });
    const row = kpis.data?.[0] ?? {};
    const points = (trend.data ?? []).map((r) => Object.values(r));
    const values = points.map((p) => p[1]).filter((v) => typeof v === 'number');
    const range = points.length ? `${points[0][0]} – ${points[points.length - 1][0]}` : '';

    return (
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 'calc(var(--radius) + 6px)',
          color: 'var(--primary-foreground)',
          background: 'linear-gradient(135deg, var(--primary), color-mix(in oklch, var(--primary) 50%, var(--chart-2)) 60%, color-mix(in oklch, var(--primary) 70%, var(--chart-5)))',
          padding: '1.75rem',
        }}
      >
        {/* soft light blobs */}
        <div style={{ position: 'absolute', width: 340, height: 340, right: -80, top: -120, borderRadius: '50%', background: 'radial-gradient(circle, color-mix(in oklch, currentColor 25%, transparent), transparent 70%)' }} />
        <div style={{ position: 'absolute', width: 260, height: 260, left: '35%', bottom: -170, borderRadius: '50%', background: 'radial-gradient(circle, color-mix(in oklch, currentColor 18%, transparent), transparent 70%)' }} />

        <div style={{ position: 'relative', display: 'grid', gap: '1.25rem' }}>
          <div>
            <div style={{ fontSize: 13, opacity: 0.85, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{t(widget.subheading)}</div>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>{t(widget.heading)}</div>
          </div>

          {kpis.isLoading ? (
            <ui.Loading />
          ) : kpis.error ? (
            <ui.ErrorBox error={kpis.error} />
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))' }}>
              {Object.entries(row).map(([label, value], i) => (
                <Kpi key={label} label={label} value={Number(value)} currency={(widget.currency ?? []).includes(label)} delay={i * 150} />
              ))}
            </div>
          )}

          {values.length > 1 && (
            <div>
              <Sparkline values={values} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                <span>{t('Revenue per month')}</span>
                <span>{range}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };
};
