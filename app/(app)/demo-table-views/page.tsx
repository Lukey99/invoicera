'use client';

import { useState } from 'react';

export default function DemoTableViewsPage() {
  const [selectedView, setSelectedView] = useState<string>('clients');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  
  // Données mockées pour la démonstration
  const mockClients = [
    { id: '1', name: 'Client Test 1', email: 'client1@test.com', status: 'active' },
    { id: '2', name: 'Client Test 2', email: 'client2@test.com', status: 'completed' },
    { id: '3', name: 'Client Test 3', email: 'client3@test.com', status: 'pending' }
  ];
  
  const mockInvoices = [
    { id: '1', number: 'INV-001', amount: '1500.00', status: 'paid' },
    { id: '2', number: 'INV-002', amount: '2300.00', status: 'pending' },
    { id: '3', number: 'INV-003', amount: '800.00', status: 'overdue' }
  ];
  
  const mockDeliveries = [
    { id: '1', trackingNumber: 'TRK-001', status: 'delivered', deliveryDate: '2024-01-15' },
    { id: '2', trackingNumber: 'TRK-002', status: 'in_transit', deliveryDate: '2024-01-20' },
    { id: '3', trackingNumber: 'TRK-003', status: 'pending', deliveryDate: '2024-01-25' }
  ];

  const getCurrentData = () => {
    switch (selectedView) {
      case 'clients':
        return mockClients;
      case 'invoices':
        return mockInvoices;
      case 'deliveries':
        return mockDeliveries;
      default:
        return mockClients;
    }
  };

  const currentData = getCurrentData();
  const currentLoading = false;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Démo - Vues de table</h1>
          <p className="mt-2 text-gray-600">Démonstration du système de vues de table</p>
        </div>
        
        <div className="space-y-6">
          {/* Métriques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm font-medium text-gray-500">Total éléments</h3>
              <p className="text-2xl font-bold">{currentData?.length || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm font-medium text-gray-500">Actifs</h3>
              <p className="text-2xl font-bold text-green-600">
                {currentData?.filter((item: any) => item.status === 'active' || item.status === 'completed').length || 0}
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm font-medium text-gray-500">Priorité élevée</h3>
              <p className="text-2xl font-bold text-red-600">
                {currentData?.filter((item: any) => item.priority === 'high').length || 0}
              </p>
            </div>
          </div>

          {/* Sélecteur de vues */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Sélectionner une vue</h2>
            <div className="relative">
              <button 
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                {selectedView === 'clients' ? 'Vue par défaut' : 'Sélectionner une vue'}
              </button>
              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 bg-white border rounded shadow-lg z-10">
                  <button 
                    className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                    onClick={() => {
                      setSelectedView('clients');
                      setIsDropdownOpen(false);
                    }}
                  >
                    Vue par défaut
                  </button>
                  <button 
                    className="block w-full px-4 py-2 text-left hover:bg-gray-100"
                    onClick={() => {
                      setSelectedView('invoices');
                      setIsDropdownOpen(false);
                    }}
                  >
                    Vue personnalisée
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Table de données */}
          <div className="bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {selectedView === 'clients' ? (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    </>
                  ) : selectedView === 'invoices' ? (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Numéro</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Numéro de suivi</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date de livraison</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentLoading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center">Chargement...</td>
                  </tr>
                ) : currentData?.length > 0 ? (
                  currentData.map((item: any, index: number) => (
                    <tr key={index}>
                      {selectedView === 'clients' ? (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.email || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.status || 'N/A'}
                          </td>
                        </>
                      ) : selectedView === 'invoices' ? (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.number || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.amount || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.status || 'N/A'}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.trackingNumber || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.status || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.deliveryDate || 'N/A'}
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-500">Aucune donnée disponible</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}