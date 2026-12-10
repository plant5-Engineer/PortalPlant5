import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useKpi } from '../hooks/KpiFeedContext';
import { useReveal } from '../hooks/useReveal';
import { formatDateTime, pad2 } from '../lib/format';
import { isLiveConfigured, PERIODS } from '../services/kpiService';
import type { KpiMetric, KpiStatus, SourceMode } from '../types';
import { StatusBadge, type Tone } from './StatusBadge';

const STATUS_META: Record<KpiStatus, { tone: Tone; label: string; attr: 'ok' | 'warn' | 'err' }> = {
  ON_TARGET: { tone: 'ok', label: 'On target', attr: 'ok' },
  WARNING: { tone: 'warn', label: 'Warning', attr: 'warn' },
  CRITICAL: { tone: 'err', label: 'Critical', attr: 'err' },
};
const SOURCE_META: Record<SourceMode, { tone: Tone; label: string }> = {
  LIVE: { tone: 'ok', label: 'Live data' },
  CACHED: { tone: 'warn', label: 'Data terakhir' },
  MOCK: { tone: 'warn', label: 'Mode simulasi' },
};

/**
 * FR-03 (v1.1) — KPI cluster of the first bento row: telemetry control tile +
 * 4 LCD meter tiles. Loading / live / fallback / error / empty states.
 */
