import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { AutomationPage } from './pages/automation';
import { DashboardPage } from './pages/dashboard';
import { LibraryPage } from './pages/library';
import { ExportPage } from './pages/export';
import { LogPage } from './pages/logs';
import { RecordPage } from './pages/record';
import { LoginPage } from './pages/login';

const App: React.FC = () => {
  const [user, setUser] = useState<{ name: string } | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [recordFilter, setRecordFilter] = useState('');
  const [recordChannelFilter, setRecordChannelFilter] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  interface NavigateOptions {
    statusFilter?: string;
    channelStatusFilter?: string;
  }

  const handleLogin = (userData: { name: string }) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handlePageChange = (page: string, options?: NavigateOptions) => {
    setCurrentPage(page);
    setSidebarOpen(false);
    if (page === 'record' && options) {
      if (options.statusFilter !== undefined) setRecordFilter(options.statusFilter);
      if (options.channelStatusFilter !== undefined) setRecordChannelFilter(options.channelStatusFilter);
    } else if (page !== 'record') {
      setRecordFilter('');
      setRecordChannelFilter('');
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handlePageChange} />;
      case 'automation':
        return <AutomationPage />;
      case 'library':
        return <LibraryPage />;
      case 'export':
        return <ExportPage />;
      case 'record':
        return <RecordPage defaultStatusFilter={recordFilter} defaultChannelStatusFilter={recordChannelFilter} />;
      case 'logs':
        return <LogPage />;
      default:
        return (
          <div className="py-20 text-center">
            <h2 className="text-2xl font-bold text-base-content">{currentPage} 椤甸潰</h2>
            <p className="mt-2 text-base-content/60">姝ら〉闈㈡鍦ㄨ浆鎹腑...</p>
          </div>
        );
    }
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-base-100">
      {/* mobile mask */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <Sidebar activePage={currentPage} onNavigate={handlePageChange} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed((v) => !v)} onLogout={() => setUser(null)} />
      <div className={`relative flex flex-col flex-1 min-w-0 overflow-y-auto transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-65'}`}>
        <button
          type="button"
          className="fixed top-4 left-4 z-30 lg:hidden btn btn-ghost btn-sm px-2"
          onClick={() => setSidebarOpen((v) => !v)}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        <div className="flex-1 p-4 pt-14 md:p-6 md:pt-6 lg:p-10">
          {renderPage()}
        </div>
      </div>
    </div>
  );
};

export default App;