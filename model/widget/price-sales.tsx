// Price vs. sales: one bubble per product, placed by list price and units sold, sized by revenue.
// Do the cheap products sell the volume? A click opens the product. Registered by
// price-sales.json ("source-pointer": "tsx"), used on the "React widgets" reference page
// (model/page/ref-react.json):
//
//   { "widget": "price-sales", "database": "northwind", "query": "nw-price-sales" }
//
// The built-in chart widget covers the usual charts; this shows how to drive a library the UI
// already ships yourself. Runtime widgets import from a fixed list of modules (react, react-dom,
// @dashjoin/sdk, @dashjoin/ui, leaflet, chart.js, marked) - no npm, no URLs. A library loads only
// when a widget first uses it. "chart.js/auto" registers all chart types.

import { useEffect, useRef } from 'react';
import { href, useDjNavigate, useDjQuery, useLocale, useTranslate } from '@dashjoin/sdk';
import { ErrorBox, Loading } from '@dashjoin/ui';
import Chart from 'chart.js/auto';

export default function PriceSales({ widget }) {
  const t = useTranslate();
  const locale = useLocale();
  const navigate = useDjNavigate();
  const { data: rows, error } = useDjQuery({ database: widget.database, query: widget.query });
  const canvas = useRef<HTMLCanvasElement>(null);

  // one Chart.js chart per data set; React renders the canvas, Chart.js draws into it
  useEffect(() => {
    if (!rows?.length || !canvas.current) return;
    const css = getComputedStyle(canvas.current);
    const color = css.getPropertyValue('--chart-1').trim();
    const muted = css.getPropertyValue('--muted-foreground').trim();
    const grid = css.getPropertyValue('--border').trim();
    const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    const max = Math.max(...rows.map((r) => r.Revenue));

    const chart = new Chart(canvas.current, {
      type: 'bubble',
      data: {
        datasets: [
          {
            data: rows.map((r) => ({ x: r.Price, y: r.Units, r: 4 + 20 * Math.sqrt(r.Revenue / max), row: r })),
            backgroundColor: `color-mix(in oklch, ${color} 35%, transparent)`, // overlapping bubbles stay visible
            borderColor: color,
            borderWidth: 1,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        scales: {
          // prices run from $2.50 to $263.50: a log axis keeps the cheap products apart
          x: { type: 'logarithmic', title: { display: true, text: t('List price (USD)'), color: muted }, ticks: { color: muted }, grid: { color: grid } },
          y: { title: { display: true, text: t('Units sold'), color: muted }, ticks: { color: muted }, grid: { color: grid } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            displayColors: false,
            callbacks: {
              title: (items) => (items[0].raw as any).row.Product,
              label: (item) => {
                const r = (item.raw as any).row;
                return [r.Category, `${money.format(r.Price)} · ${r.Units} ${t('units')}`, `${t('Revenue')}: ${money.format(r.Revenue)}`];
              },
            },
          },
        },
        onClick: (_, elements) => {
          const row = elements.length && (rows[elements[0].index] as any);
          if (row) navigate(href('northwind', 'PRODUCTS', row.id));
        },
        onHover: (e, elements) => {
          (e.native?.target as HTMLElement).style.cursor = elements.length ? 'pointer' : 'default';
        },
      },
    });
    return () => chart.destroy();
  }, [rows, locale, t, navigate]);

  if (error) return <ErrorBox error={error} />;
  if (!rows) return <Loading />;
  return (
    <div style={{ height: 380 }}>
      <canvas ref={canvas} />
    </div>
  );
}
