import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { PanelLeft } from 'lucide-react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((p) => !p)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main className="min-w-0 flex-1">
          <div className="no-print border-b border-line bg-surface/60">
            <div className="flex items-center justify-between gap-3 px-5 py-2.5 sm:px-8 xl:px-12">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open dashboard menu"
                  className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink lg:hidden"
                >
                  <PanelLeft className="h-3.5 w-3.5" />
                  <span>Menu</span>
                </button>
                <span className="font-mono text-[8.5px] font-medium uppercase tracking-micro text-faint">
                  Citizen profile
                </span>
                {user?.state && (
                  <>
                    <span className="hidden h-3 w-px bg-line sm:block" aria-hidden="true" />
                    <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted sm:inline">
                      {user.state}
                    </span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Signed in
              </span>
            </div>
          </div>

          <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 xl:px-12">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
