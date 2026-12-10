// ---- App Gateway (FR-02) ----
export type AppStatus = 'ACTIVE' | 'MAINTENANCE';
export interface AppConfig {
  id: string;
  index: string;
  name: string;
  category: string;
  description: string;
  url: string;
  status: AppStatus;
}

// ---- KPI telemetry (FR-03) ----
export type KpiPeriod = 'monthly' | 'quarterly' | 'ytd';
export type KpiStatus = 'ON_TARGET' | 'WARNING' | 'CRITICAL';
export type SourceMode = 'LIVE' | 'MOCK' | 'CACHED';

export interface KpiMetric {
  id: string;
  label: string;
  value: number;
  unit: string;
  target: number;
  trend: string;
  status: KpiStatus;
}

export interface KpiHistoryPoint {
  label: string;
  [metricId: string]: string | number;
}

export interface KpiPayload {
  lastUpdated: string;
  period: KpiPeriod;
  sourceMode: SourceMode;
  metrics: KpiMetric[];
  history: KpiHistoryPoint[];
}

// ---- Campaign (FR-04) ----
export type CampaignStatus = 'ON_TRACK' | 'COMPLETED' | 'PLANNED';
export interface Campaign {
  id: string;
  code: string;
  title: string;
  summary: string;
  status: CampaignStatus;
  progressPercent: number;
  owner: string;
  targetDate: string;
  details: string;
  referenceUrl: string;
}
export interface CampaignConfig {
  lastReviewed: string;
  items: Campaign[];
}

// ---- Team (FR-05) ----
export interface TeamMember {
  id: string;
  name: string;
  role: string;
  areaScope: string;
  photoUrl: string;
}
export interface TeamConfig {
  mission: string;
  capabilities: { code: string; label: string }[];
  members: TeamMember[];
}

// ---- Contact (FR-06) ----
export interface ContactEntry {
  id: string;
  label: string;
  value: string;
  type: 'phone' | 'email';
  priority: 'EMERGENCY' | 'NORMAL';
}
export interface ContactConfig {
  location: { name: string; detail: string; note: string };
  serviceHours: string;
  shifts: { id: string; label: string; hours: string }[];
  contacts: ContactEntry[];
  escalation: string[];
  reportAppId: string;
}
