type Tone = 'ok' | 'warn' | 'err' | 'accent' | 'muted';

const toneClass: Record<Tone, string> = {
  ok: 'border-ok/50 text-ok',
  warn: 'border-warn/60 text-warn',
  err: 'border-err/70 text-err-text',
  accent: 'border-accent/50 text-accent',
  muted: 'border-hairline text-muted',
};
const dotClass: Record<Tone, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  err: 'bg-err',
  accent: 'bg-accent',
  muted: 'bg-muted',
};

/** Status is always conveyed by text + colour (never colour alone). */
export function StatusBadge({ tone, label, pulse = false }: { tone: Tone; label: string; pulse?: boolean }) {
  return (
    <span className={`badge ${toneClass[tone]}`}>
      <span aria-hidden className={`h-1.5 w-1.5 ${dotClass[tone]} ${pulse ? 'motion-safe:animate-pulse' : ''}`} />
      {label}
    </span>
  );
}

export type { Tone };
