'use client';
import { useState, useEffect, useCallback } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import DataTable from '../../components/DataTable';
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  RefreshCw, 
  Users, 
  CreditCard, 
  FileText,
  Globe,
  Shield,
  TrendingUp,
  DollarSign,
  Activity,
  Clock,
  Wifi,
  WifiOff
} from 'lucide-react';

interface LiveData {
  success: boolean;
  account?: {
    id: string;
    country: string;
    type: string;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
    defaultCurrency: string;
  };
  data?: {
    customers: Array<{
      id: string;
      email: string;
      name: string;
      created: string;
      balance: number;
      currency: string;
    }>;
    paymentIntents: Array<{
      id: string;
      amount: number;
      currency: string;
      status: string;
      created: string;
      customer: string;
      description: string;
    }>;
    invoices: Array<{
      id: string;
      number: string;
      amountPaid: number;
      amountDue: number;
      currency: string;
      status: string;
      created: string;
      customer: string;
      hostedInvoiceUrl: string;
    }>;
    subscriptions: Array<{
      id: string;
      status: string;
      currentPeriodStart: string;
      currentPeriodEnd: string;
      customer: string;
      items: Array<{
        priceId: string;
        quantity: number;
      }>;
    }>;
    products: Array<{
      id: string;
      name: string;
      description: string;
      active: boolean;
      created: string;
      metadata: Record<string, string>;
    }>;
  };
  metrics?: {
    totalCustomers: number;
    totalPaymentIntents: number;
    totalInvoices: number;
    totalSubscriptions: number;
    totalProducts: number;
    totalRevenue: number;
    successRate: number;
    averageTransactionValue: number;
  };
  error?: string;
  details?: string;
  timestamp: string;
}

