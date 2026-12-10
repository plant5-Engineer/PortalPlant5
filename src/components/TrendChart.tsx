import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useKpi } from '../hooks/KpiFeedContext';
import { useReveal } from '../hooks/useReveal';
import { formatNumber } from '../lib/format';
import type { KpiHistoryPoint, KpiMetric } from '../types';

const MIN_H = 248;
const PAD = { top: 18, right: 52, bottom: 30, left: 44 };

/** 1-2-2.5-5 × 10^n step so axis ticks land on round numbers. */
function niceStep(raw: number): number {
  const exp = Math.floor(Math.log10(raw));
  const f = raw / 10 ** exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * 10 ** exp;
}

/** FR-03 (v1.1) — trend tile of the second bento row, fed by the shared KPI feed. */
export function TrendTile({ className = '' }: { className?: string }) {
  const { phase, data, period } = useKpi();
  return (
    <section id="tren" aria-labelledby="tren-title" className={`tile tile-lg flex flex-col ${className}`}>
      <p className="label">Tren 6 bulan</p>
      <h2 id="tren-title" className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
        Pergerakan KPI
      </h2>
      <div className="mt-4 flex flex-1 flex-col">
        {phase === 'loading' && (
          <div aria-hidden>
            <div className="skeleton h-9 w-3/4" />
            <div className="skeleton mt-4 h-[248px] w-full" />
          </div>
        )}
        {(phase === 'error' || phase === 'empty') && (
          <p className="panel p-6 font-mono text-sm text-muted">Data tren belum tersedia untuk periode ini.</p>
        )}
        {phase === 'ready' && data && <TrendChart key={period} history={data.history} metrics={data.metrics} />}
      </div>
    </section>
  );
}

/**
 * Responsive SVG trend — one metric at a time (different units → no dual axis).
 * Dashed line = target. Crosshair + tooltip on hover/focus, table view for exact values.
 */
