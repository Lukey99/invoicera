#!/usr/bin/env node

/**
 * Script de monitoring des performances en temps réel
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class PerformanceMonitor {
  constructor() {
    this.reportPath = path.join(__dirname, '../__tests__/performance/reports');
    this.historyPath = path.join(this.reportPath, 'performance-history.json');
    this.alertThresholds = {
      renderTime: 200, // ms
      memoryUsage: 50 * 1024 * 1024, // 50MB
      domNodes: 500,
    };
  }

  /**
   * Exécute les tests de performance
   */
  async runPerformanceTests() {
    console.log('🚀 Démarrage du monitoring des performances...\n');

    try {
      // Exécuter les tests
      console.log('📊 Exécution des tests de performance...');
      execSync('npm run test:performance:components', { stdio: 'inherit' });

      // Générer le rapport
      console.log('\n📈 Génération du rapport...');
      execSync('npm run test:performance:report', { stdio: 'inherit' });

      // Analyser les résultats
      await this.analyzeResults();
    } catch (error) {
      console.error("❌ Erreur lors de l'exécution des tests:", error.message);
      process.exit(1);
    }
  }

  /**
   * Analyse les résultats et génère des alertes
   */
  async analyzeResults() {
    const reportPath = path.join(this.reportPath, 'performance-report.json');

    if (!fs.existsSync(reportPath)) {
      console.error('❌ Rapport de performance non trouvé');
      return;
    }

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));

    console.log('\n📊 ANALYSE DES PERFORMANCES');
    console.log('='.repeat(50));

    // Analyser chaque suite de tests
    report.results.forEach(result => {
      if (result.success && result.metrics) {
        this.analyzeSuite(result);
      }
    });

    // Sauvegarder l'historique
    await this.saveHistory(report);

    // Vérifier les alertes
    this.checkAlerts(report);
  }

  /**
   * Analyse une suite de tests
   */
  analyzeSuite(result) {
    console.log(`\n📋 ${result.suite}`);
    console.log('-'.repeat(30));

    if (result.metrics.renderTimes && result.metrics.renderTimes.length > 0) {
      const avgRenderTime =
        result.metrics.renderTimes.reduce((a, b) => a + b, 0) / result.metrics.renderTimes.length;
      const status = avgRenderTime > this.alertThresholds.renderTime ? '⚠️' : '✅';
      console.log(`${status} Temps de rendu moyen: ${avgRenderTime.toFixed(2)}ms`);
    }

    if (result.metrics.memoryUsage && result.metrics.memoryUsage.length > 0) {
      const avgMemory =
        result.metrics.memoryUsage.reduce((a, b) => a + b, 0) / result.metrics.memoryUsage.length;
      const status = avgMemory > this.alertThresholds.memoryUsage ? '⚠️' : '✅';
      console.log(`${status} Utilisation mémoire: ${(avgMemory / 1024 / 1024).toFixed(2)}MB`);
    }

    if (result.metrics.domNodes && result.metrics.domNodes.length > 0) {
      const avgDomNodes =
        result.metrics.domNodes.reduce((a, b) => a + b, 0) / result.metrics.domNodes.length;
      const status = avgDomNodes > this.alertThresholds.domNodes ? '⚠️' : '✅';
      console.log(`${status} Nœuds DOM moyens: ${avgDomNodes.toFixed(0)}`);
    }
  }

  /**
   * Sauvegarde l'historique des performances
   */
  async saveHistory(report) {
    let history = [];

    if (fs.existsSync(this.historyPath)) {
      history = JSON.parse(fs.readFileSync(this.historyPath, 'utf8'));
    }

    // Ajouter le nouveau rapport
    history.push({
      timestamp: new Date().toISOString(),
      summary: report.summary,
      results: report.results,
    });

    // Garder seulement les 50 derniers rapports
    if (history.length > 50) {
      history = history.slice(-50);
    }

    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(this.reportPath)) {
      fs.mkdirSync(this.reportPath, { recursive: true });
    }

    fs.writeFileSync(this.historyPath, JSON.stringify(history, null, 2));
    console.log('\n💾 Historique sauvegardé');
  }

  /**
   * Vérifie les alertes de performance
   */
  checkAlerts(report) {
    console.log('\n🚨 VÉRIFICATION DES ALERTES');
    console.log('='.repeat(50));

    let hasAlerts = false;

    report.results.forEach(result => {
      if (result.success && result.metrics) {
        if (result.metrics.renderTimes) {
          const avgRenderTime =
            result.metrics.renderTimes.reduce((a, b) => a + b, 0) /
            result.metrics.renderTimes.length;
          if (avgRenderTime > this.alertThresholds.renderTime) {
            console.log(
              `⚠️  ALERTE: ${result.suite} - Temps de rendu élevé: ${avgRenderTime.toFixed(2)}ms`
            );
            hasAlerts = true;
          }
        }

        if (result.metrics.memoryUsage) {
          const avgMemory =
            result.metrics.memoryUsage.reduce((a, b) => a + b, 0) /
            result.metrics.memoryUsage.length;
          if (avgMemory > this.alertThresholds.memoryUsage) {
            console.log(
              `⚠️  ALERTE: ${result.suite} - Utilisation mémoire élevée: ${(avgMemory / 1024 / 1024).toFixed(2)}MB`
            );
            hasAlerts = true;
          }
        }
      }
    });

    if (!hasAlerts) {
      console.log('✅ Aucune alerte de performance détectée');
    }
  }

  /**
   * Affiche les tendances des performances
   */
  showTrends() {
    if (!fs.existsSync(this.historyPath)) {
      console.log('📈 Aucun historique disponible');
      return;
    }

    const history = JSON.parse(fs.readFileSync(this.historyPath, 'utf8'));

    if (history.length < 2) {
      console.log('📈 Pas assez de données pour analyser les tendances');
      return;
    }

    console.log('\n📈 TENDANCES DES PERFORMANCES');
    console.log('='.repeat(50));

    const latest = history[history.length - 1];
    const previous = history[history.length - 2];

    const durationChange = latest.summary.totalDuration - previous.summary.totalDuration;
    const testChange = latest.summary.totalTests - previous.summary.totalTests;

    console.log(`⏱️  Durée totale: ${durationChange > 0 ? '+' : ''}${durationChange}ms`);
    console.log(`🧪 Tests: ${testChange > 0 ? '+' : ''}${testChange}`);
    console.log(
      `📊 Taux de réussite: ${latest.summary.totalPassed}/${latest.summary.totalTests} (${((latest.summary.totalPassed / latest.summary.totalTests) * 100).toFixed(1)}%)`
    );
  }
}

// Exécuter le monitoring
if (require.main === module) {
  const monitor = new PerformanceMonitor();

  const command = process.argv[2];

  switch (command) {
    case 'run':
      monitor.runPerformanceTests();
      break;
    case 'trends':
      monitor.showTrends();
      break;
    default:
      console.log('Usage: node performance-monitor.js [run|trends]');
      console.log('  run    - Exécuter les tests de performance');
      console.log('  trends - Afficher les tendances');
  }
}

module.exports = PerformanceMonitor;
