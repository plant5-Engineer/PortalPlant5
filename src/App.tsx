import { AppGateway } from './components/AppGateway';
import { CampaignSection } from './components/CampaignSection';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { KpiDashboard } from './components/KpiDashboard';
import { Navbar } from './components/Navbar';
import { TeamSection } from './components/TeamSection';
import { ToastProvider } from './components/Toast';

export default function App() {
  return (
    <ToastProvider>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <ErrorBoundary module="APPLICATION GATEWAY" sectionId="gateway">
          <AppGateway />
        </ErrorBoundary>
        <ErrorBoundary module="DASHBOARD KPI" sectionId="kpi">
          <KpiDashboard />
        </ErrorBoundary>
        <ErrorBoundary module="CAMPAIGN" sectionId="campaign">
          <CampaignSection />
        </ErrorBoundary>
        <ErrorBoundary module="DIREKTORI TIM" sectionId="team">
          <TeamSection />
        </ErrorBoundary>
        <ErrorBoundary module="KONTAK" sectionId="contact">
          <ContactSection />
        </ErrorBoundary>
      </main>
      <Footer />
    </ToastProvider>
  );
}
