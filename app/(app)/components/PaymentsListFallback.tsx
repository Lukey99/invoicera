'use client';

import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { CreditCard, AlertCircle, Database } from 'lucide-react';

interface PaymentsListFallbackProps {
  className?: string;
  error?: string;
}

export default function PaymentsListFallback({ 
  className = '', 
  error 
}: PaymentsListFallbackProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Paiements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Table des paiements non configurée
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            La table des paiements n'existe pas encore dans votre base de données.
          </p>
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                <AlertCircle className="w-4 h-4" />
                <span className="font-medium">Erreur :</span>
              </div>
              <p className="text-red-700 dark:text-red-300 text-sm mt-1">
                {error}
              </p>
            </div>
          )}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
              Pour activer les paiements :
            </h4>
            <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1 text-left">
              <li>1. Allez sur <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="underline">supabase.com/dashboard</a></li>
              <li>2. Ouvrez SQL Editor</li>
              <li>3. Exécutez le script dans <code className="bg-blue-100 dark:bg-blue-800 px-1 rounded">scripts/create-payments-table.sql</code></li>
              <li>4. Rechargez cette page</li>
            </ol>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
