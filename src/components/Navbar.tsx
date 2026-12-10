import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const NAV_ITEMS = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'kpi', label: 'KPI' },
  { id: 'tren', label: 'Tren' },
  { id: 'campaign', label: 'Program kerja' },
  { id: 'team', label: 'Tim & kontak' },
] as const;

/**
 * FR-01 (v1.1) — sticky floating nav. Anchor shortcuts with a sliding pill on the
 * section in view (scroll-spy) and a zoom on hover. On narrow screens the links
 * scroll horizontally instead of collapsing into a drawer.
 */
export function Navbar() {
  const [active, setActive] = useState<string>(NAV_ITEMS[0].id);
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const lockUntil = useRef(0);

  const movePill = useCallback(() => {
    const list = listRef.current;
    const pill = pillRef.current;
    const link = list?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
    if (!list || !pill || !link) return;
    pill.style.width = `${link.offsetWidth}px`;
    pill.style.height = `${link.offsetHeight}px`; // 44px on mobile, 40px from sm
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
    // keep the active link visible when the list scrolls horizontally (mobile)
    if (list.scrollWidth > list.clientWidth) {
      const target = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
      list.scrollTo({ left: target, behavior: 'smooth' });
    }
  }, [active]);

  useLayoutEffect(movePill, [movePill]);

  useEffect(() => {
    const onResize = () => movePill();
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(movePill).catch(() => undefined);
    return () => window.removeEventListener('resize', onResize);
  }, [movePill]);

  // Scroll-spy: the section crossing the band 35%–45% from the top wins.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const tops = new Map<string, number | null>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => tops.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
        if (Date.now() < lockUntil.current) return;
        const best = [...tops.entries()].filter(([, t]) => t !== null).sort((a, b) => (a[1] as number) - (b[1] as number))[0];
        if (best) setActive(best[0]);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    );
    NAV_ITEMS.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 pt-3">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-canvas"
      >
        Lewati ke konten
      </a>
      <div className="wrap">
        <nav
          aria-label="Navigasi utama"
          className="flex h-[60px] items-center sm:h-14 justify-between gap-4 rounded-[26px] border border-hairline bg-canvas/80 py-2 pl-5 pr-2 shadow-[0_14px_30px_-20px_#000] backdrop-blur-md"
        >
          <a href="#ringkasan" className="hidden min-h-[44px] flex-none flex-col justify-center leading-none sm:flex">
            <span className="font-display text-base font-semibold tracking-tight text-ink">
              Maintenance <span className="text-accent">Plant 5</span>
            </span>
            <span className="mt-1 font-mono text-[0.625rem] text-muted">Engineering &amp; Infrastructure Div.</span>
          </a>
          <div ref={listRef} className="relative -my-1 flex min-w-0 gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span ref={pillRef} aria-hidden className="nav-pill" style={{ top: 4 }} />
            {NAV_ITEMS.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="nav-link"
                aria-current={active === n.id ? 'location' : undefined}
                onClick={() => {
                  lockUntil.current = Date.now() + 1200;
                  setActive(n.id);
                }}
              >
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
