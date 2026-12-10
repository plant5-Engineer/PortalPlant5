import { useState } from 'react';
import { teamConfig } from '../lib/config';
import { initials, pad2, safeHttpUrl } from '../lib/format';
import type { TeamMember } from '../types';

/** FR-05 — mission/capabilities + core team grid with geometric initial fallback. */
export function TeamSection() {
  const { mission, capabilities, members } = teamConfig;
  return (
    <section id="team" aria-labelledby="team-title" className="border-b hair py-14 lg:py-16">
      <div className="wrap">
        <p className="kicker">
          <span className="idx">04</span> / 05 — Profil &amp; Direktori Tim
        </p>
        <h2 id="team-title" className="section-title mt-3">
          Maintenance Plant 5 Team
        </h2>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12">
          <p className="font-display text-2xl font-light leading-snug text-ink sm:text-3xl">
            <span aria-hidden className="text-accent">“</span>
            {mission}
            <span aria-hidden className="text-accent">”</span>
          </p>
          <ul className="border-t hair" aria-label="Kapabilitas tim">
            {capabilities.map((c) => (
              <li key={c.code} className="flex items-center gap-4 border-b hair py-3">
                <span className="idx w-8 font-mono text-sm font-bold">{c.code}</span>
                <span className="text-sm text-ink">{c.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <ul className="mt-12 grid grid-cols-1 border-l border-t hair sm:grid-cols-2 lg:grid-cols-4" aria-label="Anggota inti tim">
          {members.map((m, i) => (
            <li key={m.id} className="border-b border-r hair">
              <MemberCard member={m} n={i + 1} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MemberCard({ member: m, n }: { member: TeamMember; n: number }) {
  const src = safeHttpUrl(m.photoUrl) ?? (m.photoUrl && !m.photoUrl.includes(':') ? m.photoUrl : null);
  const [failed, setFailed] = useState(false);
  const showPhoto = !!src && !failed;

  return (
    <article className="group bg-canvas p-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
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
        <span className="absolute left-0 top-0 bg-canvas px-2 py-1 font-mono text-[0.6875rem] text-accent">{pad2(n)}</span>
      </div>
      <h3 className="mt-4 font-display text-lg uppercase leading-tight tracking-wide text-ink">{m.name}</h3>
      <p className="mt-1 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-accent">{m.role}</p>
      <p className="mt-1 text-sm text-muted">{m.areaScope}</p>
    </article>
  );
}

/** Geometric fallback: initials on #171F26 with #2DD4BF accents — never a broken image icon. */
function InitialsBlock({ name }: { name: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-surface" role="img" aria-label={`Avatar inisial ${name}`}>
      <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 80 100" preserveAspectRatio="none">
        <line x1="0" y1="100" x2="80" y2="0" stroke="rgba(237,242,247,0.06)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
        <line x1="40" y1="0" x2="40" y2="100" stroke="rgba(237,242,247,0.06)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="50" x2="80" y2="50" stroke="rgba(237,242,247,0.06)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative flex aspect-square w-1/2 items-center justify-center border border-accent">
        <span className="absolute -right-[5px] -top-[5px] h-2 w-2 bg-accent" aria-hidden />
        <span className="absolute -bottom-[5px] -left-[5px] h-2 w-2 bg-accent" aria-hidden />
        <span className="font-display text-4xl font-medium tracking-wider text-ink tv:text-5xl">{initials(name)}</span>
      </div>
    </div>
  );
}
