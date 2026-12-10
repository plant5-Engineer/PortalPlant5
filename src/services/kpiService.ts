import mockJson from '../config/kpi.mock.json';
import type { KpiHistoryPoint, KpiMetric, KpiPayload, KpiPeriod, KpiStatus, SourceMode } from '../types';

/**
 * Read-only KPI adapter (FR-03).
 * - LIVE:   GET ${VITE_KPI_API_URL}?period=<period>
 * - CACHED: last successful LIVE payload per period (localStorage)
 * - MOCK:   src/config/kpi.mock.json (clearly labelled in the UI)
 * No credentials/tokens are ever sent or stored client-side (NFR-02).
 */

export const KPI_API_URL: string = (import.meta.env.VITE_KPI_API_URL ?? '').trim();
export const isLiveConfigured = KPI_API_URL.length > 0;
export const AUTO_REFRESH_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10_000;
const CACHE_PREFIX = 'plant5.kpi.cache.v1.';

export const PERIODS: { id: KpiPeriod; label: string }[] = [
  { id: 'monthly', label: 'BULANAN' },
  { id: 'quarterly', label: 'KUARTALAN' },
  { id: 'ytd', label: 'YTD' },
];

const STATUSES: KpiStatus[] = ['ON_TARGET', 'WARNING', 'CRITICAL'];
const PERIOD_IDS: KpiPeriod[] = ['monthly', 'quarterly', 'ytd'];

export class KpiDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KpiDataError';
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function validateMetric(raw: unknown, i: number): KpiMetric {
  if (!isObj(raw)) throw new KpiDataError(`metrics[${i}] bukan objek`);
  const { id, label, value, unit, target, trend, status } = raw;
  if (typeof id !== 'string' || !id) throw new KpiDataError(`metrics[${i}].id tidak valid`);
  if (typeof label !== 'string') throw new KpiDataError(`metrics[${i}].label tidak valid`);
  if (!isNum(value)) throw new KpiDataError(`metrics[${i}].value harus angka`);
  if (!isNum(target)) throw new KpiDataError(`metrics[${i}].target harus angka`);
  if (!STATUSES.includes(status as KpiStatus)) throw new KpiDataError(`metrics[${i}].status tidak dikenal`);
  return {
    id,
    label,
    value,
    target,
    unit: typeof unit === 'string' ? unit : '',
    trend: typeof trend === 'string' ? trend : '',
    status: status as KpiStatus,
  };
}

function validateHistory(raw: unknown): KpiHistoryPoint[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new KpiDataError('history harus array');
  return raw.map((p, i) => {
    if (!isObj(p) || typeof p.label !== 'string') throw new KpiDataError(`history[${i}] tidak valid`);
    const point: KpiHistoryPoint = { label: p.label };
    for (const [k, v] of Object.entries(p)) if (k !== 'label' && isNum(v)) point[k] = v;
    return point;
  });
}

/** Strict validation of the data contract; throws KpiDataError on mismatch. */
export function validatePayload(raw: unknown, period: KpiPeriod, sourceMode: SourceMode): KpiPayload {
  if (!isObj(raw)) throw new KpiDataError('Respons bukan objek JSON');
  if (!Array.isArray(raw.metrics)) throw new KpiDataError('Field "metrics" tidak ditemukan');
  const lastUpdated = typeof raw.lastUpdated === 'string' ? raw.lastUpdated : '';
  if (lastUpdated && Number.isNaN(new Date(lastUpdated).getTime())) throw new KpiDataError('lastUpdated bukan tanggal ISO-8601');
  const p = PERIOD_IDS.includes(raw.period as KpiPeriod) ? (raw.period as KpiPeriod) : period;
  return {
    lastUpdated,
    period: p,
    sourceMode, // decided by how the data was obtained, never trusted from the payload
    metrics: raw.metrics.map(validateMetric),
    history: validateHistory(raw.history).slice(-6),
  };
}

export async function fetchKpi(period: KpiPeriod, outerSignal?: AbortSignal): Promise<KpiPayload> {
  if (!isLiveConfigured) throw new KpiDataError('VITE_KPI_API_URL belum diatur');
  const url = new URL(KPI_API_URL, window.location.href);
  url.searchParams.set('period', period);

  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  outerSignal?.addEventListener('abort', onAbort);
  const timer = window.setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url.href, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: ctrl.signal,
    });
    if (!res.ok) throw new KpiDataError(`HTTP ${res.status} ${res.statusText}`.trim());
    let json: unknown;
    try {
      json = await res.json();
    } catch {
      throw new KpiDataError('Respons bukan JSON yang valid');
    }
    return validatePayload(json, period, 'LIVE');
  } catch (err) {
    if (outerSignal?.aborted) throw err;
    if (ctrl.signal.aborted) throw new KpiDataError(`Timeout ${FETCH_TIMEOUT_MS / 1000} detik`);
    if (err instanceof KpiDataError) throw err;
    throw new KpiDataError('Jaringan tidak terjangkau atau diblokir CORS');
  } finally {
    window.clearTimeout(timer);
    outerSignal?.removeEventListener('abort', onAbort);
  }
}

// ---------------- Cache ----------------
interface CacheEntry {
  cachedAt: string;
  payload: KpiPayload;
}

export function readCache(period: KpiPeriod): CacheEntry | null {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + period);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry;
    return { cachedAt: entry.cachedAt, payload: validatePayload(entry.payload, period, 'CACHED') };
  } catch {
    return null;
  }
}

export function writeCache(period: KpiPeriod, payload: KpiPayload): void {
  try {
    const entry: CacheEntry = { cachedAt: new Date().toISOString(), payload };
    window.localStorage.setItem(CACHE_PREFIX + period, JSON.stringify(entry));
  } catch {
    /* storage full / disabled: ignore */
  }
}

// ---------------- Mock ----------------
export function getMock(period: KpiPeriod): KpiPayload | null {
  const m = mockJson as unknown as {
    history: unknown;
    periods: Partial<Record<KpiPeriod, { lastUpdated: string; metrics: unknown }>>;
  };
  const block = m.periods[period];
  if (!block) return null;
  return validatePayload({ ...block, period, history: m.history }, period, 'MOCK');
}
