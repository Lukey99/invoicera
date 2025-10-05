import React, { memo, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePageOptimization } from '../hooks/usePageOptimization';

interface NavigationItem {
  name: string;
  href: string;
  icon: string;
  description: string;
  badge?: string | number;
}

interface OptimizedNavigationProps {
  className?: string;
}

const OptimizedNavigation = memo<OptimizedNavigationProps>(({ className = '' }) => {
  const pathname = usePathname();
  const { trackUserAction } = usePageOptimization({
    pageName: 'navigation',
    enableAnalytics: true,
    enablePerformanceTracking: false,
    enableErrorTracking: false,
    loadingDelay: 0,
  });

  const navigationItems: NavigationItem[] = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: '📊',
      description: "Vue d'ensemble de votre activité",
    },
    {
      name: 'Factures',
      href: '/stripe/invoices',
      icon: '🧾',
      description: 'Gérez vos factures et paiements',
    },
    {
      name: 'Clients',
      href: '/clients',
      icon: '👥',
      description: 'Base de données clients',
    },
    {
      name: 'Livraisons',
      href: '/deliveries',
      icon: '📦',
      description: 'Suivi des livraisons',
    },
    {
      name: 'Catalogue',
      href: '/catalog',
      icon: '👗',
      description: 'Catalogue des produits',
    },
    {
      name: 'Paramètres',
      href: '/settings',
      icon: '⚙️',
      description: "Configuration de l'application",
    },
  ];

  const handleNavigation = useCallback(
    (item: NavigationItem) => {
      trackUserAction('navigate', {
        from: pathname,
        to: item.href,
        page: item.name.toLowerCase(),
      });
    },
    [trackUserAction, pathname]
  );

  return (
    <nav className={`space-y-2 ${className}`}>
      {navigationItems.map(item => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => handleNavigation(item)}
            className={`
              group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
              ${
                isActive
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }
            `}
          >
            <span className="text-xl">{item.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate">{item.name}</span>
                {item.badge && (
                  <span
                    className={`
                    px-2 py-1 text-xs rounded-full
                    ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }
                  `}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="text-xs opacity-75 truncate">{item.description}</p>
            </div>
            {isActive && <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>}
          </Link>
        );
      })}
    </nav>
  );
});

OptimizedNavigation.displayName = 'OptimizedNavigation';

export default OptimizedNavigation;
