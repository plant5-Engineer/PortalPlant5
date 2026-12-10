import { useKpi } from '../hooks/KpiFeedContext';
import { apps, campaignConfig } from '../lib/config';
import { hostOf, pad2, safeHttpUrl } from '../lib/format';
import type { AppConfig } from '../types';
import { StatusBadge } from './StatusBadge';
import { useToast } from './Toast';

const TODAY = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

/**
 * FR-02 (v1.1) — hero tile of the bento: title + compact 3-app gateway.
 * Shares the first screen with the KPI cluster.
 */
export function AppGateway({ className = '' }: { className?: string }) {
  const active = apps.filter((a) => a.status === 'ACTIVE').length;
  return (
    <section
      id="ringkasan"
      aria-labelledby="gateway-title"
      className={`tile tile-lg flex flex-col !p-6 sm:!p-7 ${className}`}
    >
      <p className="label !text-accent">◆ Plant 05 — Operational portal</p>
      <h1 id="gateway-title" className="mt-3 font-display text-[2.25rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl xl:text-[3.1rem]">
        Reliability &amp; Maintenance{' '}
        <span className="bg-gradient-to-r from-accent to-[#5EEAD4] bg-clip-text text-transparent">Hub</span>
      </h1>
      <p className="mt-3 max-w-[46ch] text-[0.975rem] text-muted">
        Satu pintu untuk tiga aplikasi pemeliharaan, telemetri kinerja, dan program kerja Plant 5.
      </p>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs">
        <div className="flex gap-2">
          <dt className="text-muted">Aplikasi aktif</dt>
          <dd className="tabular-nums text-ink">
            <span className={active === apps.length ? 'text-ok' : 'text-warn'}>{pad2(active)}</span> / {pad2(apps.length)}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">Hari ini</dt>
          <dd className="text-ink">{TODAY.format(new Date())}</dd>
        </div>
      </dl>

      <ul className="mt-5 grid grid-cols-1 gap-2.5 lg:mt-4" aria-label="Aplikasi operasional">
        {apps.map((app) => (
          <li key={app.id}>
            <AppRow app={app} />
          </li>
        ))}
      </ul>

      <Snapshot />
    </section>
  );
}

/** Management snapshot: KPI status counts + campaign progress (fills the hero tile under the gateway). */
function Snapshot() {
  const { phase, data } = useKpi();
  const metrics = phase === 'ready' && data ? data.metrics : [];
  const count = (s: string) => metrics.filter((m) => m.status === s).length;
  const items = campaignConfig.items;
  const done = items.filter((c) => c.status === 'COMPLETED').length;
  const cells: { label: string; value: string; tone: string; href: string }[] = [
    { label: 'KPI on target', value: metrics.length ? `${count('ON_TARGET')}/${metrics.length}` : '—', tone: 'text-ok', href: '#kpi' },
    { label: 'KPI warning', value: metrics.length ? String(count('WARNING')) : '—', tone: 'text-warn', href: '#kpi' },
    { label: 'KPI critical', value: metrics.length ? String(count('CRITICAL')) : '—', tone: 'text-err-text', href: '#kpi' },
    { label: 'Program selesai', value: `${done}/${items.length}`, tone: 'text-accent', href: '#campaign' },
  ];
  return (
    <div className="mt-5 lg:mt-4">
      <p className="label">
        Snapshot {data?.sourceMode === 'MOCK' ? <span className="text-warn">· data simulasi</span> : null}
      </p>
      <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cells.map((c) => (
          <a key={c.label} href={c.href} className="panel block px-3 py-2.5 lg:py-2 transition-colors hover:border-accent/50">
            <dt className="font-mono text-[0.6875rem] text-muted">{c.label}</dt>
            <dd className={`mt-0.5 font-display text-2xl font-semibold tabular-nums ${c.tone}`}>{c.value}</dd>
          </a>
        ))}
      </dl>
    </div>
  );
}

function AppRow({ app }: { app: AppConfig }) {
  const toast = useToast();
  const url = safeHttpUrl(app.url);
  const isActive = app.status === 'ACTIVE' && url !== null;
  const isMaint = app.status === 'MAINTENANCE';

  return (
    <article className="panel grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-2.5 pl-4 pr-2.5 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <span className="idx text-sm">{app.index}</span>
      <div className="min-w-0">
        <h2 className="truncate text-[0.95rem] font-semibold text-ink" title={app.name}>{app.name}</h2>
        <p className="mt-1 flex min-w-0 items-center gap-2 font-mono text-[0.6875rem] text-muted" title={url ?? app.url}>
          {isMaint ? <StatusBadge tone="warn" label="Maintenance" /> : <StatusBadge tone="ok" label="Active" />}
          <span className="truncate">
            {app.category.charAt(0) + app.category.slice(1).toLowerCase()} · {url ? hostOf(url) : 'URL tidak valid'}
          </span>
        </p>
      </div>
      <div className="col-span-2 flex justify-end gap-2 sm:col-span-1">
        <button
          type="button"
          className="btn-ghost min-h-[44px] px-3 text-xs lg:min-h-[40px]"
          disabled={!url}
          onClick={() => url && toast.copy(url, 'URL')}
          aria-label={`Salin URL ${app.name}`}
          title="Salin URL"
        >
          Salin
        </button>
        {isActive ? (
          <a href={url!} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-[44px] px-3.5 lg:min-h-[40px] text-[0.8125rem]">
            Buka <span className="arr">↗</span>
            <span className="sr-only"> {app.name} (tab baru)</span>
          </a>
        ) : (
          <button type="button" disabled className="btn min-h-[44px] px-3.5 lg:min-h-[40px] text-[0.8125rem]" aria-label={`${app.name}: dalam pemeliharaan`}>
            Dalam pemeliharaan
          </button>
        )}
      </div>
    </article>
  );
}
