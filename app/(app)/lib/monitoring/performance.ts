// Système de monitoring des performances global
interface PerformanceData {
  timestamp: number;
  type: 'render' | 'api' | 'user_action' | 'error' | 'memory';
  component?: string;
  duration?: number;
  memory?: number;
  error?: string;
  metadata?: Record<string, any>;
}

interface PerformanceConfig {
  enableMonitoring: boolean;
  enableAnalytics: boolean;
  enableErrorTracking: boolean;
  enableMemoryTracking: boolean;
  enableRenderTracking: boolean;
  sampleRate: number;
  debugMode: boolean;
}

class PerformanceMonitor {
  private config: PerformanceConfig;
  private data: PerformanceData[] = [];
  private isMonitoring: boolean = false;
  private renderCount: number = 0;
  private lastMemoryCheck: number = 0;

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = {
      enableMonitoring: process.env.NODE_ENV === 'development',
      enableAnalytics: true,
      enableErrorTracking: true,
      enableMemoryTracking: true,
      enableRenderTracking: true,
      sampleRate: 1.0,
      debugMode: process.env.NODE_ENV === 'development',
      ...config,
    };
  }

  // Démarrer le monitoring
  start(): void {
    if (!this.config.enableMonitoring) return;
    
    this.isMonitoring = true;
    this.setupGlobalErrorHandling();
    this.setupMemoryMonitoring();
    this.setupRenderMonitoring();
    
    console.log('[Performance] Monitoring started');
  }

  // Arrêter le monitoring
  stop(): void {
    this.isMonitoring = false;
    console.log('[Performance] Monitoring stopped');
  }

  // Configuration
  updateConfig(newConfig: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // Enregistrer une métrique
  record(type: PerformanceData['type'], data: Partial<PerformanceData>): void {
    if (!this.isMonitoring || Math.random() > this.config.sampleRate) return;

    const record: PerformanceData = {
      timestamp: Date.now(),
      type,
      ...data,
    };

    this.data.push(record);
    this.cleanupOldData();
  }

  // Rendu de composant
  recordRender(componentName: string, duration: number, props?: Record<string, any>): void {
    if (!this.config.enableRenderTracking) return;

    this.renderCount++;
    this.record('render', {
      component: componentName,
      duration,
      metadata: { props, renderCount: this.renderCount },
    });
  }

  // Appel API
  recordApiCall(endpoint: string, duration: number, status: number, error?: string): void {
    this.record('api', {
      duration,
      metadata: { endpoint, status, error },
    });
  }

  // Action utilisateur
  recordUserAction(action: string, duration?: number, metadata?: Record<string, any>): void {
    this.record('user_action', {
      duration,
      metadata: { action, ...metadata },
    });
  }

  // Erreur
  recordError(error: Error, component?: string, metadata?: Record<string, any>): void {
    if (!this.config.enableErrorTracking) return;

    this.record('error', {
      component,
      error: error.message,
      metadata: { stack: error.stack, ...metadata },
    });
  }

  // Mémoire
  recordMemoryUsage(): void {
    if (!this.config.enableMemoryTracking) return;

    const memory = (performance as any).memory;
    if (memory) {
      this.record('memory', {
        memory: memory.usedJSHeapSize / 1024 / 1024, // MB
        metadata: {
          total: memory.totalJSHeapSize / 1024 / 1024,
          limit: memory.jsHeapSizeLimit / 1024 / 1024,
        },
      });
    }
  }

  // Configuration du monitoring global
  private setupGlobalErrorHandling(): void {
    if (!this.config.enableErrorTracking) return;

    window.addEventListener('error', (event) => {
      this.recordError(new Error(event.message), 'global', {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.recordError(new Error(event.reason), 'global', {
        type: 'unhandledrejection',
      });
    });
  }

  // Monitoring de la mémoire
  private setupMemoryMonitoring(): void {
    if (!this.config.enableMemoryTracking) return;

    setInterval(() => {
      this.recordMemoryUsage();
    }, 30000); // Toutes les 30 secondes
  }

  // Monitoring des rendus
  private setupRenderMonitoring(): void {
    if (!this.config.enableRenderTracking) return;

    let lastRenderTime = performance.now();
    
    const checkRender = () => {
      const currentTime = performance.now();
      const deltaTime = currentTime - lastRenderTime;
      
      if (deltaTime > 16) { // Plus de 60fps
        this.record('render', {
          duration: deltaTime,
          metadata: { type: 'slow_render' },
        });
      }
      
      lastRenderTime = currentTime;
      requestAnimationFrame(checkRender);
    };
    
    requestAnimationFrame(checkRender);
  }

  // Nettoyer les données anciennes
  private cleanupOldData(): void {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    this.data = this.data.filter(record => record.timestamp > oneHourAgo);
  }

  // Obtenir les données
  getData(): PerformanceData[] {
    return [...this.data];
  }

  // Obtenir les statistiques
  getStats(): {
    totalRecords: number;
    renderCount: number;
    averageRenderTime: number;
    memoryUsage: number;
    errorCount: number;
  } {
    const renders = this.data.filter(d => d.type === 'render');
    const errors = this.data.filter(d => d.type === 'error');
    const memory = this.data.filter(d => d.type === 'memory');
    
    const averageRenderTime = renders.length > 0
      ? renders.reduce((sum, r) => sum + (r.duration || 0), 0) / renders.length
      : 0;

    const latestMemory = memory[memory.length - 1];
    const memoryUsage = latestMemory?.memory || 0;

    return {
      totalRecords: this.data.length,
      renderCount: this.renderCount,
      averageRenderTime,
      memoryUsage,
      errorCount: errors.length,
    };
  }

  // Exporter les données
  exportData(): { data: PerformanceData[]; stats: ReturnType<PerformanceMonitor['getStats']> } {
    return {
      data: this.getData(),
      stats: this.getStats(),
    };
  }
}

// Instance globale
export const performanceMonitor = new PerformanceMonitor();

// Hook React pour utiliser le monitoring
export const usePerformanceMonitoring = () => {
  return {
    recordRender: performanceMonitor.recordRender.bind(performanceMonitor),
    recordApiCall: performanceMonitor.recordApiCall.bind(performanceMonitor),
    recordUserAction: performanceMonitor.recordUserAction.bind(performanceMonitor),
    recordError: performanceMonitor.recordError.bind(performanceMonitor),
    getStats: performanceMonitor.getStats.bind(performanceMonitor),
    exportData: performanceMonitor.exportData.bind(performanceMonitor),
  };
};