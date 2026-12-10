import { useState } from 'react';
import { teamConfig } from '../lib/config';
import { initials, safeHttpUrl } from '../lib/format';
import type { TeamMember } from '../types';

/** FR-05 (v1.1) — team tile: mission, capabilities, core members with geometric initials fallback. */
export function TeamSection({ className = '' }: { className?: string }) {
  const { mission, capabilities, members } = teamConfig;
  return (
    <section id="team" aria-labelledby="team-title" className={`tile tile-lg flex flex-col ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="label">Profil &amp; direktori tim</p>
          <h2 id="team-title" className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
            Maintenance Plant 5 Team
          </h2>
        </div>
        <span className="label pt-1">{members.length} personel</span>
      </div>
      <p className="mt-3 font-display text-[1.05rem] font-light leading-snug text-ink">{mission}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Kapabilitas tim">
        {capabilities.map((c) => (
          <li key={c.code} className="inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-1.5 text-xs text-ink">
            <span className="idx text-[0.6875rem]">{c.code}</span>
            {c.label}
          </li>
        ))}
      </ul>
      <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Anggota inti tim">
        {members.map((m) => (
          <li key={m.id}>
            <MemberRow member={m} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function MemberRow({ member: m }: { member: TeamMember }) {
  const src = safeHttpUrl(m.photoUrl) ?? (m.photoUrl && !m.photoUrl.includes(':') ? m.photoUrl : null);
  const [failed, setFailed] = useState(false);
  const showPhoto = !!src && !failed;

  return (
    <article className="panel group flex items-center gap-3 p-2.5">
      <div className="relative h-[52px] w-[44px] flex-none overflow-hidden rounded-[10px] bg-surface">
        {showPhoto ? (
          <img
            src={src}
            alt={`Foto ${m.name}`}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0"
          />
        ) : (
          <InitialsBlock name={m.name} />
        )}
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-ink">{m.name}</h3>
        <p className="truncate font-mono text-[0.6875rem] text-accent">{m.role}</p>
        <p className="truncate text-xs text-muted">{m.areaScope}</p>
      </div>
    </article>
  );
}

/** Geometric fallback: initials on #171F26 with #2DD4BF accents — never a broken image icon. */
function InitialsBlock({ name }: { name: string }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-[10px] border border-accent/50 bg-surface"
      role="img"
      aria-label={`Avatar inisial ${name}`}
    >
      <span aria-hidden className="absolute -right-px -top-px h-1.5 w-1.5 rounded-sm bg-accent" />
      <span className="font-display text-sm font-semibold tracking-wide text-ink">{initials(name)}</span>
    </div>
  );
}
