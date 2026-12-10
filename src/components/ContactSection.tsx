import { apps, contactConfig } from '../lib/config';
import { safeHttpUrl } from '../lib/format';
import { useToast } from './Toast';

/** FR-06 (v1.1) — contact & escalation tile: location, shifts, click-to-copy contacts, quick link to App 01. */
export function ContactSection({ className = '' }: { className?: string }) {
  const toast = useToast();
  const c = contactConfig;
  const reportApp = apps.find((a) => a.id === c.reportAppId);
  const reportUrl = reportApp ? safeHttpUrl(reportApp.url) : null;
  const reportActive = reportApp?.status === 'ACTIVE' && !!reportUrl;
  const emergency = c.contacts.find((ct) => ct.priority === 'EMERGENCY');

  return (
    <section id="contact" aria-labelledby="contact-title" className={`tile tile-lg flex flex-col ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="label">Kanal kontak &amp; eskalasi</p>
          <h2 id="contact-title" className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
            Contact &amp; escalation
          </h2>
        </div>
        <span className="label pt-1">{c.serviceHours.includes('24/7') ? '24/7' : ''}</span>
      </div>

      {emergency && (
        <button
          type="button"
          onClick={() => toast.copy(emergency.value, 'Nomor darurat')}
          className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-err/50 bg-err/[0.07] px-4 py-3 text-left transition-colors hover:bg-err/[0.12]"
          aria-label={`Salin ${emergency.label}: ${emergency.value}`}
        >
          <span>
            <span className="block font-mono text-[0.6875rem] text-err-text">▲ {emergency.label}</span>
            <span className="mt-1 block font-mono text-2xl font-semibold tabular-nums text-ink">Ext. {emergency.value}</span>
          </span>
          <span className="font-mono text-xs font-semibold text-err-text">Salin</span>
        </button>
      )}

      <ul className="mt-3 grid grid-cols-1 gap-2">
        {c.contacts
          .filter((ct) => ct !== emergency)
          .map((ct) => (
            <li key={ct.id}>
              <button
                type="button"
                onClick={() => toast.copy(ct.value, ct.type === 'email' ? 'Email' : 'Nomor')}
                className="panel group flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors hover:border-accent/50 hover:bg-raised"
                aria-label={`Salin ${ct.label}: ${ct.value}`}
              >
                <span className="min-w-0">
                  <span className="block font-mono text-[0.6875rem] text-muted">{ct.label}</span>
                  <span className="block truncate font-mono text-sm text-ink">{ct.value}</span>
                </span>
                <span className="font-mono text-xs font-semibold text-accent group-hover:text-ink">Salin</span>
              </button>
            </li>
          ))}
      </ul>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="label">Lokasi</p>
          <p className="mt-1 text-sm font-semibold text-ink">{c.location.name}</p>
          <p className="text-xs text-muted">{c.location.detail}</p>
          <p className="mt-1 text-xs text-muted">{c.location.note}</p>
        </div>
        <div>
          <p className="label">Shift &amp; jam layanan</p>
          <dl className="mt-1 grid gap-0.5 font-mono text-xs">
            {c.shifts.map((s) => (
              <div key={s.id} className="flex justify-between gap-3">
                <dt className="text-muted">{s.label.charAt(0) + s.label.slice(1).toLowerCase()}</dt>
                <dd className="tabular-nums text-ink">{s.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-4">
        <p className="label">Alur eskalasi</p>
        <ol className="mt-2 space-y-1.5">
          {c.escalation.map((e, i) => (
            <li key={i} className="flex gap-3 text-sm text-ink">
              <span className="idx text-xs leading-5">{String(i + 1).padStart(2, '0')}</span>
              <span>{e}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 lg:mt-auto lg:pt-5">
        {reportActive ? (
          <a href={reportUrl!} target="_blank" rel="noopener noreferrer" className="btn-primary w-full whitespace-normal text-center" title={reportApp!.name}>
            Laporkan gangguan via App {reportApp!.index} <span className="arr">↗</span>
          </a>
        ) : (
          <button type="button" disabled className="btn w-full whitespace-normal text-center">
            Aplikasi pelaporan {reportApp ? 'dalam pemeliharaan' : 'tidak dikonfigurasi'}
          </button>
        )}
      </div>
    </section>
  );
}
