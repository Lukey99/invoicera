// Système de tracking des erreurs global
interface ErrorReport {
  id: string;
  message: string;
  stack?: string;
  component?: string;
  timestamp: number;
  userId?: string;
  sessionId: string;
  userAgent: string;
  url: string;
  metadata?: Record<string, any>;
}

interface ErrorStats {
  totalErrors: number;
  errorsByComponent: Record<string, number>;
  errorsByType: Record<string, number>;
  recentErrors: ErrorReport[];
}

class ErrorTracker {
  private errors: ErrorReport[] = [];
  private sessionId: string;
  private isEnabled: boolean;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.isEnabled = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'production';
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Enregistrer une erreur
  track(error: Error, component?: string, metadata?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const errorReport: ErrorReport = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: error.message,
      stack: error.stack,
      component,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userAgent: navigator.userAgent,
      url: window.location.href,
      metadata,
    };

    this.errors.push(errorReport);
    this.cleanupOldErrors();
    
    console.error(`[ErrorTracker] ${component || 'Unknown'}:`, error.message, metadata);
  }

  // Enregistrer une erreur personnalisée
  trackCustom(message: string, component?: string, metadata?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const errorReport: ErrorReport = {
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message,
      component,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userAgent: navigator.userAgent,
      url: window.location.href,
      metadata,
    };

    this.errors.push(errorReport);
    this.cleanupOldErrors();
    
    console.error(`[ErrorTracker] ${component || 'Unknown'}:`, message, metadata);
  }

  // Nettoyer les erreurs anciennes (plus de 24 heures)
  private cleanupOldErrors(): void {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    this.errors = this.errors.filter(error => error.timestamp > oneDayAgo);
  }

  // Obtenir les erreurs
  getErrors(): ErrorReport[] {
    return [...this.errors];
  }

  // Obtenir les erreurs récentes
  getRecentErrors(limit: number = 10): ErrorReport[] {
    return this.errors
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  // Obtenir les statistiques
  getStats(): ErrorStats {
    const errorsByComponent: Record<string, number> = {};
    const errorsByType: Record<string, number> = {};

    this.errors.forEach(error => {
      // Par composant
      const component = error.component || 'Unknown';
      errorsByComponent[component] = (errorsByComponent[component] || 0) + 1;

      // Par type d'erreur
      const errorType = this.categorizeError(error.message);
      errorsByType[errorType] = (errorsByType[errorType] || 0) + 1;
    });

    return {
      totalErrors: this.errors.length,
      errorsByComponent,
      errorsByType,
      recentErrors: this.getRecentErrors(5),
    };
  }

  // Catégoriser les erreurs
  private categorizeError(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('network') || lowerMessage.includes('fetch')) {
      return 'Network';
    }
    if (lowerMessage.includes('render') || lowerMessage.includes('component')) {
      return 'Render';
    }
    if (lowerMessage.includes('memory') || lowerMessage.includes('heap')) {
      return 'Memory';
    }
    if (lowerMessage.includes('timeout')) {
      return 'Timeout';
    }
    if (lowerMessage.includes('permission') || lowerMessage.includes('access')) {
      return 'Permission';
    }
    
    return 'Other';
  }

  // Exporter les données
  exportData(): { errors: ErrorReport[]; stats: ErrorStats } {
    return {
      errors: this.getErrors(),
      stats: this.getStats(),
    };
  }

  // Nettoyer toutes les erreurs
  clear(): void {
    this.errors = [];
  }
}

// Instance globale
export const errorTracker = new ErrorTracker();

// Hook React pour utiliser le tracking d'erreurs
export const useErrorTracking = () => {
  return {
    track: errorTracker.track.bind(errorTracker),
    trackCustom: errorTracker.trackCustom.bind(errorTracker),
    getErrors: errorTracker.getErrors.bind(errorTracker),
    getRecentErrors: errorTracker.getRecentErrors.bind(errorTracker),
    getStats: errorTracker.getStats.bind(errorTracker),
    exportData: errorTracker.exportData.bind(errorTracker),
    clear: errorTracker.clear.bind(errorTracker),
  };
};