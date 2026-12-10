import { AppGateway } from './components/AppGateway';
import { CampaignSection } from './components/CampaignSection';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { KpiCluster } from './components/KpiDashboard';
import { Navbar } from './components/Navbar';
import { TeamSection } from './components/TeamSection';
import { ToastProvider } from './components/Toast';
import { TrendTile } from './components/TrendChart';
import { KpiFeedProvider } from './hooks/KpiFeedContext';

/**
 * PRD v1.1 — single-page bento:
 *   row 1: hero + gateway + snapshot | KPI cluster (control + 4 LCD tiles)
 *   row 2: trend                     | campaigns
 *   row 3: team                      | contact & escalation
 * Every module keeps its own error boundary (FR-07).
 */
export default function App() {
  return (
    <ToastProvider>
      <div className="ambient" aria-hidden />
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap pt-5 outline-none">
        <KpiFeedProvider>
          <div className="bento grid gap-[var(--gap-tile)]">
            <div className="grid grid-cols-1 gap-[var(--gap-tile)] lg:grid-cols-2">
              <ErrorBoundary module="Application Gateway" sectionId="ringkasan">
                <AppGateway />
              </ErrorBoundary>
              <ErrorBoundary module="Dashboard KPI" sectionId="kpi">
                <KpiCluster />
              </ErrorBoundary>
            </div>
            <div className="grid grid-cols-1 gap-[var(--gap-tile)] lg:grid-cols-2">
              <ErrorBoundary module="Tren KPI" sectionId="tren">
                <TrendTile />
              </ErrorBoundary>
              <ErrorBoundary module="Campaign" sectionId="campaign">
                <CampaignSection />
              </ErrorBoundary>
            </div>
            <div className="grid grid-cols-1 gap-[var(--gap-tile)] lg:grid-cols-2">
              <ErrorBoundary module="Direktori Tim" sectionId="team">
                <TeamSection />
              </ErrorBoundary>
              <ErrorBoundary module="Kontak" sectionId="contact">
                <ContactSection />
              </ErrorBoundary>
            </div>
          </div>
        </KpiFeedProvider>
      </main>
      <Footer />
    </ToastProvider>
  );
}
