/**
 * Utilitaires pour les tests de performance automatisés
 */

export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage?: number;
  componentCount: number;
  domNodes: number;
  eventHandlers: number;
}

export interface PerformanceThresholds {
  maxRenderTime: number;
  maxMemoryUsage?: number;
  maxComponentCount: number;
  maxDomNodes: number;
  maxEventHandlers: number;
}

export class PerformanceTestUtils {
  private static defaultThresholds: PerformanceThresholds = {
    maxRenderTime: 100, // ms
    maxMemoryUsage: 50 * 1024 * 1024, // 50MB
    maxComponentCount: 100,
    maxDomNodes: 500,
    maxEventHandlers: 50,
  };

  /**
   * Mesure le temps de rendu d'un composant
   */
  static async measureRenderTime<T>(renderFn: () => T, iterations: number = 3): Promise<number> {
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      renderFn();
      const end = performance.now();
      times.push(end - start);
    }

    // Retourner la médiane pour éviter les valeurs aberrantes
    return times.sort((a, b) => a - b)[Math.floor(times.length / 2)];
  }

  /**
   * Mesure l'utilisation mémoire
   */
  static getMemoryUsage(): number | undefined {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize;
    }
    return undefined;
  }

  /**
   * Compte les composants React dans le DOM
   */
  static countReactComponents(container: HTMLElement): number {
    // Compter les éléments avec des attributs React
    const reactElements = container.querySelectorAll('[data-reactroot], [data-reactid]');
    return reactElements.length;
  }

  /**
   * Compte les nœuds DOM
   */
  static countDomNodes(container: HTMLElement): number {
    return container.querySelectorAll('*').length;
  }

  /**
   * Compte les gestionnaires d'événements
   */
  static countEventHandlers(container: HTMLElement): number {
    const elements = container.querySelectorAll('*');
    let count = 0;

    elements.forEach(element => {
      // Vérifier les attributs d'événements communs
      const eventAttributes = [
        'onclick',
        'onchange',
        'onsubmit',
        'onfocus',
        'onblur',
        'onmouseover',
        'onmouseout',
        'onkeydown',
        'onkeyup',
      ];

      eventAttributes.forEach(attr => {
        if (element.hasAttribute(attr)) {
          count++;
        }
      });
    });

    return count;
  }

  /**
   * Mesure les métriques complètes d'un composant
   */
  static async measureComponentPerformance<T>(
    renderFn: () => T,
    container: HTMLElement,
    thresholds: Partial<PerformanceThresholds> = {}
  ): Promise<{ metrics: PerformanceMetrics; passed: boolean; violations: string[] }> {
    const finalThresholds = { ...this.defaultThresholds, ...thresholds };
    const violations: string[] = [];

    // Mesurer le temps de rendu
    const renderTime = await this.measureRenderTime(renderFn);

    // Mesurer l'utilisation mémoire
    const memoryUsage = this.getMemoryUsage();

    // Compter les composants
    const componentCount = this.countReactComponents(container);

    // Compter les nœuds DOM
    const domNodes = this.countDomNodes(container);

    // Compter les gestionnaires d'événements
    const eventHandlers = this.countEventHandlers(container);

    const metrics: PerformanceMetrics = {
      renderTime,
      memoryUsage,
      componentCount,
      domNodes,
      eventHandlers,
    };

    // Vérifier les seuils
    if (renderTime > finalThresholds.maxRenderTime) {
      violations.push(
        `Temps de rendu trop élevé: ${renderTime.toFixed(2)}ms > ${finalThresholds.maxRenderTime}ms`
      );
    }

    if (
      memoryUsage &&
      finalThresholds.maxMemoryUsage &&
      memoryUsage > finalThresholds.maxMemoryUsage
    ) {
      violations.push(
        `Utilisation mémoire trop élevée: ${(memoryUsage / 1024 / 1024).toFixed(2)}MB > ${(finalThresholds.maxMemoryUsage / 1024 / 1024).toFixed(2)}MB`
      );
    }

    if (componentCount > finalThresholds.maxComponentCount) {
      violations.push(
        `Trop de composants: ${componentCount} > ${finalThresholds.maxComponentCount}`
      );
    }

    if (domNodes > finalThresholds.maxDomNodes) {
      violations.push(`Trop de nœuds DOM: ${domNodes} > ${finalThresholds.maxDomNodes}`);
    }

    if (eventHandlers > finalThresholds.maxEventHandlers) {
      violations.push(
        `Trop de gestionnaires d'événements: ${eventHandlers} > ${finalThresholds.maxEventHandlers}`
      );
    }

    return {
      metrics,
      passed: violations.length === 0,
      violations,
    };
  }

  /**
   * Test de performance pour un composant avec Jest
   */
  static createPerformanceTest(
    name: string,
    renderFn: () => any,
    container: HTMLElement,
    thresholds?: Partial<PerformanceThresholds>
  ) {
    return async () => {
      const result = await this.measureComponentPerformance(renderFn, container, thresholds);

      if (!result.passed) {
        console.error(`❌ Test de performance échoué pour ${name}:`);
        result.violations.forEach(violation => console.error(`  - ${violation}`));
        console.log('📊 Métriques:', result.metrics);
      } else {
        console.log(`✅ Test de performance réussi pour ${name}`);
        console.log('📊 Métriques:', result.metrics);
      }

      expect(result.passed).toBe(true);
    };
  }

  /**
   * Benchmark de performance pour comparer les versions
   */
  static async benchmark(
    name: string,
    renderFn: () => any,
    iterations: number = 10
  ): Promise<{ average: number; min: number; max: number; median: number }> {
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      renderFn();
      const end = performance.now();
      times.push(end - start);
    }

    const sortedTimes = [...times].sort((a, b) => a - b);
    const average = times.reduce((sum, time) => sum + time, 0) / times.length;
    const min = Math.min(...times);
    const max = Math.max(...times);
    const median = sortedTimes[Math.floor(sortedTimes.length / 2)];

    console.log(`📊 Benchmark ${name}:`);
    console.log(`  - Moyenne: ${average.toFixed(2)}ms`);
    console.log(`  - Médiane: ${median.toFixed(2)}ms`);
    console.log(`  - Min: ${min.toFixed(2)}ms`);
    console.log(`  - Max: ${max.toFixed(2)}ms`);

    return { average, min, max, median };
  }
}

