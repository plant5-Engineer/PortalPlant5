import { apps, contactConfig } from '../lib/config';
import { safeHttpUrl } from '../lib/format';
import { useToast } from './Toast';

/** FR-06 — location, shifts, click-to-copy contacts, quick link to App 01. */
export function ContactSection() {
  const toast = useToast();
  const c = contactConfig;
  const reportApp = apps.find((a) => a.id === c.reportAppId);
  const reportUrl = reportApp ? safeHttpUrl(reportApp.url) : null;
  const reportActive = reportApp?.status === 'ACTIVE' && !!reportUrl;

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-14 lg:py-16">
      <div className="wrap">
        <p className="kicker">
          <span className="idx">05</span> / 05 — Kanal Kontak &amp; Eskalasi
        </p>
        <h2 id="contact-title" className="section-title mt-3">
          Contact &amp; Escalation
        </h2>

        <div className="mt-8 grid grid-cols-1 border-l border-t hair md:grid-cols-2">
          {/* Left: location + shifts */}
          <div className="border-b border-r hair p-5 sm:p-8">
            <p className="kicker">Lokasi</p>
            <p className="mt-2 font-display text-2xl uppercase tracking-wide text-ink">{c.location.name}</p>
            <p className="mt-1 text-sm text-muted">{c.location.detail}</p>
            <p className="mt-2 text-sm text-muted">{c.location.note}</p>

            <p className="kicker mt-8">Jam layanan &amp; shift</p>
            <p className="mt-2 text-sm text-ink">{c.serviceHours}</p>
            <dl className="mt-4 border-t hair">
              {c.shifts.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-4 border-b hair py-2.5 font-mono text-sm">
                  <dt className="text-[0.75rem] uppercase tracking-[0.12em] text-muted">{s.label}</dt>
                  <dd className="tabular-nums text-ink">{s.hours}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: contacts + escalation */}
          <div className="border-b border-r hair p-5 sm:p-8">
            <p className="kicker">Kontak — klik untuk menyalin</p>
            <ul className="mt-3 border-t hair">
              {c.contacts.map((ct) => (
                <li key={ct.id} className="border-b hair">
                  <button
                    type="button"
                    onClick={() => toast.copy(ct.value, ct.type === 'email' ? 'EMAIL' : 'NOMOR')}
                    className="group flex min-h-[56px] w-full items-center justify-between gap-4 py-2 text-left transition-colors hover:bg-surface"
                    aria-label={`Salin ${ct.label}: ${ct.value}`}
                  >
                    <span className="min-w-0">
                      <span className={`block font-mono text-[0.6875rem] uppercase tracking-[0.12em] ${ct.priority === 'EMERGENCY' ? 'text-err-text' : 'text-muted'}`}>
                        {ct.priority === 'EMERGENCY' && '▲ '}
                        {ct.label}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-base text-ink tabular-nums sm:text-lg">{ct.value}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[0.6875rem] font-bold tracking-[0.1em] text-accent group-hover:text-ink">[ SALIN ]</span>
                  </button>
                </li>
              ))}
            </ul>

            <p className="kicker mt-8">Alur eskalasi</p>
            <ol className="mt-3 space-y-2">
              {c.escalation.map((e, i) => (
                <li key={i} className="flex gap-3 text-sm text-ink">
                  <span className="idx font-mono text-xs leading-5">{String(i + 1).padStart(2, '0')}</span>
                  <span>{e}</span>
                </li>
              ))}
            </ol>

            <div className="mt-8">
              {reportActive ? (
                <a href={reportUrl!} target="_blank" rel="noopener noreferrer" className="btn-primary w-full whitespace-normal text-center sm:w-auto" title={reportApp!.name}>
                  [ LAPORKAN GANGGUAN VIA APP {reportApp!.index} ↗ ]
                </a>
              ) : (
                <button type="button" disabled className="btn w-full whitespace-normal text-center sm:w-auto">
                  [ APLIKASI PELAPORAN {reportApp ? 'DALAM PEMELIHARAAN' : 'TIDAK DIKONFIGURASI'} ]
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