const LiveDataAutoPage = () => {
  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'customers' | 'payments' | 'invoices' | 'subscriptions' | 'products'>('payments');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30); // secondes
  const [isOnline, setIsOnline] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  // 🔄 Fonction de chargement des données
  const loadLiveData = useCallback(async () => {
    if (!isOnline) return;
    
    setLoading(true);
    setLastUpdate(new Date().toLocaleString('fr-FR'));

    try {
      console.log('📊 Chargement automatique des données Stripe...');
      const response = await fetch('/api/stripe/live-data?limit=20');
      const data = await response.json();
      
      console.log('📊 Données récupérées:', data);
      setLiveData(data);
      setRefreshCount(prev => prev + 1);
    } catch (error) {
      console.error('❌ Erreur chargement données:', error);
      setLiveData({
        success: false,
        error: 'Erreur de chargement',
        details: error instanceof Error ? error.message : 'Erreur inconnue',
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  // 🌐 Détection de la connexion
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      console.log('🌐 Connexion rétablie');
    };

    const handleOffline = () => {
      setIsOnline(false);
      console.log('🌐 Connexion perdue');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 🔄 Actualisation automatique
  useEffect(() => {
    if (!autoRefresh) return;

    // Chargement initial
    loadLiveData();

    // Configuration de l'intervalle
    const interval = setInterval(() => {
      if (isOnline) {
        loadLiveData();
      }
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, loadLiveData, isOnline]);

  // 🎯 Focus/Visibility API pour optimiser les actualisations
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log('👁️ Page cachée - pause des actualisations');
      } else {
        console.log('👁️ Page visible - reprise des actualisations');
        if (autoRefresh) {
          loadLiveData();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [autoRefresh, loadLiveData]);

  // Métriques pour l'affichage
  const displayMetrics = liveData?.metrics ? [
    {
      title: 'Clients',
      value: liveData.metrics.totalCustomers.toLocaleString(),
      change: { value: 0, type: 'neutral' as const, period: '30 derniers jours' },
      icon: '👥',
      color: 'blue' as const,
      trend: { value: 0, direction: 'stable' as const },
      description: 'Clients créés récemment',
    },
    {
      title: 'Paiements',
      value: liveData.metrics.totalPaymentIntents.toLocaleString(),
      change: { value: 0, type: 'neutral' as const, period: '30 derniers jours' },
      icon: '💳',
      color: 'green' as const,
      trend: { value: 0, direction: 'stable' as const },
      description: 'Paiements récents',
    },
    {
      title: 'Revenus',
      value: `€${(liveData.metrics.totalRevenue / 100).toLocaleString()}`,
      change: { value: 0, type: 'neutral' as const, period: '30 derniers jours' },
      icon: '💰',
      color: 'purple' as const,
      trend: { value: 0, direction: 'stable' as const },
      description: 'Revenus des 30 derniers jours',
    },
    {
      title: 'Taux de Succès',
      value: `${liveData.metrics.successRate.toFixed(1)}%`,
      change: { value: 0, type: 'neutral' as const, period: '30 derniers jours' },
      icon: '✅',
      color: (liveData.metrics.successRate > 90 ? 'green' : liveData.metrics.successRate > 70 ? 'orange' : 'red') as 'green' | 'orange' | 'red',
      trend: { value: 0, direction: 'stable' as const },
      description: 'Pourcentage de paiements réussis',
    },
  ] : [];

  // Colonnes pour les paiements
  const paymentColumns = [
    {
      key: 'payment',
      label: 'Paiement',
      width: 'w-1/4',
      render: (payment: any) => (
        <div>
          <p className="text-slate-900 dark:text-white font-medium font-mono text-sm">
            {payment.id.slice(0, 12)}...
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {payment.description || 'Sans description'}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Montant',
      width: 'w-1/4',
      render: (payment: any) => (
        <span className="text-lg font-semibold text-slate-900 dark:text-white">
          €{(payment.amount / 100).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      width: 'w-1/4',
      render: (payment: any) => {
        const statusConfig = {
          succeeded: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
          failed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
          pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        };
        const config = statusConfig[payment.status as keyof typeof statusConfig] || statusConfig.pending;

        return (
          <Badge className={config}>
            {payment.status}
          </Badge>
        );
      },
    },
    {
      key: 'created',
      label: 'Date',
      width: 'w-1/4',
      render: (payment: any) => (
        <span className="text-slate-600 dark:text-slate-400 text-sm">
          {new Date(payment.created).toLocaleDateString('fr-FR')}
        </span>
      ),
    },
  ];

  return (
    <PageLayout
      title="Paiements en Temps Réel"
      description="Actualisation automatique des données Stripe"
      stats={displayMetrics}
    >
      <div className="space-y-6">
        {/* Contrôles d'actualisation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="w-5 h-5 text-green-500" />
                ) : (
                  <WifiOff className="w-5 h-5 text-red-500" />
                )}
                <span>Contrôles d'Actualisation</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Clock className="w-4 h-4" />
                {refreshCount} actualisation(s)
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={autoRefresh}
                    onChange={(e) => setAutoRefresh(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span className="text-sm font-medium">Actualisation automatique</span>
                </label>
                
                <div className="flex items-center gap-2">
                  <label className="text-sm text-slate-600 dark:text-slate-400">
                    Intervalle:
                  </label>
                  <select
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(Number(e.target.value))}
                    disabled={!autoRefresh}
                    className="px-2 py-1 border border-slate-300 rounded text-sm"
                  >
                    <option value={10}>10s</option>
                    <option value={30}>30s</option>
                    <option value={60}>1min</option>
                    <option value={300}>5min</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={loadLiveData}
                  disabled={loading || !isOnline}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Actualiser
                </Button>
              </div>
            </div>

            {/* Statut de connexion */}
            <div className="mt-3 flex items-center gap-2 text-sm">
              {isOnline ? (
                <div className="flex items-center gap-2 text-green-600">
                  <Wifi className="w-4 h-4" />
                  <span>Connecté - Actualisation {autoRefresh ? 'active' : 'désactivée'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <WifiOff className="w-4 h-4" />
                  <span>Hors ligne - Actualisation suspendue</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Dernière mise à jour */}
        {lastUpdate && (
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Dernière mise à jour : {lastUpdate}
            {autoRefresh && (
              <span className="ml-2 text-green-600">
                • Prochaine actualisation dans {refreshInterval}s
              </span>
            )}
          </div>
        )}

        {/* Erreur */}
        {liveData && !liveData.success && (
          <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20">
            <XCircle className="w-5 h-5 text-red-600" />
            <div>
              <h3 className="font-medium text-red-800 dark:text-red-200">
                Erreur de chargement
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                {liveData.error}
              </p>
              {liveData.details && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  {liveData.details}
                </p>
              )}
            </div>
          </Alert>
        )}

        {/* Données */}
        {liveData && liveData.success && liveData.data && (
          <div className="space-y-6">
            {/* Informations du compte */}
            {liveData.account && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Compte Stripe
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        ID du Compte
                      </label>
                      <p className="text-slate-900 dark:text-white font-mono text-sm">
                        {liveData.account.id}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Pays
                      </label>
                      <p className="text-slate-900 dark:text-white">
                        {liveData.account.country?.toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Devise par défaut
                      </label>
                      <p className="text-slate-900 dark:text-white">
                        {liveData.account.defaultCurrency?.toUpperCase()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Onglets de navigation */}
            <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {[
                { key: 'customers', label: 'Clients', icon: Users },
                { key: 'payments', label: 'Paiements', icon: CreditCard },
                { key: 'invoices', label: 'Factures', icon: FileText },
                { key: 'subscriptions', label: 'Abonnements', icon: Activity },
                { key: 'products', label: 'Produits', icon: TrendingUp },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === key
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Contenu des onglets */}
            <Card>
              <CardContent className="p-0">
                {activeTab === 'payments' && (
                  <DataTable
                    data={liveData.data.paymentIntents}
                    columns={paymentColumns}
                    loading={loading}
                    emptyState={{
                      icon: '💳',
                      title: 'Aucun paiement récent',
                      description: 'Les paiements des 30 derniers jours apparaîtront ici',
                    }}
                  />
                )}

                {activeTab === 'customers' && (
                  <div className="p-6 text-center">
                    <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                      Clients
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {liveData.data.customers.length} client(s) trouvé(s)
                    </p>
                  </div>
                )}

                {activeTab === 'invoices' && (
                  <div className="p-6 text-center">
                    <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                      Factures
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {liveData.data.invoices.length} facture(s) trouvée(s)
                    </p>
                  </div>
                )}

                {activeTab === 'subscriptions' && (
                  <div className="p-6 text-center">
                    <Activity className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                      Abonnements
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {liveData.data.subscriptions.length} abonnement(s) actif(s)
                    </p>
                  </div>
                )}

                {activeTab === 'products' && (
                  <div className="p-6 text-center">
                    <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                      Produits
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {liveData.data.products.length} produit(s) actif(s)
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default LiveDataAutoPage;
