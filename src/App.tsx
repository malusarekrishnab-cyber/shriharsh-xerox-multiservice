import {Loader2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {BrowserRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {FloatingWhatsApp} from './components/FloatingWhatsApp';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PublicAiAssistant} from './components/PublicAiAssistant';
import {ShopSettingsModal} from './components/ShopSettingsModal';
import {AuthProvider, useAuth} from './context/AuthContext';
import {BusinessConfigProvider} from './context/BusinessConfigContext';
import {LanguageProvider} from './context/LanguageContext';
import {SiteDataProvider} from './context/SiteDataContext';
import {AboutPage} from './pages/AboutPage';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {AdminLoginPage} from './pages/AdminLoginPage';
import {ContactPage} from './pages/ContactPage';
import {FormsPage} from './pages/FormsPage';
import {HomePage} from './pages/HomePage';
import {PrivacyPolicyPage} from './pages/PrivacyPolicyPage';
import {ServiceDetailPage} from './pages/ServiceDetailPage';
import {ServicesPage} from './pages/ServicesPage';

function AdminAuthLoader() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#F5F8FC]">
      <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-[#1769AA]" />
        <span>Verifying administrator authorization...</span>
      </div>
    </div>
  );
}

function AdminLoginRoute() {
  const {user, authReady, isAuthorizedAdmin, isAllowlistedUser} = useAuth();

  if (!authReady && !isAuthorizedAdmin) {
    return <AdminAuthLoader />;
  }

  if (authReady && user && !isAllowlistedUser) {
    return (
      <Navigate
        to="/"
        replace
        state={{unauthorizedAdminRedirect: true}}
      />
    );
  }

  if (isAuthorizedAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <AdminLoginPage />;
}

function AdminDashboardRoute() {
  const {user, authReady, isAuthorizedAdmin, isAllowlistedUser} = useAuth();

  if (!authReady && !isAuthorizedAdmin) {
    return <AdminAuthLoader />;
  }

  if (authReady && user && !isAllowlistedUser) {
    return (
      <Navigate
        to="/"
        replace
        state={{unauthorizedAdminRedirect: true}}
      />
    );
  }

  if (!isAuthorizedAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <AdminDashboardPage />;
}

function AdminLegacyRedirect() {
  const {authReady, isAuthorizedAdmin} = useAuth();

  if (!authReady && !isAuthorizedAdmin) {
    return <AdminAuthLoader />;
  }

  return (
    <Navigate
      to={isAuthorizedAdmin ? '/admin/dashboard' : '/admin/login'}
      replace
    />
  );
}

function AppShell() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const location = useLocation();
  const {isAuthorizedAdmin} = useAuth();
  const isAdminConsole =
    location.pathname.startsWith('/admin/dashboard') && isAuthorizedAdmin;

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  if (isAdminConsole) {
    return (
      <Routes>
        <Route path="/admin/dashboard" element={<AdminDashboardRoute />} />
        <Route path="*" element={<AdminDashboardRoute />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-slate-900">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <OfflineIndicator />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/forms" element={<FormsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/admin" element={<AdminLegacyRedirect />} />
          <Route path="/admin/login" element={<AdminLoginRoute />} />
          <Route path="/admin/dashboard" element={<AdminDashboardRoute />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <PublicAiAssistant />
      <FloatingWhatsApp />
      <ShopSettingsModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <SiteDataProvider>
          <BusinessConfigProvider>
            <BrowserRouter>
              <AppShell />
            </BrowserRouter>
          </BusinessConfigProvider>
        </SiteDataProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
