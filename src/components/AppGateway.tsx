import { apps } from '../lib/config';
import { hostOf, safeHttpUrl } from '../lib/format';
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

/** FR-02 — compact hero + 3-card quick-launch gateway (above the fold at 1280×720). */
export function AppGateway() {
  const active = apps.filter((a) => a.status === 'ACTIVE').length;
  return (
    <section id="gateway" aria-labelledby="gateway-title" className="border-b hair">
      <div className="wrap pb-10 pt-6 sm:pt-8 lg:pb-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker">
              <span className="text-accent">◆</span> PLANT 05 — OPERATIONAL PORTAL
            </p>
            <h1
              id="gateway-title"
              className="mt-2 font-display text-[2.25rem] font-medium uppercase leading-[0.95] tracking-wide text-ink sm:text-5xl"
            >
              Reliability &amp; Maintenance <span className="text-accent">Hub</span>
            </h1>
          </div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] lg:text-right">
            <dt className="text-muted">Aplikasi aktif</dt>
            <dd className="text-ink tabular-nums">
              <span className={active === apps.length ? 'text-ok' : 'text-warn'}>{String(active).padStart(2, '0')}</span> / {String(apps.length).padStart(2, '0')}
            </dd>
            <dt className="text-muted">Hari ini</dt>
            <dd className="text-ink">{TODAY.format(new Date())}</dd>
          </dl>
        </div>

        <ul className="mt-6 grid grid-cols-1 border-l border-t hair md:grid-cols-2 lg:grid-cols-3" aria-label="Aplikasi operasional">
          {apps.map((app, i) => (
            <li
              key={app.id}
              className={`border-b border-r hair ${i === apps.length - 1 && apps.length % 2 === 1 ? 'md:col-span-2 lg:col-span-1' : ''}`}
            >
              <AppCard app={app} total={apps.length} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function AppCard({ app, total }: { app: AppConfig; total: number }) {
  const toast = useToast();
  const url = safeHttpUrl(app.url);
  const isActive = app.status === 'ACTIVE' && url !== null;
  const isMaint = app.status === 'MAINTENANCE';

  return (
    <article className="group relative flex h-full flex-col bg-canvas p-5 transition-colors hover:bg-surface sm:p-6">
      <span aria-hidden className={`absolute inset-x-0 top-0 h-[2px] ${isActive ? 'bg-accent/0 group-hover:bg-accent' : 'bg-warn/70'}`} />
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-xs tracking-[0.14em]">
          <span className="idx text-base font-bold">{app.index}</span>
          <span className="text-muted"> / {String(total).padStart(2, '0')}</span>
          <span className="ml-3 text-muted">{app.category}</span>
        </p>
        {isMaint ? <StatusBadge tone="warn" label="MAINTENANCE" /> : <StatusBadge tone="ok" label="ACTIVE" />}
      </div>

      <h2 className="mt-4 font-display text-2xl font-medium uppercase leading-tight tracking-wide text-ink">{app.name}</h2>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{app.description}</p>
      <p className="mt-4 truncate font-mono text-[0.6875rem] text-muted" title={url ?? app.url}>
        ↳ {url ? hostOf(url) : 'URL tidak valid di apps.config.json'}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {isActive ? (
          <a href={url!} target="_blank" rel="noopener noreferrer" className="btn-primary min-w-[11rem] flex-1 px-3">
            [ BUKA APLIKASI ↗ ]
            <span className="sr-only"> {app.name} (tab baru)</span>
          </a>
        ) : (
          <button type="button" disabled className="btn min-w-[11rem] flex-1 px-3" aria-label={`${app.name}: dalam pemeliharaan`}>
            [ DALAM PEMELIHARAAN ]
          </button>
        )}
        <button
          type="button"
          className="btn-ghost px-3"
          disabled={!url}
          onClick={() => url && toast.copy(url, 'URL')}
          aria-label={`Salin URL ${app.name}`}
        >
          [ SALIN URL ]
        </button>
      </div>
    </article>
  );
}