export function TrendChart({ history, metrics }: { history: KpiHistoryPoint[]; metrics: KpiMetric[] }) {
  const charted = useMemo(() => metrics.filter((m) => history.some((p) => typeof p[m.id] === 'number')), [metrics, history]);
  const [selId, setSelId] = useState<string>(() => charted[0]?.id ?? '');
  const sel = charted.find((m) => m.id === selId) ?? charted[0];
  const [showTable, setShowTable] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [H, setH] = useState(MIN_H);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(([e]) => {
      setW(Math.max(260, Math.round(e.contentRect.width)));
      setH(Math.max(MIN_H, Math.min(440, Math.round(e.contentRect.height))));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [showTable]);

  // Line draws itself once the chart scrolls into view.
  const [drawn, setDrawn] = useState(false);
  const revealRef = useReveal<HTMLDivElement>(() => setDrawn(true));
  const pathRef = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(0);

  const [hover, setHover] = useState<number | null>(null);
  const titleId = useId();
  const gradId = useId().replace(/:/g, '');

  const pts = sel
    ? history
        .map((p) => ({ label: p.label, v: typeof p[sel.id] === 'number' ? (p[sel.id] as number) : null }))
        .filter((p): p is { label: string; v: number } => p.v !== null)
    : [];

  useEffect(() => {
    if (pathRef.current) setLen(pathRef.current.getTotalLength());
  }, [w, H, selId, showTable, pts.length]);

  if (!sel) return <p className="panel p-6 font-mono text-sm text-muted">Data tren 6 bulan belum tersedia.</p>;

  const values = [...pts.map((p) => p.v), sel.target];
  const vMin = Math.min(...values);
  const vMax = Math.max(...values);
  const step = niceStep((((vMax - vMin) || Math.abs(vMax) * 0.1 || 1) * 1.4) / 3);
  let lo = Math.floor(vMin / step) * step;
  let hi = Math.ceil(vMax / step) * step;
  if (hi - lo < step * 2) hi = lo + step * 3;
  if (lo === vMin) lo -= step;
  if (hi === vMax && !(sel.unit === '%' && hi >= 100)) hi += step;
  if (lo < 0 && vMin >= 0) lo = 0;

  const innerW = w - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (pts.length <= 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW);
  const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * innerH;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 1000; t += step) ticks.push(Number(t.toFixed(6)));
  const small = w < 480;
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const area = pts.length ? `${path} L${x(pts.length - 1)},${H - PAD.bottom} L${x(0)},${H - PAD.bottom} Z` : '';
  const last = pts[pts.length - 1];
  const hp = hover !== null ? pts[hover] : null;

  const onMove = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || pts.length === 0) return;
    const i = Math.round(((clientX - rect.left - PAD.left) / innerW) * (pts.length - 1));
    setHover(Math.max(0, Math.min(pts.length - 1, i)));
  };

  return (
    <div ref={revealRef} className="flex flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Pilih metrik tren" className="seg">
          {charted.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={m.id === sel.id}
              onClick={() => {
                setSelId(m.id);
                setHover(null);
              }}
              className="seg-item"
            >
              {m.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn-ghost min-h-[44px] px-3 text-xs" aria-pressed={showTable} onClick={() => setShowTable((s) => !s)}>
          {showTable ? 'Grafik' : 'Tabel'}
        </button>
      </div>

      <p id={titleId} className="mt-3 font-mono text-xs text-muted">
        {sel.label} ({sel.unit}) · <span className="text-accent">━</span> aktual · <span className="text-ink">┅</span> target{' '}
        {formatNumber(sel.target)} {sel.unit}
      </p>

      {showTable ? (
        <table className="panel mt-3 w-full border-collapse overflow-hidden font-mono text-sm tabular-nums">
          <caption className="sr-only">{sel.label} per bulan</caption>
          <thead>
            <tr className="border-b border-hairline text-left text-xs text-muted">
              <th className="px-3 py-2 font-normal">Bulan</th>
              <th className="px-3 py-2 text-right font-normal">Aktual ({sel.unit})</th>
              <th className="px-3 py-2 text-right font-normal">Target ({sel.unit})</th>
            </tr>
          </thead>
          <tbody>
            {pts.map((p) => (
              <tr key={p.label} className="border-b border-hairline last:border-0">
                <td className="px-3 py-2 text-ink">{p.label}</td>
                <td className="px-3 py-2 text-right text-ink">{formatNumber(p.v)}</td>
                <td className="px-3 py-2 text-right text-muted">{formatNumber(sel.target)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div
          ref={wrapRef}
          className="relative mt-2 min-h-[248px] flex-1 rounded-xl"
          onMouseMove={(e) => onMove(e.clientX)}
          onMouseLeave={() => setHover(null)}
          onTouchStart={(e) => onMove(e.touches[0].clientX)}
          onTouchMove={(e) => onMove(e.touches[0].clientX)}
          tabIndex={0}
          aria-describedby={titleId}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setHover((h) => Math.min(pts.length - 1, (h ?? -1) + 1));
            else if (e.key === 'ArrowLeft') setHover((h) => Math.max(0, (h ?? pts.length) - 1));
            else if (e.key === 'Escape') setHover(null);
          }}
          onBlur={() => setHover(null)}
        >
          <svg width={w} height={H} role="img" aria-label={`Grafik tren ${sel.label}`} className="absolute inset-0 block max-w-full overflow-visible">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2DD4BF" stopOpacity="0.28" />
                <stop offset="1" stopColor="#2DD4BF" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((t, i) => (
              <g key={t}>
                <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke="rgba(237,242,247,0.07)" />
                {(!small || i % 2 === 0) && (
                  <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted font-mono text-[10px]">
                    {formatNumber(t)}
                  </text>
                )}
              </g>
            ))}
            {pts.map((p, i) => (
              <text key={p.label} x={x(i)} y={H - 8} textAnchor="middle" className={`font-mono text-[10px] ${hover === i ? 'fill-ink' : 'fill-muted'}`}>
                {p.label}
              </text>
            ))}
            <line x1={PAD.left} x2={w - PAD.right} y1={y(sel.target)} y2={y(sel.target)} stroke="#EDF2F7" strokeOpacity="0.5" strokeDasharray="4 4" />
            <text x={w - PAD.right + 6} y={y(sel.target)} dy="0.32em" className="fill-muted font-mono text-[10px]">
              Target
            </text>
            <path d={area} fill={`url(#${gradId})`} style={{ opacity: drawn ? 1 : 0, transition: 'opacity .8s ease .4s' }} />
            <path
              ref={pathRef}
              d={path}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth={2.25}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="chart-line"
              style={
                len
                  ? {
                      strokeDasharray: len,
                      strokeDashoffset: drawn ? 0 : len,
                      transition: 'stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1) .2s',
                    }
                  : undefined
              }
            />
            {pts.map((p, i) => (
              <circle
                key={p.label}
                cx={x(i)}
                cy={y(p.v)}
                r={hover === i || i === pts.length - 1 ? 5 : 3.5}
                fill={hover === i || i === pts.length - 1 ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                stroke="var(--accent-primary)"
                strokeWidth={2}
              />
            ))}
            {last && hover === null && (
              <text x={x(pts.length - 1) + 10} y={y(last.v)} dy="0.32em" className="fill-ink font-mono text-[11px] font-semibold">
                {formatNumber(last.v)}
              </text>
            )}
            {hp && hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke="#EDF2F7" strokeOpacity="0.35" />}
          </svg>
          {hp && hover !== null && (
            <div
              className="pointer-events-none absolute top-2 rounded-lg border border-hairline bg-canvas/95 px-3 py-2 font-mono text-xs tabular-nums shadow-lg"
              style={{ left: Math.min(Math.max(x(hover) + 12, 8), w - 160) }}
              role="status"
            >
              <div className="text-muted">{hp.label}</div>
              <div className="mt-1 text-ink">
                {formatNumber(hp.v)} {sel.unit}
              </div>
              <div className="text-muted">
                Target {formatNumber(sel.target)} {sel.unit}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
