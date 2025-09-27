/**
 * Script de test de performance automatisé
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class PerformanceTestRunner {
  constructor() {
    this.results = [];
    this.thresholds = {
      components: {
        maxRenderTime: 100,
        maxDomNodes: 500,
        maxComponentCount: 100,
        maxEventHandlers: 50,
      },
      pages: {
        maxRenderTime: 300,
        maxDomNodes: 800,
        maxComponentCount: 120,
        maxEventHandlers: 80,
      },
      integration: {
        maxRenderTime: 400,
        maxDomNodes: 1000,
        maxComponentCount: 150,
        maxEventHandlers: 100,
      },
    };
  }

  /**
   * Exécute tous les tests de performance
   */
  async runAllTests() {
    console.log('🚀 Démarrage des tests de performance...\n');

    const testSuites = [
      {
        name: 'Composants',
        pattern: '__tests__/performance/components-performance.test.tsx',
        thresholds: this.thresholds.components,
      },
      {
        name: 'Pages',
        pattern: '__tests__/performance/pages-performance.test.tsx',
        thresholds: this.thresholds.pages,
      },
      {
        name: 'Intégration',
        pattern: '__tests__/performance/integration-performance.test.tsx',
        thresholds: this.thresholds.integration,
      },
    ];

    for (const suite of testSuites) {
      console.log(`📊 Exécution des tests de performance - ${suite.name}...`);

      try {
        const result = await this.runTestSuite(suite);
        this.results.push({
          suite: suite.name,
          ...result,
          thresholds: suite.thresholds,
        });

        console.log(`✅ Tests ${suite.name} terminés\n`);
      } catch (error) {
        console.error(`❌ Erreur dans les tests ${suite.name}:`, error.message);
        this.results.push({
          suite: suite.name,
          success: false,
          error: error.message,
          thresholds: suite.thresholds,
        });
      }
    }

    this.generateReport();
  }

  /**
   * Exécute une suite de tests
   */
  async runTestSuite(suite) {
    const startTime = Date.now();

    try {
      const output = execSync(`npm test -- --testPathPatterns="${suite.pattern}" --verbose`, {
        encoding: 'utf8',
        stdio: 'pipe',
        cwd: process.cwd(),
      });

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Analyser la sortie pour extraire les métriques
      const metrics = this.parseTestOutput(output);

      return {
        success: true,
        duration,
        metrics,
        output: output.split('\n').slice(-20).join('\n'), // Dernières 20 lignes
      };
    } catch (error) {
      return {
        success: false,
        duration: Date.now() - startTime,
        error: error.message,
        output: error.stdout || error.stderr || '',
      };
    }
  }

  /**
   * Parse la sortie des tests pour extraire les métriques
   */
  parseTestOutput(output) {
    const metrics = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      renderTimes: [],
      memoryUsage: [],
      domNodes: [],
      componentCounts: [],
    };

    // Extraire les métriques des logs
    const lines = output.split('\n');

    lines.forEach(line => {
      // Compter les tests
      if (line.includes('✓') || line.includes('PASS')) {
        metrics.passedTests++;
      }
      if (line.includes('✗') || line.includes('FAIL')) {
        metrics.failedTests++;
      }

      // Extraire les temps de rendu
      const renderTimeMatch = line.match(/Temps de rendu: ([\d.]+)ms/);
      if (renderTimeMatch) {
        metrics.renderTimes.push(parseFloat(renderTimeMatch[1]));
      }

      // Extraire l'utilisation mémoire
      const memoryMatch = line.match(/Utilisation mémoire: ([\d.]+)MB/);
      if (memoryMatch) {
        metrics.memoryUsage.push(parseFloat(memoryMatch[1]));
      }

      // Extraire les nœuds DOM
      const domNodesMatch = line.match(/Nœuds DOM: ([\d]+)/);
      if (domNodesMatch) {
        metrics.domNodes.push(parseInt(domNodesMatch[1]));
      }

      // Extraire les composants
      const componentMatch = line.match(/Composants: ([\d]+)/);
      if (componentMatch) {
        metrics.componentCounts.push(parseInt(componentMatch[1]));
      }
    });

    metrics.totalTests = metrics.passedTests + metrics.failedTests;

    return metrics;
  }

  /**
   * Génère le rapport de performance
   */
  generateReport() {
    console.log('\n📊 RAPPORT DE PERFORMANCE\n');
    console.log('='.repeat(50));

    let totalTests = 0;
    let totalPassed = 0;
    let totalFailed = 0;
    let totalDuration = 0;

    this.results.forEach(result => {
      console.log(`\n📋 ${result.suite}`);
      console.log('-'.repeat(30));

      if (result.success) {
        console.log(`✅ Statut: Réussi`);
        console.log(`⏱️  Durée: ${result.duration}ms`);
        console.log(
          `🧪 Tests: ${result.metrics.totalTests} (${result.metrics.passedTests} réussis, ${result.metrics.failedTests} échoués)`
        );

        if (result.metrics.renderTimes.length > 0) {
          const avgRenderTime =
            result.metrics.renderTimes.reduce((a, b) => a + b, 0) /
            result.metrics.renderTimes.length;
          console.log(`⚡ Temps de rendu moyen: ${avgRenderTime.toFixed(2)}ms`);
        }

        if (result.metrics.memoryUsage.length > 0) {
          const avgMemory =
            result.metrics.memoryUsage.reduce((a, b) => a + b, 0) /
            result.metrics.memoryUsage.length;
          console.log(`💾 Utilisation mémoire moyenne: ${avgMemory.toFixed(2)}MB`);
        }

        if (result.metrics.domNodes.length > 0) {
          const avgDomNodes =
            result.metrics.domNodes.reduce((a, b) => a + b, 0) / result.metrics.domNodes.length;
          console.log(`🌳 Nœuds DOM moyens: ${avgDomNodes.toFixed(0)}`);
        }

        if (result.metrics.componentCounts.length > 0) {
          const avgComponents =
            result.metrics.componentCounts.reduce((a, b) => a + b, 0) /
            result.metrics.componentCounts.length;
          console.log(`🧩 Composants moyens: ${avgComponents.toFixed(0)}`);
        }

        totalTests += result.metrics.totalTests;
        totalPassed += result.metrics.passedTests;
        totalFailed += result.metrics.failedTests;
        totalDuration += result.duration;
      } else {
        console.log(`❌ Statut: Échoué`);
        console.log(`⏱️  Durée: ${result.duration}ms`);
        console.log(`🚨 Erreur: ${result.error}`);
      }
    });

    console.log('\n📊 RÉSUMÉ GLOBAL');
    console.log('='.repeat(50));
    console.log(`🧪 Total des tests: ${totalTests}`);
    console.log(`✅ Tests réussis: ${totalPassed}`);
    console.log(`❌ Tests échoués: ${totalFailed}`);
    console.log(`⏱️  Durée totale: ${totalDuration}ms`);
    console.log(
      `📈 Taux de réussite: ${totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(1) : 0}%`
    );

    // Sauvegarder le rapport
    this.saveReport();
  }

  /**
   * Sauvegarde le rapport dans un fichier
   */
  saveReport() {
    const reportPath = path.join(__dirname, 'performance-report.json');
    const report = {
      timestamp: new Date().toISOString(),
      results: this.results,
      summary: {
        totalTests: this.results.reduce((sum, r) => sum + (r.metrics?.totalTests || 0), 0),
        totalPassed: this.results.reduce((sum, r) => sum + (r.metrics?.passedTests || 0), 0),
        totalFailed: this.results.reduce((sum, r) => sum + (r.metrics?.failedTests || 0), 0),
        totalDuration: this.results.reduce((sum, r) => sum + (r.duration || 0), 0),
      },
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Rapport sauvegardé: ${reportPath}`);
  }
}

// Exécuter les tests si le script est appelé directement
if (require.main === module) {
  const runner = new PerformanceTestRunner();
  runner.runAllTests().catch(console.error);
}

module.exports = PerformanceTestRunner;
