import { useEffect, useState, type ReactNode } from 'react';
import { useKpiFeed } from '../hooks/useKpiFeed';
import { formatDateTime, formatNumber, pad2 } from '../lib/format';
import { isLiveConfigured, PERIODS } from '../services/kpiService';
import type { KpiMetric, KpiPeriod, KpiStatus, SourceMode } from '../types';
import { StatusBadge, type Tone } from './StatusBadge';
import { TrendChart } from './TrendChart';

const STATUS_META: Record<KpiStatus, { tone: Tone; label: string; bar: string }> = {
  ON_TARGET: { tone: 'ok', label: 'ON TARGET', bar: 'bg-ok' },
  WARNING: { tone: 'warn', label: 'WARNING', bar: 'bg-warn' },
  CRITICAL: { tone: 'err', label: 'CRITICAL', bar: 'bg-err' },
};
const SOURCE_META: Record<SourceMode, { tone: Tone; label: string }> = {
  LIVE: { tone: 'ok', label: 'LIVE DATA' },
  CACHED: { tone: 'warn', label: 'DATA TERAKHIR' },
  MOCK: { tone: 'warn', label: 'MODE SIMULASI' },
};

/** FR-03 — read-only KPI telemetry with loading / live / fallback / error / empty states. */
export function KpiDashboard() {
  const [period, setPeriod] = useState<KpiPeriod>('monthly');
  const feed = useKpiFeed(period);
  const { phase, data, refreshing } = feed;
  const mode = data?.sourceMode;

  return (
    <section id="kpi" aria-labelledby="kpi-title" className="border-b hair py-14 lg:py-16">
      <div className="wrap">
        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">
              <span className="idx">02</span> / 05 — Monitoring Pencapaian &amp; Evaluasi Kinerja
            </p>
            <h2 id="kpi-title" className="section-title mt-3">
              Performance Telemetry
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Periode KPI" className="flex border-l border-t hair">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={period === p.id}
                  onClick={() => setPeriod(p.id)}
                  className={`min-h-[44px] border-b border-r hair px-3 font-mono text-[0.75rem] font-bold tracking-[0.1em] transition-colors ${
                    period === p.id ? 'bg-ink text-canvas' : 'text-muted hover:text-ink'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button type="button" className="btn-ghost" onClick={feed.refresh} disabled={phase === 'loading' || refreshing} aria-busy={refreshing}>
              {refreshing ? (
                <>
                  <span aria-hidden className="inline-block h-3 w-3 border-2 border-current border-r-transparent [animation:spin_0.8s_linear_infinite]" />
                  SYNC…
                </>
              ) : (
                '[ REFRESH ]'
              )}
            </button>
          </div>
        </div>

        {/* Telemetry status strip */}
        <div className="mt-6 grid grid-cols-1 border hair font-mono text-[0.6875rem] uppercase tracking-[0.12em] sm:grid-cols-2 lg:grid-cols-4">
          <Cell label="Sumber data">
            {mode ? <StatusBadge {...SOURCE_META[mode]} pulse={mode === 'LIVE'} /> : <span className="text-muted">—</span>}
          </Cell>
          <Cell label="Data per">
            <span className="text-ink">{data?.lastUpdated ? formatDateTime(data.lastUpdated) : '—'}</span>
          </Cell>
          <Cell label={mode === 'CACHED' ? 'Disimpan pada' : 'Diambil pada'}>
            <span className="text-ink">{feed.obtainedAt ? formatDateTime(feed.obtainedAt) : '—'}</span>
          </Cell>
          <Cell label="Auto-refresh 5 mnt">
            <AutoRefreshLabel {...feed.autoRefresh} />
          </Cell>
        </div>

        {/* Fallback banner (MOCK / CACHED) */}
        {(mode === 'MOCK' || mode === 'CACHED') && phase !== 'loading' && (
          <div role="alert" className="mt-4 flex gap-3 border border-warn/70 bg-warn/[0.08] px-4 py-3">
            <span aria-hidden className="font-mono text-warn">▲</span>
            <div className="text-sm">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-warn">
                {mode === 'MOCK' ? 'MODE SIMULASI — Bukan data kinerja aktual' : 'DATA TERAKHIR — Bukan data real-time'}
              </p>
              <p className="mt-1 text-muted">
                {feed.notice}
                {mode === 'MOCK' && ' Angka di bawah adalah data contoh dan tidak boleh dipakai untuk evaluasi kinerja.'}
              </p>
            </div>
          </div>
        )}

        {/* Body by phase */}
        <div className="mt-6" aria-live="polite" aria-busy={phase === 'loading'}>
          {phase === 'loading' && <KpiSkeleton />}

          {phase === 'error' && (
            <div role="alert" className="border border-err bg-surface p-6 sm:p-8">
              <p className="kicker !text-err-text">▲ FETCH_ERROR</p>
              <h3 className="mt-3 font-display text-2xl uppercase tracking-wide text-ink">Data KPI gagal dimuat</h3>
              <p className="mt-2 max-w-2xl text-sm text-muted">
                Penyebab: <span className="font-mono text-ink">{feed.error}</span>. Tidak ada data tersimpan (cache) untuk periode ini.
                Periksa koneksi intranet atau status endpoint KPI.
              </p>
              <button type="button" className="btn-ghost mt-5" onClick={feed.refresh}>
                [ COBA LAGI ]
              </button>
            </div>
          )}

          {phase === 'empty' && (
            <div className="border border-dashed hair bg-surface p-10 text-center">
              <p className="font-mono text-sm text-muted">Data KPI belum tersedia untuk periode ini.</p>
            </div>
          )}

          {phase === 'ready' && data && (
            <>
              <ul className="grid grid-cols-1 border-l border-t hair sm:grid-cols-2 lg:grid-cols-4">
                {data.metrics.map((m, i) => (
                  <li key={m.id} className="border-b border-r hair">
                    <KpiCard metric={m} index={i + 1} />
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <TrendChart key={period} history={data.history} metrics={data.metrics} />
              </div>
            </>
          )}
        </div>

        {!isLiveConfigured && (
          <p className="mt-6 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted">
            ↳ Konfigurasi: atur <span className="text-ink">VITE_KPI_API_URL</span> ke endpoint read-only lalu build ulang.
          </p>
        )}
      </div>
    </section>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[64px] flex-col items-start justify-center gap-1.5 border-b hair px-4 py-3 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0">
      <span className="text-muted">{label}</span>
      {children}
    </div>
  );
}

function AutoRefreshLabel({ enabled, paused, nextAt }: { enabled: boolean; paused: boolean; nextAt: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled || paused || !nextAt) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [enabled, paused, nextAt]);

  if (!enabled) return <span className="text-muted">NONAKTIF</span>;
  if (paused) return <span className="text-warn">DIJEDA</span>;
  if (!nextAt) return <span className="text-muted">—</span>;
  const s = Math.max(0, Math.round((nextAt - now) / 1000));
  return (
    <span className="tabular-nums text-ink" aria-label={`Refresh berikutnya dalam ${Math.floor(s / 60)} menit ${s % 60} detik`}>
      T-{pad2(Math.floor(s / 60))}:{pad2(s % 60)}
    </span>
  );
}

function useCountUp(target: number, duration = 700) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      setV(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function KpiCard({ metric, index }: { metric: KpiMetric; index: number }) {
  const meta = STATUS_META[metric.status];
  const shown = useCountUp(metric.value);
  return (
    <article className="relative flex h-full min-h-[232px] flex-col bg-canvas p-5 sm:p-6" aria-label={`${metric.label}: ${formatNumber(metric.value)} ${metric.unit}, ${meta.label}`}>
      <span aria-hidden className={`absolute inset-x-0 top-0 h-[3px] ${meta.bar}`} />
      <p className="truncate font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted" title={metric.label}>
        <span className="idx">{pad2(index)}</span> {metric.label}
      </p>
      <div className="mt-3">
        <StatusBadge tone={meta.tone} label={meta.label} />
      </div>
      <p className="mt-5 flex items-baseline gap-2 font-display font-medium leading-none text-ink">
        <span className="text-[3.25rem] tabular-nums tracking-tight sm:text-6xl">{formatNumber(shown)}</span>
        <span className="font-mono text-base text-muted">{metric.unit}</span>
      </p>
      <dl className="mt-auto grid grid-cols-2 gap-3 border-t hair pt-4 font-mono text-[0.6875rem] uppercase tracking-[0.1em]">
        <div>
          <dt className="text-muted">Target</dt>
          <dd className="mt-1 text-sm tabular-nums text-ink">
            {formatNumber(metric.target)} {metric.unit}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Δ Delta</dt>
          <dd className="mt-1 text-sm tabular-nums text-ink">{metric.trend || '—'}</dd>
        </div>
      </dl>
    </article>
  );
}

function KpiSkeleton() {
  return (
    <div aria-label="Memuat data KPI">
      <div className="grid grid-cols-1 border-l border-t hair sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="min-h-[232px] border-b border-r hair p-5 sm:p-6">
            <div className="skeleton h-3 w-2/3" />
            <div className="skeleton mt-6 h-12 w-1/2" />
            <div className="skeleton mt-10 h-8 w-full" />
          </div>
        ))}
      </div>
      <div className="mt-10">
        <div className="skeleton h-11 w-2/3 max-w-md" />
        <div className="skeleton mt-4 h-3 w-1/2" />
        <div className="skeleton mt-3 h-[260px] w-full" />
      </div>
    </div>
  );
}
