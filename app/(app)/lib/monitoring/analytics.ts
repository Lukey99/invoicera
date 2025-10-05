// Système de monitoring et d'analytics global
interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp: number;
  userId?: string;
  sessionId: string;
}

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  context?: Record<string, any>;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private metrics: PerformanceMetric[] = [];
  private sessionId: string;
  private isEnabled: boolean;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.isEnabled =
      process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production';
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Événements
  track(eventName: string, properties?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const event: AnalyticsEvent = {
      name: eventName,
      properties,
      timestamp: Date.now(),
      sessionId: this.sessionId,
    };

    this.events.push(event);
    console.log(`[Analytics] ${eventName}:`, properties);
  }

  // Métriques de performance
  trackMetric(
    name: string,
    value: number,
    unit: string = 'ms',
    context?: Record<string, any>
  ): void {
    if (!this.isEnabled) return;

    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
      context,
    };

    this.metrics.push(metric);
    console.log(`[Performance] ${name}: ${value}${unit}`, context);
  }

  // Erreurs
  trackError(error: Error, context?: Record<string, any>): void {
    if (!this.isEnabled) return;

    this.track('error', {
      message: error.message,
      stack: error.stack,
      context,
    });
  }

  // Navigation
  trackPageView(page: string, properties?: Record<string, any>): void {
    this.track('page_view', {
      page,
      ...properties,
    });
  }

  // Actions utilisateur
  trackUserAction(action: string, properties?: Record<string, any>): void {
    this.track('user_action', {
      action,
      ...properties,
    });
  }

  // Performance des composants
  trackComponentRender(
    componentName: string,
    renderTime: number,
    props?: Record<string, any>
  ): void {
    this.trackMetric('component_render', renderTime, 'ms', {
      component: componentName,
      props,
    });
  }

  // API calls
  trackApiCall(endpoint: string, duration: number, status: number, error?: string): void {
    this.trackMetric('api_call', duration, 'ms', {
      endpoint,
      status,
      error,
    });
  }

  // Récupérer les données
  getEvents(): AnalyticsEvent[] {
    return [...this.events];
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  // Nettoyer les données anciennes (plus de 1 heure)
  cleanup(): void {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    this.events = this.events.filter(event => event.timestamp > oneHourAgo);
    this.metrics = this.metrics.filter(metric => metric.timestamp > oneHourAgo);
  }

  // Exporter les données
  exportData(): { events: AnalyticsEvent[]; metrics: PerformanceMetric[] } {
    return {
      events: this.getEvents(),
      metrics: this.getMetrics(),
    };
  }
}

// Instance globale
export const analytics = new AnalyticsService();

// Hook React pour utiliser l'analytics
export const useAnalytics = () => {
  return {
    track: analytics.track.bind(analytics),
    trackMetric: analytics.trackMetric.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
    trackPageView: analytics.trackPageView.bind(analytics),
    trackUserAction: analytics.trackUserAction.bind(analytics),
    trackComponentRender: analytics.trackComponentRender.bind(analytics),
    trackApiCall: analytics.trackApiCall.bind(analytics),
  };
};
