import { NextRequest, NextResponse } from 'next/server';
import { InvoiceraAnalyticsExpert } from '../../../../lib/stripe/analytics-expert';

/**
 * 📊 API Dashboard Metrics pour Invoicera
 * Endpoint pour récupérer les métriques du dashboard expert
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📊 Récupération des métriques dashboard...');

    // Récupérer les métriques Invoicera
    const metrics = await InvoiceraAnalyticsExpert.getInvoiceraMetrics('30d');
    
    // Récupérer le dashboard temps réel
    const realTimeMetrics = await InvoiceraAnalyticsExpert.getRealTimeDashboard();

    // Récupérer les prédictions
    const predictions = await InvoiceraAnalyticsExpert.predictRevenue(6);

    const dashboardData = {
      metrics,
      realTime: realTimeMetrics,
      predictions,
      timestamp: new Date().toISOString()
    };

    console.log('✅ Métriques dashboard récupérées');

    return NextResponse.json(dashboardData);

  } catch (error) {
    console.error('❌ Erreur métriques dashboard:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors de la récupération des métriques',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}
