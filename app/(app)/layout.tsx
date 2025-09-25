'use client';
import type { ReactNode } from 'react';
// import { AuthGuard } from '../lib/auth/mock-auth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useState, useEffect } from 'react';
import PerformanceMonitor from './components/PerformanceMonitor';
// i18n retiré

const navigation = [
  { nameKey: 'navigation.dashboard', href: '/dashboard', icon: '📊' },
  { nameKey: 'navigation.invoices', href: '/stripe/invoices', icon: '🧾' },
  { nameKey: 'navigation.deliveries', href: '/deliveries', icon: '🚚' },
  { nameKey: 'navigation.clients', href: '/clients', icon: '👥' },
  { nameKey: 'navigation.catalog', href: '/catalog', icon: '📦' },
  { nameKey: 'navigation.settings', href: '/settings', icon: '⚙️' },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse"></div>
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center transition-all duration-200 hover:scale-105"
      aria-label={`Basculer vers le mode ${isDark ? 'clair' : 'sombre'}`}
    >
      <span className="text-lg">{isDark ? '🌙' : '☀️'}</span>
    </button>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-dvh flex custom-scroll">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 
        border-r border-slate-200 dark:border-slate-700 shadow-sm transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0 lg:top-0 lg:h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              I
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">Invoicera</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Invoice Management</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          <nav className="space-y-2 flex-1">
            {navigation.map(item => {
              const isActive = pathname.includes(item.href);
              return (
                <Link
                  key={item.nameKey}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-white hover:shadow-sm'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.href === '/dashboard'
                    ? 'Dashboard'
                    : item.href === '/stripe/invoices'
                      ? 'Factures'
                      : item.href === '/deliveries'
                        ? 'Livraisons'
                        : item.href === '/clients'
                          ? 'Clients'
                          : item.href === '/catalog'
                            ? 'Catalogue'
                            : item.href === '/settings'
                              ? 'Paramètres'
                              : item.nameKey}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-slate-900 dark:to-slate-900 lg:ml-0 custom-scroll overflow-y-auto">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Invoicera</h1>
          <ThemeToggle />
        </div>

        <div className="p-4 lg:p-8">{children}</div>
      </main>

      {/* Performance Monitor - seulement en développement */}
      <PerformanceMonitor />
    </div>
  );
}
