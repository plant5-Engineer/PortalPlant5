import appsJson from '../config/apps.config.json';
import campaignsJson from '../config/campaigns.config.json';
import teamJson from '../config/team.config.json';
import contactJson from '../config/contact.config.json';
import type { AppConfig, CampaignConfig, ContactConfig, TeamConfig } from '../types';

// JSON is bundled at build time: invalid JSON fails `npm run build`
// instead of breaking the page in production.
export const apps = appsJson as AppConfig[];
export const campaignConfig = campaignsJson as CampaignConfig;
export const teamConfig = teamJson as TeamConfig;
export const contactConfig = contactJson as ContactConfig;
