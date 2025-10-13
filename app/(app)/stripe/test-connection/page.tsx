'use client';
import { useState, useEffect } from 'react';
import PageLayout from '../../components/PageLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Zap, 
  Users, 
  CreditCard, 
  FileText,
  Globe,
  Shield,
  Clock
} from 'lucide-react';

interface TestResults {
  success: boolean;
  connection?: {
    accountId: string;
    country: string;
    type: string;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    webhookSecretConfigured: boolean;
  };
  data?: {
    customersCount: number;
    paymentIntentsCount: number;
    invoicesCount: number;
  };
  tests?: {
    connectionTest: string;
    dataRetrievalTest: string;
    customerCreationTest: string;
    customerDeletionTest: string;
  };
  error?: string;
  details?: string;
  timestamp: string;
}

const TestConnectionPage = () => {
  const [testResults, setTestResults] = useState<TestResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastTest, setLastTest] = useState<string | null>(null);

  const runTest = async () => {
    setLoading(true);
    setTestResults(null);
    setLastTest(new Date().toLocaleString('fr-FR'));

    try {
      console.log('🧪 Lancement du test de connexion Stripe...');
      const response = await fetch('/api/stripe/test-connection');
      const data = await response.json();
      
      console.log('📊 Résultats du test:', data);
      setTestResults(data);
    } catch (error) {
      console.error('❌ Erreur test:', error);
      setTestResults({
        success: false,
        error: 'Erreur de connexion',
        details: error instanceof Error ? error.message : 'Erreur inconnue',
        timestamp: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Lancer le test automatiquement au chargement
    runTest();
  }, []);

  const getStatusIcon = (status: string) => {
    if (status.includes('✅')) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    if (status.includes('❌')) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    return <Clock className="w-5 h-5 text-yellow-500" />;
  };

  const getStatusColor = (status: string) => {
    if (status.includes('✅')) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (status.includes('❌')) return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  };

  return (
    <PageLayout
      title="Test de Connexion Stripe"
      description="Vérifiez que votre connexion Stripe fonctionne correctement"
      stats={[]}
    >
      <div className="space-y-6">
        {/* Bouton de test */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Test de Connexion
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Vérifiez que votre configuration Stripe est correcte
            </p>
          </div>
          <Button 
            onClick={runTest} 
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            {loading ? 'Test en cours...' : 'Relancer le test'}
          </Button>
        </div>

        {/* Dernier test */}
        {lastTest && (
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Dernier test : {lastTest}
          </div>
        )}

        {/* Résultats du test */}
        {testResults && (
          <div className="space-y-4">
            {/* Statut global */}
            <Alert className={testResults.success ? 'border-green-200 bg-green-50 dark:bg-green-900/20' : 'border-red-200 bg-red-50 dark:bg-red-900/20'}>
              <div className="flex items-center gap-2">
                {testResults.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
                <div>
                  <h3 className="font-medium">
                    {testResults.success ? 'Connexion Stripe réussie !' : 'Erreur de connexion Stripe'}
                  </h3>
                  {testResults.error && (
                    <p className="text-sm mt-1">{testResults.error}</p>
                  )}
                  {testResults.details && (
                    <p className="text-sm mt-1 opacity-75">{testResults.details}</p>
                  )}
                </div>
              </div>
            </Alert>

            {/* Informations de connexion */}
            {testResults.connection && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Informations du Compte Stripe
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        ID du Compte
                      </label>
                      <p className="text-slate-900 dark:text-white font-mono text-sm">
                        {testResults.connection.accountId}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Pays
                      </label>
                      <p className="text-slate-900 dark:text-white">
                        {testResults.connection.country?.toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Type de Compte
                      </label>
                      <p className="text-slate-900 dark:text-white capitalize">
                        {testResults.connection.type}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Webhook Secret
                      </label>
                      <Badge 
                        className={testResults.connection.webhookSecretConfigured ? 
                          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        }
                      >
                        {testResults.connection.webhookSecretConfigured ? 'Configuré' : 'Manquant'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Badge 
                      className={testResults.connection.chargesEnabled ? 
                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }
                    >
                      <CreditCard className="w-3 h-3 mr-1" />
                      Paiements {testResults.connection.chargesEnabled ? 'Activés' : 'Désactivés'}
                    </Badge>
                    <Badge 
                      className={testResults.connection.payoutsEnabled ? 
                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }
                    >
                      <Shield className="w-3 h-3 mr-1" />
                      Virements {testResults.connection.payoutsEnabled ? 'Activés' : 'Désactivés'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Données récupérées */}
            {testResults.data && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Données Récupérées
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-blue-600">
                        {testResults.data.customersCount}
                      </p>
                      <p className="text-sm text-blue-600">Clients</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <CreditCard className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-green-600">
                        {testResults.data.paymentIntentsCount}
                      </p>
                      <p className="text-sm text-green-600">Paiements</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-purple-600">
                        {testResults.data.invoicesCount}
                      </p>
                      <p className="text-sm text-purple-600">Factures</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tests effectués */}
            {testResults.tests && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    Tests Effectués
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {Object.entries(testResults.tests).map(([testName, status]) => (
                      <div key={testName} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {testName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(status)}
                          <Badge className={getStatusColor(status)}>
                            {status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timestamp */}
            <div className="text-sm text-slate-500 dark:text-slate-400 text-center">
              Test effectué le {new Date(testResults.timestamp).toLocaleString('fr-FR')}
            </div>
          </div>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <p>• Ce test vérifie que votre configuration Stripe est correcte</p>
            <p>• Il teste la connexion, récupère des données et effectue des opérations de test</p>
            <p>• Un client de test est créé puis supprimé automatiquement</p>
            <p>• Vérifiez que toutes les clés sont correctement configurées dans votre .env.local</p>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default TestConnectionPage;
