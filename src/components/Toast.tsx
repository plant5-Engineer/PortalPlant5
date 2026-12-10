import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { copyText } from '../lib/clipboard';

type Tone = 'ok' | 'err';
interface ToastMsg {
  id: number;
  text: string;
  tone: Tone;
}
interface ToastApi {
  show: (text: string, tone?: Tone) => void;
  /** Copy to clipboard and confirm with a toast. */
  copy: (value: string, label: string) => Promise<void>;
}

const ToastContext = createContext<ToastApi | null>(null);
const TOAST_MS = 3000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((text: string, tone: Tone = 'ok') => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), text, tone });
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  const copy = useCallback(
    async (value: string, label: string) => {
      const ok = await copyText(value);
      if (ok) show(`${label} disalin — ${value}`);
      else show(`Gagal menyalin ${label}. Salin manual: ${value}`, 'err');
    },
    [show],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={{ show, copy }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4"
      >
        {toast && (
          <div
            key={toast.id}
            className={`pointer-events-auto flex max-w-xl items-start gap-3 rounded-xl border bg-surface px-4 py-3 font-mono text-[0.8125rem] text-ink shadow-[0_12px_32px_rgba(0,0,0,0.45)] [animation:toast-in_160ms_ease-out] ${
              toast.tone === 'ok' ? 'border-accent' : 'border-err'
            }`}
          >
            <span aria-hidden className={toast.tone === 'ok' ? 'text-accent' : 'text-err-text'}>
              {toast.tone === 'ok' ? '■' : '▲'}
            </span>
            <span className="break-all">{toast.text}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
