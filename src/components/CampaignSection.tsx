import { useMemo, useState } from 'react';
import { campaignConfig } from '../lib/config';
import { formatDate, pad2, safeHttpUrl } from '../lib/format';
import type { Campaign, CampaignStatus } from '../types';
import { Modal } from './Modal';
import { StatusBadge, type Tone } from './StatusBadge';

type Filter = 'ALL' | CampaignStatus;
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'ALL', label: 'SEMUA' },
  { id: 'ON_TRACK', label: 'ON TRACK' },
  { id: 'COMPLETED', label: 'COMPLETED' },
  { id: 'PLANNED', label: 'PLANNED' },
];
const STATUS_META: Record<CampaignStatus, { tone: Tone; label: string; bar: string }> = {
  ON_TRACK: { tone: 'ok', label: 'ON TRACK', bar: 'bg-ok' },
  COMPLETED: { tone: 'accent', label: 'COMPLETED', bar: 'bg-accent' },
  PLANNED: { tone: 'muted', label: 'PLANNED', bar: 'bg-muted' },
};

const clampPct = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? Math.round(n) : 0));

/** FR-04 — indexed campaign list, client-side status filter, detail drawer. */
export function CampaignSection() {
  const items = campaignConfig.items;
  const [filter, setFilter] = useState<Filter>('ALL');
  const [openId, setOpenId] = useState<string | null>(null);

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
    <section id="campaign" aria-labelledby="campaign-title" className="border-b hair py-14 lg:py-16">
      <div className="wrap">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">
              <span className="idx">03</span> / 05 — Program Kerja Plant 5
            </p>
            <h2 id="campaign-title" className="section-title mt-3">
              Campaign Program Kerja
            </h2>
            {campaignConfig.lastReviewed && (
              <p className="mt-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-muted">
                Ditinjau terakhir: <span className="text-ink">{formatDate(campaignConfig.lastReviewed)}</span>
              </p>
            )}
          </div>
          <div role="radiogroup" aria-label="Filter status program kerja" className="flex flex-wrap border-l border-t hair">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={`min-h-[44px] border-b border-r hair px-3 font-mono text-[0.75rem] font-bold tracking-[0.1em] transition-colors ${
                  filter === f.id ? 'bg-ink text-canvas' : 'text-muted hover:text-ink'
                }`}
              >
                {f.label} <span className="tabular-nums opacity-70">({counts[f.id]})</span>
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="mt-8 border border-dashed hair bg-surface p-10 text-center">
            <p className="font-mono text-sm text-muted">Tidak ada program kerja dengan status ini.</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => setFilter('ALL')}>
              [ RESET FILTER ]
            </button>
          </div>
        ) : (
          <ol className="mt-8 border-t hair" aria-label="Daftar program kerja">
            {visible.map(({ c, n }) => (
              <li key={c.id} className="border-b hair">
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
      <div
        className="relative h-2 flex-1 bg-raised"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Progres"
      >
        <div className={`absolute inset-y-0 left-0 ${STATUS_META[status].bar}`} style={{ width: `${pct}%` }} />
        {[25, 50, 75].map((t) => (
          <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-canvas" style={{ left: `${t}%` }} />
        ))}
      </div>
      <span className="w-12 text-right font-mono text-sm tabular-nums text-ink">{pct}%</span>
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
      className="group grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-3 px-1 py-5 text-left transition-colors hover:bg-surface sm:px-3 lg:grid-cols-[3.5rem_minmax(0,1fr)_14rem_9rem_auto] lg:items-center lg:gap-x-6"
    >
      <span className="idx font-display text-3xl font-light leading-none lg:text-4xl">{pad2(n)}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted">{c.code}</span>
          <StatusBadge tone={meta.tone} label={meta.label} />
        </span>
        <span className="mt-1.5 block font-display text-xl uppercase leading-tight tracking-wide text-ink">{c.title}</span>
        <span className="mt-1 block text-sm text-muted">{c.summary}</span>
      </span>
      <span className="col-span-2 lg:col-span-1">
        <ProgressBar pct={pct} status={c.status} />
      </span>
      <span className="col-span-2 font-mono text-[0.6875rem] uppercase tracking-[0.1em] text-muted lg:col-span-1">
        <span className="block">PIC · <span className="normal-case text-ink">{c.owner}</span></span>
        <span className="mt-1 block">TGT · <span className="text-ink">{formatDate(c.targetDate)}</span></span>
      </span>
      <span className="col-span-2 font-mono text-[0.75rem] font-bold tracking-[0.1em] text-accent group-hover:text-ink lg:col-span-1">
        [ DETAIL ]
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
        <p className="kicker">Progres</p>
        <div className="mt-2">
          <ProgressBar pct={pct} status={c.status} />
        </div>
      </div>
      <dl className="grid grid-cols-2 border-l border-t hair font-mono text-[0.6875rem] uppercase tracking-[0.12em]">
        <div className="border-b border-r hair p-3">
          <dt className="text-muted">PIC</dt>
          <dd className="mt-1 text-sm normal-case tracking-normal text-ink">{c.owner}</dd>
        </div>
        <div className="border-b border-r hair p-3">
          <dt className="text-muted">Target tanggal</dt>
          <dd className="mt-1 text-sm tracking-normal text-ink">{formatDate(c.targetDate)}</dd>
        </div>
      </dl>
      <div>
        <p className="kicker">Ringkasan</p>
        <p className="mt-2 text-ink">{c.summary}</p>
      </div>
      <div>
        <p className="kicker">Deskripsi lengkap</p>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">{c.details}</p>
      </div>
      <div>
        <p className="kicker">Dokumen referensi</p>
        {ref ? (
          <a href={ref} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3">
            [ BUKA DOKUMEN ↗ ]
          </a>
        ) : (
          <p className="mt-2 font-mono text-sm text-muted">Tidak ada tautan dokumen.</p>
        )}
      </div>
    </div>
  );
}
