import { useMemo, useState } from 'react';
import { campaignConfig } from '../lib/config';
import { formatDate, pad2, safeHttpUrl } from '../lib/format';
import type { Campaign, CampaignStatus } from '../types';
import { useReveal } from '../hooks/useReveal';
import { Modal } from './Modal';
import { StatusBadge, type Tone } from './StatusBadge';

type Filter = 'ALL' | CampaignStatus;
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'ALL', label: 'Semua' },
  { id: 'ON_TRACK', label: 'On track' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'PLANNED', label: 'Planned' },
];
const STATUS_META: Record<CampaignStatus, { tone: Tone; label: string; rgb: string }> = {
  ON_TRACK: { tone: 'ok', label: 'On track', rgb: 'var(--rgb-ok)' },
  COMPLETED: { tone: 'accent', label: 'Completed', rgb: 'var(--rgb-accent)' },
  PLANNED: { tone: 'muted', label: 'Planned', rgb: 'var(--rgb-muted)' },
};

const clampPct = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? Math.round(n) : 0));

/** FR-04 (v1.1) — campaign tile: status filter, compact indexed rows, detail drawer. */
export function CampaignSection({ className = '' }: { className?: string }) {
  const items = campaignConfig.items;
  const [filter, setFilter] = useState<Filter>('ALL');
  const [openId, setOpenId] = useState<string | null>(null);
  const listRef = useReveal<HTMLDivElement>();

  // Index numbers stay stable (position in config), regardless of filter.
  const indexed = useMemo(() => items.map((c, i) => ({ c, n: i + 1 })), [items]);
  const visible = filter === 'ALL' ? indexed : indexed.filter(({ c }) => c.status === filter);
  const counts = useMemo(() => {
    const r: Record<Filter, number> = { ALL: items.length, ON_TRACK: 0, COMPLETED: 0, PLANNED: 0 };
    items.forEach((c) => (r[c.status] = (r[c.status] ?? 0) + 1));
    return r;
  }, [items]);
  const open = indexed.find(({ c }) => c.id === openId);

  return (
    <section id="campaign" aria-labelledby="campaign-title" className={`tile tile-lg flex flex-col ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="label">Program kerja Plant 5</p>
          <h2 id="campaign-title" className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
            Campaign program kerja
          </h2>
        </div>
        {campaignConfig.lastReviewed && (
          <p className="label pt-1">
            Ditinjau <span className="text-ink">{formatDate(campaignConfig.lastReviewed)}</span>
          </p>
        )}
      </div>

      <div role="radiogroup" aria-label="Filter status program kerja" className="seg mt-4 self-start">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={filter === f.id} onClick={() => setFilter(f.id)} className="seg-item">
            {f.label} <span className="tabular-nums opacity-70">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      <div ref={listRef} className="mt-4 flex-1">
        {visible.length === 0 ? (
          <div className="panel p-8 text-center">
            <p className="font-mono text-sm text-muted">Tidak ada program kerja dengan status ini.</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => setFilter('ALL')}>
              Reset filter
            </button>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-2" aria-label="Daftar program kerja">
            {visible.map(({ c, n }) => (
              <li key={c.id}>
                <CampaignRow campaign={c} n={n} onOpen={() => setOpenId(c.id)} />
              </li>
            ))}
          </ol>
        )}
      </div>

      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open?.c.title ?? ''}
        kicker={open ? `${pad2(open.n)} / ${pad2(items.length)} — ${open.c.code}` : undefined}
      >
        {open && <CampaignDetail c={open.c} />}
      </Modal>
    </section>
  );
}

function ProgressBar({ pct, status }: { pct: number; status: CampaignStatus }) {
  return (
    <div className="flex items-center gap-3">
      <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progres">
        <div className="fill" style={{ ['--p' as string]: `${pct}%`, ['--pc' as string]: STATUS_META[status].rgb }} />
      </div>
      <span className="w-11 text-right font-mono text-sm font-semibold tabular-nums text-ink">{pct}%</span>
    </div>
  );
}

function CampaignRow({ campaign: c, n, onOpen }: { campaign: Campaign; n: number; onOpen: () => void }) {
  const pct = clampPct(c.progressPercent);
  const meta = STATUS_META[c.status];
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="panel group grid w-full grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 gap-y-2 px-3.5 py-3 text-left transition-colors hover:border-accent/50 hover:bg-raised sm:grid-cols-[2.25rem_minmax(0,1fr)_9.5rem_auto] sm:items-center"
    >
      <span className="font-display text-2xl font-light leading-none text-accent">{pad2(n)}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.6875rem] text-muted">{c.code}</span>
          <StatusBadge tone={meta.tone} label={meta.label} />
        </span>
        <span className="mt-1 block truncate text-[0.9rem] font-semibold text-ink" title={c.title}>
          {c.title}
        </span>
        <span className="block font-mono text-[0.6875rem] text-muted">
          PIC {c.owner} · Target {formatDate(c.targetDate)}
        </span>
      </span>
      <span className="col-span-2 sm:col-span-1">
        <ProgressBar pct={pct} status={c.status} />
      </span>
      <span className="hidden font-mono text-xs font-semibold text-accent transition-transform duration-300 group-hover:translate-x-1 sm:inline">
        Detail →
      </span>
    </button>
  );
}

function CampaignDetail({ c }: { c: Campaign }) {
  const pct = clampPct(c.progressPercent);
  const ref = safeHttpUrl(c.referenceUrl);
  const meta = STATUS_META[c.status];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge tone={meta.tone} label={meta.label} />
      </div>
      <div>
        <p className="label">Progres</p>
        <div className="in mt-2">
          <ProgressBar pct={pct} status={c.status} />
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="panel p-3">
          <dt className="text-muted">PIC</dt>
          <dd className="mt-1 text-sm text-ink">{c.owner}</dd>
        </div>
        <div className="panel p-3">
          <dt className="text-muted">Target tanggal</dt>
          <dd className="mt-1 text-sm text-ink">{formatDate(c.targetDate)}</dd>
        </div>
      </dl>
      <div>
        <p className="label">Ringkasan</p>
        <p className="mt-2 text-ink">{c.summary}</p>
      </div>
      <div>
        <p className="label">Deskripsi lengkap</p>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{c.details}</p>
      </div>
      <div>
        <p className="label">Dokumen referensi</p>
        {ref ? (
          <a href={ref} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3">
            Buka dokumen <span className="arr">↗</span>
          </a>
        ) : (
          <p className="mt-2 font-mono text-sm text-muted">Tidak ada tautan dokumen.</p>
        )}
      </div>
    </div>
  );
}
