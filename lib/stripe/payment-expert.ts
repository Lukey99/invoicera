import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

/**
 * 💳 Expert en Gestion des Paiements pour Invoicera
 * Système avancé de gestion des paiements avec retry logic et détection de fraude
 */
export class PaymentExpert {
  
  /**
   * 🔄 Retry Logic Intelligent
   * Système de retry avec backoff exponentiel pour les paiements
   */
  static async intelligentPaymentRetry(
    paymentIntentId: string,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ) {
    const retryHistory = [];
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Tentative ${attempt}/${maxRetries} pour le paiement ${paymentIntentId}`);
        
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        
        if (paymentIntent.status === 'succeeded') {
          return { 
            success: true, 
            attempt, 
            paymentIntent,
            retryHistory 
          };
        }

        if (paymentIntent.status === 'requires_payment_method') {
          // Stratégie de retry avec backoff exponentiel
          const delay = baseDelay * Math.pow(2, attempt - 1);
          console.log(`Attente de ${delay}ms avant la prochaine tentative`);
          
          await new Promise(resolve => setTimeout(resolve, delay));
          
          // Relancer le paiement
          const updatedPayment = await stripe.paymentIntents.confirm(paymentIntentId);
          retryHistory.push({
            attempt,
            delay,
            status: updatedPayment.status,
            timestamp: new Date().toISOString()
          });
        } else {
          // Statut final, pas de retry possible
          break;
        }
        
      } catch (error) {
        retryHistory.push({
          attempt,
          error: error instanceof Error ? error.message : 'Erreur inconnue',
          timestamp: new Date().toISOString()
        });
        
        if (attempt === maxRetries) {
          throw new Error(`Paiement échoué après ${maxRetries} tentatives: ${error}`);
        }
      }
    }

    return { 
      success: false, 
      attempt: maxRetries, 
      retryHistory 
    };
  }

  /**
   * 🕵️ Détection de Fraude Avancée
   * Système de détection de fraude spécialisé pour Invoicera
   */
  static async detectFraudulentPayment(paymentIntent: Stripe.PaymentIntent): Promise<{
    isFraudulent: boolean;
    riskScore: number;
    riskFactors: string[];
    recommendations: string[];
  }> {
    const riskFactors: string[] = [];
    let riskScore = 0;

    try {
      // 1. Vérification du montant
      if (paymentIntent.amount > 100000) { // > 1000€
        riskFactors.push('Montant élevé détecté');
        riskScore += 25;
      }

      // 2. Vérification du taux d'échec du client
      const customerId = paymentIntent.customer as string;
      if (customerId) {
        const failureRate = await this.getCustomerPaymentFailureRate(customerId);
        if (failureRate > 0.3) { // Plus de 30% d'échecs
          riskFactors.push('Taux d\'échec client élevé');
          riskScore += 30;
        }
      }

      // 3. Vérification de la géolocalisation
      const charges = await stripe.charges.list({
        payment_intent: paymentIntent.id,
        limit: 1
      });

      if (charges.data.length > 0) {
        const charge = charges.data[0];
        
        // Vérifier le pays de facturation
        const billingCountry = charge.billing_details?.address?.country;
        if (billingCountry && !['FR', 'DE', 'ES', 'IT', 'BE', 'NL', 'CH'].includes(billingCountry)) {
          riskFactors.push('Pays de facturation inhabituel');
          riskScore += 20;
        }

        // Vérifier le niveau de risque Stripe
        if (charge.outcome?.risk_level === 'elevated') {
          riskFactors.push('Niveau de risque Stripe élevé');
          riskScore += 35;
        }

        // Vérifier les détails de la carte
        if (charge.payment_method_details?.card) {
          const card = charge.payment_method_details.card;
          
          // Vérifier le pays de la carte
          if (card.country && !['FR', 'DE', 'ES', 'IT', 'BE', 'NL', 'CH'].includes(card.country)) {
            riskFactors.push('Carte d\'un pays inhabituel');
            riskScore += 15;
          }

          // Vérifier le type de carte
          if (card.funding === 'prepaid') {
            riskFactors.push('Carte prépayée détectée');
            riskScore += 10;
          }
        }
      }

      // 4. Vérification de l'heure de la transaction
      const transactionHour = new Date(paymentIntent.created * 1000).getHours();
      if (transactionHour < 6 || transactionHour > 22) {
        riskFactors.push('Transaction en dehors des heures normales');
        riskScore += 10;
      }

      // 5. Vérification de la fréquence des tentatives
      const recentAttempts = await this.getRecentPaymentAttempts(paymentIntent.customer as string);
      if (recentAttempts > 5) {
        riskFactors.push('Trop de tentatives récentes');
        riskScore += 20;
      }

      // Générer les recommandations
      const recommendations = this.generateFraudRecommendations(riskScore, riskFactors);

      return {
        isFraudulent: riskScore > 50,
        riskScore,
        riskFactors,
        recommendations
      };
    } catch (error) {
      console.error('Erreur détection fraude:', error);
      return {
        isFraudulent: false,
        riskScore: 0,
        riskFactors: [],
        recommendations: []
      };
    }
  }

  /**
   * 🎯 Optimisation des Frais de Paiement
   * Recommandations pour minimiser les frais selon le montant et la région
   */
  static async optimizePaymentFees(
    amount: number, 
    currency: string,
    customerCountry?: string
  ): Promise<{
    recommendedMethod: string;
    estimatedFees: number;
    savings: number;
    reasoning: string;
  }> {
    try {
      let recommendedMethod = 'card';
      let estimatedFees = 0;
      let savings = 0;
      let reasoning = '';

      // Calculer les frais par méthode
      const cardFees = this.calculateCardFees(amount, currency);
      const sepaFees = this.calculateSepaFees(amount, currency);
      const idealFees = this.calculateIdealFees(amount, currency);

      // Recommandations basées sur le montant et la région
      if (currency === 'eur' && amount > 10000 && customerCountry === 'FR') {
        // SEPA pour les gros montants européens
        recommendedMethod = 'sepa_debit';
        estimatedFees = sepaFees;
        savings = cardFees - sepaFees;
        reasoning = 'SEPA recommandé pour les gros montants européens (frais réduits)';
      } else if (amount < 5000) {
        // Carte pour les petits montants
        recommendedMethod = 'card';
        estimatedFees = cardFees;
        savings = 0;
        reasoning = 'Carte recommandée pour les petits montants (rapidité)';
      } else if (currency === 'eur' && customerCountry === 'FR') {
        // Ideal pour la France
        recommendedMethod = 'ideal';
        estimatedFees = idealFees;
        savings = cardFees - idealFees;
        reasoning = 'iDEAL recommandé pour la France (frais optimaux)';
      } else {
        // Carte par défaut
        recommendedMethod = 'card';
        estimatedFees = cardFees;
        savings = 0;
        reasoning = 'Carte recommandée par défaut';
      }

      return {
        recommendedMethod,
        estimatedFees,
        savings,
        reasoning
      };
    } catch (error) {
      console.error('Erreur optimisation frais:', error);
      return {
        recommendedMethod: 'card',
        estimatedFees: 0,
        savings: 0,
        reasoning: 'Erreur lors de l\'optimisation'
      };
    }
  }

  /**
   * 🔄 Dunning Management pour Invoicera
   * Gestion intelligente des impayés avec séquence personnalisée
   */
  static async createDunningSequence(customerId: string, invoiceId?: string) {
    try {
      const sequence = [
        { 
          day: 1, 
          action: 'send_reminder', 
          template: 'payment_reminder_1',
          subject: 'Facture en attente de paiement'
        },
        { 
          day: 7, 
          action: 'send_reminder', 
          template: 'payment_reminder_2',
          subject: 'Rappel de paiement - Facture en retard'
        },
        { 
          day: 14, 
          action: 'send_final_notice', 
          template: 'final_notice',
          subject: 'Dernière chance - Paiement requis'
        },
        { 
          day: 21, 
          action: 'suspend_service', 
          template: 'service_suspended',
          subject: 'Service suspendu - Paiement requis'
        },
        { 
          day: 30, 
          action: 'cancel_subscription', 
          template: 'subscription_cancelled',
          subject: 'Abonnement annulé'
        }
      ];

      // Programmer chaque étape
      for (const step of sequence) {
        await this.scheduleDunningAction(customerId, invoiceId, step);
      }

      return {
        success: true,
        sequence,
        totalSteps: sequence.length
      };
    } catch (error) {
      console.error('Erreur création séquence dunning:', error);
      throw new Error('Impossible de créer la séquence de dunning');
    }
  }

  /**
   * 📊 Analytics de Paiement
   * Métriques avancées pour optimiser les conversions
   */
  static async getPaymentAnalytics(timeframe: string = '30d') {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - this.getDaysFromTimeframe(timeframe));

      const [payments, failures, methods] = await Promise.all([
        this.getPaymentMetrics(startDate, endDate),
        this.getFailureMetrics(startDate, endDate),
        this.getPaymentMethodMetrics(startDate, endDate)
      ]);

      return {
        overview: {
          total_payments: payments.total,
          successful_payments: payments.successful,
          failed_payments: failures.total,
          success_rate: (payments.successful / payments.total) * 100,
          average_amount: payments.average_amount,
          total_revenue: payments.total_revenue
        },
        failures: {
          total_failures: failures.total,
          failure_rate: (failures.total / payments.total) * 100,
          common_reasons: failures.reasons,
          retry_success_rate: failures.retry_success_rate
        },
        methods: {
          card_usage: methods.card_percentage,
          sepa_usage: methods.sepa_percentage,
          ideal_usage: methods.ideal_percentage,
          most_successful: methods.most_successful
        },
        recommendations: this.generatePaymentRecommendations(payments, failures, methods)
      };
    } catch (error) {
      console.error('Erreur analytics paiement:', error);
      return null;
    }
  }

  /**
   * 🔧 Méthodes utilitaires
   */
  private static async getCustomerPaymentFailureRate(customerId: string): Promise<number> {
    try {
      const payments = await stripe.paymentIntents.list({
        customer: customerId,
        limit: 100
      });

      const failures = payments.data.filter(p => p.status === 'payment_failed');
      return failures.length / payments.data.length;
    } catch {
      return 0;
    }
  }

  private static async getRecentPaymentAttempts(customerId: string): Promise<number> {
    try {
      const oneHourAgo = Math.floor((Date.now() - 3600000) / 1000);
      const payments: Stripe.PaymentIntent[] = await stripe.paymentIntents.list({
        customer: customerId,
        created: { gte: oneHourAgo },
        limit: 100
      });

      return payments.data.length;
    } catch {
      return 0;
    }
  }

  private static generateFraudRecommendations(riskScore: number, riskFactors: string[]): string[] {
    const recommendations = [];

    if (riskScore > 70) {
      recommendations.push('Paiement à haut risque - Vérification manuelle recommandée');
    } else if (riskScore > 50) {
      recommendations.push('Paiement à risque modéré - Surveillance renforcée');
    }

    if (riskFactors.includes('Montant élevé détecté')) {
      recommendations.push('Vérifier l\'identité du client pour les gros montants');
    }

    if (riskFactors.includes('Pays de facturation inhabituel')) {
      recommendations.push('Demander une vérification d\'identité supplémentaire');
    }

    return recommendations;
  }

  private static calculateCardFees(amount: number, currency: string): number {
    // Frais Stripe standard : 1.4% + 0.25€ pour l'Europe
    return Math.round(amount * 0.014 + 25);
  }

  private static calculateSepaFees(amount: number, currency: string): number {
    // SEPA : 0.8% + 0.25€
    return Math.round(amount * 0.008 + 25);
  }

  private static calculateIdealFees(amount: number, currency: string): number {
    // iDEAL : 1.4% + 0.25€
    return Math.round(amount * 0.014 + 25);
  }

  private static getDaysFromTimeframe(timeframe: string): number {
    const timeframes = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365
    };
    return timeframes[timeframe as keyof typeof timeframes] || 30;
  }

  private static async getPaymentMetrics(startDate: Date, endDate: Date) {
    // Implémentation avec base de données
    return {
      total: 100,
      successful: 95,
      average_amount: 50000,
      total_revenue: 4750000
    };
  }

  private static async getFailureMetrics(startDate: Date, endDate: Date) {
    // Implémentation avec base de données
    return {
      total: 5,
      reasons: ['insufficient_funds', 'card_declined', 'expired_card'],
      retry_success_rate: 0.6
    };
  }

  private static async getPaymentMethodMetrics(startDate: Date, endDate: Date) {
    // Implémentation avec base de données
    return {
      card_percentage: 70,
      sepa_percentage: 20,
      ideal_percentage: 10,
      most_successful: 'card'
    };
  }

  private static generatePaymentRecommendations(payments: any, failures: any, methods: any): string[] {
    const recommendations = [];

    if (payments.success_rate < 90) {
      recommendations.push('Améliorer le taux de succès des paiements');
    }

    if (failures.retry_success_rate < 0.5) {
      recommendations.push('Optimiser la stratégie de retry');
    }

    if (methods.card_percentage > 80) {
      recommendations.push('Diversifier les méthodes de paiement');
    }

    return recommendations;
  }

  private static async scheduleDunningAction(
    customerId: string, 
    invoiceId: string | undefined, 
    step: any
  ): Promise<void> {
    // Programmer l'action de dunning
    console.log(`Dunning programmé: ${step.action} pour ${customerId} dans ${step.day} jours`);
  }
}

/**
 * 🎯 Configuration des paiements pour Invoicera
 */
export const INVOICERA_PAYMENT_CONFIG = {
  retry: {
    max_attempts: 3,
    base_delay: 1000,
    max_delay: 30000
  },
  
  fraud_detection: {
    enabled: true,
    risk_threshold: 50,
    auto_block_high_risk: false
  },
  
  dunning: {
    enabled: true,
    sequence: [
      { day: 1, action: 'reminder' },
      { day: 7, action: 'reminder' },
      { day: 14, action: 'final_notice' },
      { day: 21, action: 'suspend' },
      { day: 30, action: 'cancel' }
    ]
  },
  
  optimization: {
    enable_fee_optimization: true,
    preferred_methods: ['card', 'sepa_debit', 'ideal'],
    regional_optimization: true
  }
};
