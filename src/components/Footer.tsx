export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none select-none whitespace-nowrap text-center font-display font-semibold leading-[0.8] tracking-[-0.04em] text-ink"
        style={{ opacity: 0.05, fontSize: 'clamp(4rem, 19vw, 22rem)' }}
      >
        PLANT 05
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-hairline py-6 font-mono text-xs text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Maintenance Plant 5 Team · Dept of Maintenance 2 · Engineering &amp; Infrastructure Div.</p>
        <p>Portal read-only · v{__APP_VERSION__}</p>
      </div>
    </footer>
  );
}