export function KpiCluster({ className = '' }: { className?: string }) {
  const feed = useKpi();
  const { phase, data, refreshing, period, setPeriod } = feed;
  const mode = data?.sourceMode;
  const degraded = (mode === 'MOCK' || mode === 'CACHED') && phase !== 'loading';

  return (
    <section id="kpi" aria-labelledby="kpi-title" className={`grid grid-cols-1 gap-[var(--gap-tile)] sm:grid-cols-2 ${className}`}>
      {/* Control tile */}
      <div className="tile tile-lg sm:col-span-2 !p-5 lg:!py-4" data-status={degraded ? 'warn' : undefined}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label">Monitoring pencapaian &amp; evaluasi kinerja</p>
            <h2 id="kpi-title" className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
              Performance telemetry
            </h2>
          </div>
          {mode ? <StatusBadge {...SOURCE_META[mode]} pulse={mode === 'LIVE'} /> : <span className="label">—</span>}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 lg:mt-3">
          <div role="radiogroup" aria-label="Periode KPI" className="seg">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={period === p.id} onClick={() => setPeriod(p.id)} className="seg-item">
                {p.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn-ghost ml-auto min-h-[44px]" onClick={feed.refresh} disabled={phase === 'loading' || refreshing} aria-busy={refreshing}>
            {refreshing ? (
              <>
                <span aria-hidden className="inline-block h-3 w-3 rounded-full border-2 border-current border-r-transparent [animation:spin_0.8s_linear_infinite]" />
                Sinkronisasi…
              </>
            ) : (
              <>
                <span aria-hidden>↻</span> Refresh
              </>
            )}
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-x-4 lg:mt-3 gap-y-1 font-mono text-xs sm:grid-cols-3">
          <Meta label="Data per">{data?.lastUpdated ? formatDateTime(data.lastUpdated) : '—'}</Meta>
          <Meta label={mode === 'CACHED' ? 'Disimpan' : 'Diambil'}>{feed.obtainedAt ? formatDateTime(feed.obtainedAt) : '—'}</Meta>
          <Meta label="Auto-refresh">
            <AutoRefreshLabel {...feed.autoRefresh} />
          </Meta>
        </dl>

        {degraded && (
          <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-warn/60 bg-warn/[0.08] px-4 py-3 lg:mt-3 lg:py-2.5">
            <span aria-hidden className="text-warn">▲</span>
            <div className="text-sm lg:text-[0.8125rem] lg:leading-snug">
              <p className="font-semibold text-warn">
                {mode === 'MOCK' ? 'Mode simulasi — bukan data kinerja aktual' : 'Data terakhir — bukan data real-time'}
              </p>
              <p className="mt-0.5 text-muted">
                {feed.notice}
                {mode === 'MOCK' && ' Angka di bawah adalah data contoh dan tidak boleh dipakai untuk evaluasi kinerja.'}
                {mode === 'MOCK' && !isLiveConfigured && ' Atur VITE_KPI_API_URL lalu build ulang.'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Body by phase */}
      {phase === 'loading' && [0, 1, 2, 3].map((i) => <KpiSkeleton key={i} />)}

      {phase === 'error' && (
        <div role="alert" className="tile sm:col-span-2" data-status="err">
          <p className="label !text-err-text">▲ Fetch error</p>
          <h3 className="mt-2 font-display text-xl font-semibold text-ink">Data KPI gagal dimuat</h3>
          <p className="mt-2 text-sm text-muted">
            Penyebab: <span className="font-mono text-ink">{feed.error}</span>. Tidak ada data tersimpan (cache) untuk periode ini. Periksa koneksi
            intranet atau status endpoint KPI.
          </p>
          <button type="button" className="btn-ghost mt-4" onClick={feed.refresh}>
            Coba lagi
          </button>
        </div>
      )}

      {phase === 'empty' && (
        <div className="tile flex min-h-[200px] items-center justify-center sm:col-span-2">
          <p className="font-mono text-sm text-muted">Data KPI belum tersedia untuk periode ini.</p>
        </div>
      )}

      {phase === 'ready' && data && data.metrics.map((m, i) => <KpiTile key={`${period}-${m.id}`} metric={m} index={i + 1} />)}
    </section>
  );
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-2 sm:flex-col sm:gap-0.5">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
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

  if (!enabled) return <span className="text-muted">Nonaktif</span>;
  if (paused) return <span className="text-warn">Dijeda</span>;
  if (!nextAt) return <span className="text-muted">—</span>;
  const s = Math.max(0, Math.round((nextAt - now) / 1000));
  return (
    <span className="tabular-nums" aria-label={`Refresh berikutnya dalam ${Math.floor(s / 60)} menit ${s % 60} detik`}>
      T-{pad2(Math.floor(s / 60))}:{pad2(s % 60)}
    </span>
  );
}

/** LCD digits use '.' as decimal separator: the seven-segment font has no comma (PRD v1.1, D.2). */
const lcdText = (v: number) => v.toFixed(1);

function KpiTile({ metric, index }: { metric: KpiMetric; index: number }) {
  const meta = STATUS_META[metric.status];
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const revealed = useRef(false);
  const raf = useRef(0);

  // Count from the currently displayed number to `to` (0 → value on first reveal,
  // old → new value after a refresh). Reduced motion: jump straight to the value.
  const animateTo = (to: number) => {
    cancelAnimationFrame(raf.current);
    const set = (v: number) => {
      shownRef.current = v;
      setShown(v);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(to);
      return;
    }
    const from = shownRef.current;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 900);
      set(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const ref = useReveal<HTMLDivElement>(() => {
    revealed.current = true;
    animateTo(metric.value);
  });
  // Refresh / auto-refresh keeps this tile mounted: follow the new value (PR #2 review P1).
  useEffect(() => {
    if (revealed.current) animateTo(metric.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metric.value]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const text = lcdText(shown);
  const finalText = lcdText(metric.value);
  return (
    <div ref={ref} className="reveal flex" style={{ ['--i' as string]: index }}>
    <article
      className="tile flex min-h-[236px] flex-1 flex-col !p-5 lg:min-h-0 lg:!px-5 lg:!py-3.5"
      data-status={meta.attr}
      aria-label={`${metric.label}: ${finalText.replace('.', ',')} ${metric.unit}, ${meta.label}`}
    >
      <div className="flex min-h-[40px] items-start justify-between gap-2 lg:min-h-0">
        <h3 className="text-[0.875rem] font-semibold leading-snug text-ink lg:text-[0.8125rem]">{metric.label}</h3>
        <StatusBadge tone={meta.tone} label={meta.label} />
      </div>
      <div className="lcd mt-3 flex items-end justify-between gap-2 lg:mb-3 lg:mt-2.5 lg:!py-2.5" data-status={meta.attr}>
        <span className="lcd-digits text-[2.6rem] sm:text-[2.75rem] lg:text-[2.25rem] tv:text-[3.25rem]" aria-hidden>
          <span className="lcd-ghost">{finalText.replace(/\d/g, '8')}</span>
          <span className="lcd-value">{text.padStart(finalText.length, '!')}</span>
        </span>
        <span className="lcd-unit pb-1 text-sm">{metric.unit}</span>
      </div>
      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-hairline pt-3 lg:pt-2 font-mono text-[0.6875rem]">
        <div>
          <dt className="text-muted">Target</dt>
          <dd className="mt-0.5 text-sm tabular-nums text-ink">
            {metric.target.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} {metric.unit}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Δ periode lalu</dt>
          <dd className="mt-0.5 text-sm tabular-nums text-ink">{metric.trend || '—'}</dd>
        </div>
      </dl>
    </article>
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="tile flex min-h-[236px] flex-col !p-5" aria-hidden>
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton mt-4 h-[76px] w-full" />
      <div className="skeleton mt-auto h-8 w-full" />
    </div>
  );
}
