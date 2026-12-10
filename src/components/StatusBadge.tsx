type Tone = 'ok' | 'warn' | 'err' | 'accent' | 'muted';

const toneClass: Record<Tone, string> = {
  ok: 'border-ok/45 bg-ok/[0.08] text-ok',
  warn: 'border-warn/50 bg-warn/[0.08] text-warn',
  err: 'border-err/55 bg-err/[0.08] text-err-text',
  accent: 'border-accent/45 bg-accent/[0.08] text-accent',
  muted: 'border-hairline text-muted',
};

/** Status is always conveyed by text + colour (never colour alone). */
export function StatusBadge({ tone, label, pulse = false }: { tone: Tone; label: string; pulse?: boolean }) {
  return (
    <span className={`badge ${toneClass[tone]}`}>
      <span aria-hidden className="badge-dot bg-current" style={pulse ? { animation: 'live-pulse 2s ease-in-out infinite' } : undefined} />
      {label}
    </span>
  );
}

export type { Tone };
