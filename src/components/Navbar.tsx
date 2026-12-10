import { useEffect, useState } from 'react';

export const NAV_ITEMS = [
  { id: 'gateway', label: 'GATEWAY' },
  { id: 'kpi', label: 'KPI' },
  { id: 'campaign', label: 'CAMPAIGN' },
  { id: 'team', label: 'TEAM' },
  { id: 'contact', label: 'CONTACT' },
] as const;

/** FR-01 — sticky 64px top nav, bracket anchors, mobile drawer < 768px. */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('gateway');

  // Scroll-spy: highlight the section crossing the upper third of the viewport.
  useEffect(() => {
    const sections = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    if (sections.length === 0 || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-64px 0px -60% 0px', threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Close drawer on ESC and when resizing up to desktop.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 768px)');
    const onMq = () => mq.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  const linkCls = (id: string) =>
    `font-mono text-[0.75rem] font-bold uppercase tracking-[0.12em] transition-colors ${
      active === id ? 'text-accent' : 'text-muted hover:text-ink'
    }`;

  return (
    <>
    <header className="sticky top-0 z-50 h-16 border-b hair bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[80] focus:bg-accent focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-canvas"
      >
        Lewati ke konten
      </a>
      <nav className="wrap flex h-16 items-center justify-between gap-6" aria-label="Navigasi utama">
        <a href="#gateway" className="group flex min-h-[44px] min-w-0 flex-col justify-center leading-none" onClick={() => setOpen(false)}>
          <span className="font-display text-lg font-semibold uppercase tracking-[0.06em] text-ink sm:text-xl">
            Maintenance <span className="text-accent">Plant 5</span>
          </span>
          <span className="mt-1 truncate font-mono text-[0.625rem] uppercase tracking-[0.16em] text-muted">
            Engineering &amp; Infrastructure Div.
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex lg:gap-3">
          {NAV_ITEMS.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} className={`${linkCls(n.id)} inline-flex min-h-[44px] items-center px-2`} aria-current={active === n.id ? 'location' : undefined}>
                <span aria-hidden className="text-accent/70">[</span>
                <span className="px-1.5">{n.label}</span>
                <span aria-hidden className="text-accent/70">]</span>
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="btn-ghost px-3 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span aria-hidden className="relative block h-3 w-5">
            <span className={`absolute left-0 h-[2px] w-5 bg-current transition-transform ${open ? 'top-[5px] rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 top-[5px] h-[2px] w-5 bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span className={`absolute left-0 h-[2px] w-5 bg-current transition-transform ${open ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
          </span>
          <span>MENU</span>
        </button>
      </nav>

    </header>
      {/* Mobile drawer — outside <header>: backdrop-filter would become the containing block of position:fixed */}
      <div
        id="mobile-drawer"
        className={`fixed inset-x-0 bottom-0 top-16 z-40 bg-canvas md:hidden ${open ? 'block' : 'hidden'}`}
      >
        <ul className="wrap divide-y divide-[color:var(--border-hairline)] border-b hair">
          {NAV_ITEMS.map((n, i) => (
            <li key={n.id}>
              <a
                href={`#${n.id}`}
                onClick={() => setOpen(false)}
                className="flex min-h-[56px] items-center gap-4 py-3"
                aria-current={active === n.id ? 'location' : undefined}
              >
                <span className="idx text-xs">0{i + 1}</span>
                <span className={`font-display text-2xl uppercase tracking-wide ${active === n.id ? 'text-accent' : 'text-ink'}`}>
                  {n.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
