// Simple analytics tracking for monitoring
interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  timestamp?: number;
}

class Analytics {
  private events: AnalyticsEvent[] = [];

  track(event: string, properties?: Record<string, unknown>) {
    const analyticsEvent: AnalyticsEvent = {
      event,
      properties,
      timestamp: Date.now(),
    };

    this.events.push(analyticsEvent);

    // In a real app, you would send this to your analytics service
    console.log('Analytics Event:', analyticsEvent);

    // Keep only last 100 events in memory
    if (this.events.length > 100) {
      this.events = this.events.slice(-100);
    }
  }

  getEvents() {
    return [...this.events];
  }

  clearEvents() {
    this.events = [];
  }

  // Track page views
  trackPageView(page: string) {
    this.track('page_view', { page });
  }

  // Track user actions
  trackAction(action: string, target?: string) {
    this.track('user_action', { action, target });
  }

  // Track performance metrics
  trackPerformance(metric: string, value: number, unit: string = 'ms') {
    this.track('performance', { metric, value, unit });
  }

  // Track errors
  trackError(error: string, context?: Record<string, unknown>) {
    this.track('error', { error, context });
  }
}

export const analytics = new Analytics();

// React hook for easy use in components
export function useAnalytics() {
  return {
    track: analytics.track.bind(analytics),
    trackPageView: analytics.trackPageView.bind(analytics),
    trackAction: analytics.trackAction.bind(analytics),
    trackPerformance: analytics.trackPerformance.bind(analytics),
    trackError: analytics.trackError.bind(analytics),
  };
}