/**
 * Helper pour les tests Jest
 */
export function expectPerformanceToBeWithinThresholds(
  metrics: PerformanceMetrics,
  thresholds: Partial<PerformanceThresholds> = {}
) {
  const finalThresholds = { ...PerformanceTestUtils['defaultThresholds'], ...thresholds };

  if (metrics.renderTime > finalThresholds.maxRenderTime) {
    throw new Error(
      `Temps de rendu trop élevé: ${metrics.renderTime.toFixed(2)}ms > ${finalThresholds.maxRenderTime}ms`
    );
  }

  if (
    metrics.memoryUsage &&
    finalThresholds.maxMemoryUsage &&
    metrics.memoryUsage > finalThresholds.maxMemoryUsage
  ) {
    throw new Error(
      `Utilisation mémoire trop élevée: ${(metrics.memoryUsage / 1024 / 1024).toFixed(2)}MB > ${(finalThresholds.maxMemoryUsage / 1024 / 1024).toFixed(2)}MB`
    );
  }

  if (metrics.componentCount > finalThresholds.maxComponentCount) {
    throw new Error(
      `Trop de composants: ${metrics.componentCount} > ${finalThresholds.maxComponentCount}`
    );
  }

  if (metrics.domNodes > finalThresholds.maxDomNodes) {
    throw new Error(`Trop de nœuds DOM: ${metrics.domNodes} > ${finalThresholds.maxDomNodes}`);
  }

  if (metrics.eventHandlers > finalThresholds.maxEventHandlers) {
    throw new Error(
      `Trop de gestionnaires d'événements: ${metrics.eventHandlers} > ${finalThresholds.maxEventHandlers}`
    );
  }
}
