import {
  Activity,
  Briefcase,
  Building2,
  ClipboardList,
  ExternalLink,
  FileEdit,
  FolderTree,
  Globe,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Quote,
  Settings,
  Sparkles,
  ToggleRight,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {SeoHead} from '../components/SeoHead';
import {AdminActivityLogs} from '../components/admin/AdminActivityLogs';
import {AdminAiAssistant} from '../components/admin/AdminAiAssistant';
import {AdminBusinessInfoManager} from '../components/admin/AdminBusinessInfoManager';
import {AdminCategoriesManager} from '../components/admin/AdminCategoriesManager';
import {AdminContentManager} from '../components/admin/AdminContentManager';
import {AdminEnquiriesManager} from '../components/admin/AdminEnquiriesManager';
import {AdminFormsBuilder} from '../components/admin/AdminFormsBuilder';
import {AdminOverview} from '../components/admin/AdminOverview';
import {AdminPriceManager} from '../components/admin/AdminPriceManager';
import {AdminSeoManager} from '../components/admin/AdminSeoManager';
import {AdminSettingsPanel} from '../components/admin/AdminSettingsPanel';
import {AdminServicesManager} from '../components/admin/AdminServicesManager';
import {AdminStatusManager} from '../components/admin/AdminStatusManager';
import {AdminTestimonialsManager} from '../components/admin/AdminTestimonialsManager';
import {useAuth} from '../context/AuthContext';
import {useBusinessConfig} from '../context/BusinessConfigContext';

type AdminTab =
  | 'dashboard'
  | 'ai-assistant'
  | 'services'
  | 'categories'
  | 'forms'
  | 'pricing'
  | 'status'
  | 'enquiries'
  | 'business'
  | 'content'
  | 'seo'
  | 'testimonials'
  | 'logs'
  | 'settings';

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
  {id: 'ai-assistant', label: 'AI Business Assistant', icon: Sparkles},
  {id: 'services', label: 'Services Management', icon: Briefcase},
  {id: 'categories', label: 'Categories Management', icon: FolderTree},
  {id: 'forms', label: 'Forms Builder', icon: ClipboardList},
  {id: 'pricing', label: 'Price Management', icon: IndianRupee},
  {id: 'status', label: 'Status Management', icon: ToggleRight},
  {id: 'enquiries', label: 'Customer Enquiries', icon: Inbox},
  {id: 'business', label: 'Business Information', icon: Building2},
  {id: 'content', label: 'Website Content', icon: FileEdit},
  {id: 'seo', label: 'SEO & Meta Tags', icon: Globe},
  {id: 'testimonials', label: 'Testimonials', icon: Quote},
  {id: 'logs', label: 'Activity Logs', icon: Activity},
  {id: 'settings', label: 'Settings', icon: Settings},
];

export function AdminDashboardPage() {
  const {user, authReady, isAuthorizedAdmin, isAllowlistedUser, logout} = useAuth();
  const {config} = useBusinessConfig();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const loggingOutRef = useRef(false);

  const handleLogout = async () => {
    loggingOutRef.current = true;
    await logout();
    navigate('/', {replace: true});
  };

  // Enforce verified administrator authorization from AuthContext (cached in sessionStorage)
  useEffect(() => {
    if (!authReady || loggingOutRef.current) return;
    if (!isAuthorizedAdmin) {
      if (user && !isAllowlistedUser) {
        void logout().finally(() => {
          navigate('/', {
            replace: true,
            state: {unauthorizedAdminRedirect: true},
          });
        });
        return;
      }
      navigate('/admin/login', {replace: true});
    }
  }, [authReady, user, isAuthorizedAdmin, isAllowlistedUser, logout, navigate]);

  if (!isAuthorizedAdmin) {
    return null;
  }

  const selectTab = (tab: string) => {
    setActiveTab(tab as AdminTab);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const renderSidebarNav = () => (
    <nav aria-label="Admin Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const selected = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => selectTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left cursor-pointer ${
              selected
                ? 'bg-blue-950 text-white'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}

      <div className="pt-3 mt-3 border-t border-slate-200">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 rounded-lg transition-colors text-left cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <SeoHead
        title={`Admin Dashboard | ${config.englishName}`}
        description="Complete operations and website content admin console."
      />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-5 border-b border-slate-200">
          <p className="font-display text-base font-bold text-blue-950 truncate">
            {config.marathiName}
          </p>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            Admin Console · {config.englishName}
          </p>
        </div>

        {renderSidebarNav()}

        <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs space-y-1">
          <p className="text-slate-500">Signed in as</p>
          <p className="font-mono font-semibold text-slate-800 truncate">{user?.email}</p>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Admin Header Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation drawer"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Admin Dashboard'}
              </p>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-blue-900 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg whitespace-nowrap"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 shadow-xl z-10">
              <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-blue-950 truncate">
                    {config.marathiName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation drawer"
                  className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarNav()}
            </div>
          </div>
        )}

        {/* Active Panel Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <AdminOverview onNavigate={selectTab} />}
          {activeTab === 'ai-assistant' && <AdminAiAssistant onNavigate={selectTab} />}
          {activeTab === 'services' && <AdminServicesManager />}
          {activeTab === 'categories' && <AdminCategoriesManager />}
          {activeTab === 'forms' && <AdminFormsBuilder />}
          {activeTab === 'pricing' && <AdminPriceManager />}
          {activeTab === 'status' && <AdminStatusManager />}
          {activeTab === 'enquiries' && <AdminEnquiriesManager />}
          {activeTab === 'business' && <AdminBusinessInfoManager />}
          {activeTab === 'content' && <AdminContentManager />}
          {activeTab === 'seo' && <AdminSeoManager />}
          {activeTab === 'testimonials' && <AdminTestimonialsManager />}
          {activeTab === 'logs' && <AdminActivityLogs />}
          {activeTab === 'settings' && <AdminSettingsPanel />}
        </main>
      </div>
    </div>
  );
}
