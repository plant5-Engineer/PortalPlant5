import { createContext, useContext, useState, type ReactNode } from 'react';
import type { KpiPeriod } from '../types';
import { useKpiFeed } from './useKpiFeed';

type Feed = ReturnType<typeof useKpiFeed> & { period: KpiPeriod; setPeriod: (p: KpiPeriod) => void };

const Ctx = createContext<Feed | null>(null);

/** One KPI feed shared by the KPI cluster and the trend tile (they sit in different bento rows). */
export function KpiFeedProvider({ children }: { children: ReactNode }) {
  const [period, setPeriod] = useState<KpiPeriod>('monthly');
  const feed = useKpiFeed(period);
  return <Ctx.Provider value={{ ...feed, period, setPeriod }}>{children}</Ctx.Provider>;
}

export function useKpi(): Feed {
  const v = useContext(Ctx);
  if (!v) throw new Error('useKpi must be used inside <KpiFeedProvider>');
  return v;
}
