import { useCallback, useEffect, useRef, useState } from 'react';
import type { KpiPayload, KpiPeriod } from '../types';
import {
  AUTO_REFRESH_MS,
  fetchKpi,
  getMock,
  isLiveConfigured,
  readCache,
  writeCache,
} from '../services/kpiService';

export type FeedPhase = 'loading' | 'ready' | 'empty' | 'error';
type LoadReason = 'initial' | 'manual' | 'auto';

export interface KpiFeedState {
  phase: FeedPhase;
  data: KpiPayload | null;
  /** When the portal last obtained this data (fetch time or cache time). */
  obtainedAt: string | null;
  /** Non-fatal problem to surface next to the data (e.g. fetch failed → cache). */
  notice: string | null;
  /** Fatal error (only in phase === 'error'). */
  error: string | null;
  refreshing: boolean;
  lastAttemptAt: number;
}

const initialState: KpiFeedState = {
  phase: 'loading',
  data: null,
  obtainedAt: null,
  notice: null,
  error: null,
  refreshing: false,
  lastAttemptAt: 0,
};

const withPhase = (data: KpiPayload) => (data.metrics.length === 0 ? 'empty' : 'ready') as FeedPhase;

/**
 * KPI feed with fallback chain LIVE → CACHED → MOCK, manual refresh and
 * 5-minute auto-refresh that pauses while the tab is hidden (Page Visibility API).
 */
export function useKpiFeed(period: KpiPeriod) {
  const [state, setState] = useState<KpiFeedState>(initialState);
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden');
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  const load = useCallback(
    async (reason: LoadReason) => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const now = Date.now();

      if (reason === 'initial') setState({ ...initialState, lastAttemptAt: now });
      else setState((s) => ({ ...s, refreshing: true, lastAttemptAt: now }));

      // --- No endpoint configured: MODE SIMULASI ---
      if (!isLiveConfigured) {
        const mock = getMock(period);
        if (ctrl.signal.aborted) return;
        setState({
          phase: mock ? withPhase(mock) : 'empty',
          data: mock,
          obtainedAt: new Date().toISOString(),
          notice: 'Endpoint KPI (VITE_KPI_API_URL) belum dikonfigurasi.',
          error: null,
          refreshing: false,
          lastAttemptAt: now,
        });
        return;
      }

      try {
        const live = await fetchKpi(period, ctrl.signal);
        if (ctrl.signal.aborted) return;
        writeCache(period, live);
        setState({
          phase: withPhase(live),
          data: live,
          obtainedAt: new Date().toISOString(),
          notice: null,
          error: null,
          refreshing: false,
          lastAttemptAt: now,
        });
      } catch (err) {
        if (ctrl.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Gagal memuat data KPI';
        const cache = readCache(period);

        if (cache) {
          setState({
            phase: withPhase(cache.payload),
            data: cache.payload,
            obtainedAt: cache.cachedAt,
            notice: `Gagal mengambil data live (${msg}). Menampilkan data terakhir.`,
            error: null,
            refreshing: false,
            lastAttemptAt: now,
          });
          return;
        }

        // Manual refresh without cache → explicit error state (FR-03 state 4).
        if (reason === 'manual') {
          setState({ ...initialState, phase: 'error', error: msg, lastAttemptAt: now });
          return;
        }

        // Auto refresh failure while showing data: keep data, flag as stale.
        const prev = stateRef.current;
        if (reason === 'auto' && prev.data) {
          setState({
            ...prev,
            data: { ...prev.data, sourceMode: prev.data.sourceMode === 'LIVE' ? 'CACHED' : prev.data.sourceMode },
            notice: `Auto-refresh gagal (${msg}). Menampilkan data terakhir.`,
            refreshing: false,
            lastAttemptAt: now,
          });
          return;
        }

        // Initial failure → mock fallback, clearly labelled.
        const mock = getMock(period);
        if (mock) {
          setState({
            phase: withPhase(mock),
            data: mock,
            obtainedAt: new Date().toISOString(),
            notice: `Gagal mengambil data live (${msg}). Menampilkan data simulasi.`,
            error: null,
            refreshing: false,
            lastAttemptAt: now,
          });
        } else {
          setState({ ...initialState, phase: 'error', error: msg, lastAttemptAt: now });
        }
      }
    },
    [period],
  );

  // Initial load + reload whenever the period changes.
  useEffect(() => {
    void load('initial');
    return () => abortRef.current?.abort();
  }, [load]);

  // Page Visibility API: pause polling while hidden.
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Auto-refresh scheduler: fires AUTO_REFRESH_MS after the last attempt; when
  // the tab becomes visible again after being hidden longer than that, it
  // refreshes immediately.
  const autoEnabled = isLiveConfigured;
  const { lastAttemptAt } = state;
  useEffect(() => {
    if (!autoEnabled || !visible || lastAttemptAt === 0) return;
    const wait = Math.max(0, lastAttemptAt + AUTO_REFRESH_MS - Date.now());
    const t = window.setTimeout(() => void load('auto'), wait);
    return () => window.clearTimeout(t);
  }, [autoEnabled, visible, lastAttemptAt, load]);

  const refresh = useCallback(() => void load('manual'), [load]);

  return {
    ...state,
    refresh,
    autoRefresh: {
      enabled: autoEnabled,
      paused: !visible,
      nextAt: autoEnabled && visible && lastAttemptAt ? lastAttemptAt + AUTO_REFRESH_MS : null,
    },
  };
}
