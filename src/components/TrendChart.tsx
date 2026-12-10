import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { formatNumber } from '../lib/format';
import type { KpiHistoryPoint, KpiMetric } from '../types';

interface Props {
  history: KpiHistoryPoint[];
  metrics: KpiMetric[];
}

const H = 260;

/** 1-2-2.5-5 × 10^n step so axis ticks land on round numbers. */
function niceStep(raw: number): number {
  const exp = Math.floor(Math.log10(raw));
  const f = raw / 10 ** exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nf * 10 ** exp;
}
const PAD = { top: 20, right: 56, bottom: 32, left: 48 };

/**
 * Responsive SVG trend — one metric at a time (metrics have different units,
 * so no dual axis). Dashed line = target. Crosshair + tooltip on hover/focus,
 * table view for screen readers / exact values.
 */
export function TrendChart({ history, metrics }: Props) {
  const charted = useMemo(
    () => metrics.filter((m) => history.some((p) => typeof p[m.id] === 'number')),
    [metrics, history],
  );
  const [selId, setSelId] = useState<string>(() => charted[0]?.id ?? '');
  const sel = charted.find((m) => m.id === selId) ?? charted[0];
  const [showTable, setShowTable] = useState(false);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(800);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [hover, setHover] = useState<number | null>(null);
  const titleId = useId();

  if (!sel) {
    return <p className="border hair bg-surface p-6 font-mono text-sm text-muted">Data tren 6 bulan belum tersedia.</p>;
  }

  const pts = history
    .map((p) => ({ label: p.label, v: typeof p[sel.id] === 'number' ? (p[sel.id] as number) : null }))
    .filter((p): p is { label: string; v: number } => p.v !== null);

  const values = [...pts.map((p) => p.v), sel.target];
  const vMin = Math.min(...values);
  const vMax = Math.max(...values);
  const step = niceStep(((vMax - vMin) || Math.abs(vMax) * 0.1 || 1) * 1.4 / 3);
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
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const hp = hover !== null ? pts[hover] : null;

  const onMove = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || pts.length === 0) return;
    const rel = clientX - rect.left - PAD.left;
    const i = Math.round((rel / innerW) * (pts.length - 1));
    setHover(Math.max(0, Math.min(pts.length - 1, i)));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Pilih metrik tren" className="flex flex-wrap border-l border-t hair">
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
              className={`min-h-[44px] border-b border-r hair px-3 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.1em] transition-colors ${
                m.id === sel.id ? 'bg-accent text-canvas' : 'text-muted hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button type="button" className="btn-ghost px-3 text-[0.6875rem]" aria-pressed={showTable} onClick={() => setShowTable((s) => !s)}>
          [ {showTable ? 'GRAFIK' : 'TABEL'} ]
        </button>
      </div>

      <p id={titleId} className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-muted">
        Tren {pts.length} bulan — {sel.label} ({sel.unit}) · <span className="text-ink">━</span> aktual{' '}
        <span className="text-ink">┅</span> target {formatNumber(sel.target)} {sel.unit}
      </p>

      {showTable ? (
        <table className="mt-3 w-full border-collapse border hair font-mono text-sm tabular-nums">
          <caption className="sr-only">{sel.label} per bulan</caption>
          <thead>
            <tr className="border-b hair text-left text-[0.6875rem] uppercase tracking-[0.12em] text-muted">
              <th className="px-3 py-2 font-normal">Bulan</th>
              <th className="px-3 py-2 text-right font-normal">Aktual ({sel.unit})</th>
              <th className="px-3 py-2 text-right font-normal">Target ({sel.unit})</th>
            </tr>
          </thead>
          <tbody>
            {pts.map((p) => (
              <tr key={p.label} className="border-b hair last:border-0">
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
          className="ticks relative mt-3 border hair bg-surface"
          style={{ height: H }}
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
          <span className="tick-b" aria-hidden />
          <svg width={w} height={H} role="img" aria-label={`Grafik tren ${sel.label}`} className="block max-w-full">
            {/* grid + y-axis */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke="rgba(237,242,247,0.07)" />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted font-mono text-[10px]">
                  {formatNumber(t)}
                </text>
              </g>
            ))}
            {/* x labels */}
            {pts.map((p, i) => (
              <text key={p.label} x={x(i)} y={H - 10} textAnchor="middle" className={`font-mono text-[10px] ${hover === i ? 'fill-ink' : 'fill-muted'}`}>
                {p.label}
              </text>
            ))}
            {/* target */}
            <line x1={PAD.left} x2={w - PAD.right} y1={y(sel.target)} y2={y(sel.target)} stroke="#EDF2F7" strokeOpacity="0.55" strokeDasharray="4 4" />
            <text x={w - PAD.right + 6} y={y(sel.target)} dy="0.32em" className="fill-muted font-mono text-[10px]">
              TGT
            </text>
            {/* series */}
            <path d={path} fill="none" stroke="var(--accent-primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => (
              <rect
                key={p.label}
                x={x(i) - 4}
                y={y(p.v) - 4}
                width={8}
                height={8}
                fill={hover === i || i === pts.length - 1 ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                stroke="var(--accent-primary)"
                strokeWidth={2}
              />
            ))}
            {/* direct label on latest point */}
            {last && hover === null && (
              <text x={x(pts.length - 1) + 10} y={y(last.v)} dy="0.32em" className="fill-ink font-mono text-[11px] font-bold">
                {formatNumber(last.v)}
              </text>
            )}
            {/* crosshair */}
            {hp && hover !== null && (
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} stroke="#EDF2F7" strokeOpacity="0.35" />
            )}
          </svg>
          {hp && hover !== null && (
            <div
              className="pointer-events-none absolute top-3 border hair bg-canvas px-3 py-2 font-mono text-xs tabular-nums shadow-lg"
              style={{ left: Math.min(Math.max(x(hover) + 12, 8), w - 170) }}
              role="status"
            >
              <div className="uppercase tracking-[0.12em] text-muted">{hp.label}</div>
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
