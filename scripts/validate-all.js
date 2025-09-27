#!/usr/bin/env node

/**
 * Script de validation complète de l'application
 * S'arrête dès qu'une erreur est détectée
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class ApplicationValidator {
  constructor() {
    this.startTime = Date.now();
    this.errors = [];
    this.warnings = [];
    this.steps = [];
  }

  /**
   * Exécute une commande et gère les erreurs
   */
  executeCommand(command, description, options = {}) {
    console.log(`\n🔍 ${description}...`);
    const stepStart = Date.now();

    try {
      const output = execSync(command, {
        encoding: 'utf8',
        stdio: 'pipe',
        cwd: process.cwd(),
        ...options,
      });

      const duration = Date.now() - stepStart;
      console.log(`✅ ${description} - Réussi (${duration}ms)`);

      this.steps.push({
        name: description,
        status: 'success',
        duration,
        output: output.trim(),
      });

      return output;
    } catch (error) {
      const duration = Date.now() - stepStart;
      console.error(`❌ ${description} - ÉCHEC (${duration}ms)`);
      console.error(`Erreur: ${error.message}`);

      this.steps.push({
        name: description,
        status: 'error',
        duration,
        error: error.message,
        output: error.stdout || error.stderr || '',
      });

      this.errors.push({
        step: description,
        error: error.message,
        output: error.stdout || error.stderr || '',
      });

      throw new Error(`Échec à l'étape: ${description}`);
    }
  }

  /**
   * Vérifie les prérequis
   */
  checkPrerequisites() {
    console.log('🚀 Vérification des prérequis...');

    // Vérifier Node.js
    try {
      const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
      console.log(`✅ Node.js: ${nodeVersion}`);
    } catch (error) {
      throw new Error("Node.js n'est pas installé");
    }

    // Vérifier npm
    try {
      const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
      console.log(`✅ npm: ${npmVersion}`);
    } catch (error) {
      throw new Error("npm n'est pas installé");
    }

    // Vérifier les fichiers essentiels
    const essentialFiles = [
      'package.json',
      'next.config.ts',
      'tsconfig.json',
      'tailwind.config.ts',
      'jest.config.js',
    ];

    for (const file of essentialFiles) {
      if (!fs.existsSync(file)) {
        throw new Error(`Fichier manquant: ${file}`);
      }
      console.log(`✅ ${file} - Présent`);
    }

    console.log('✅ Tous les prérequis sont satisfaits\n');
  }

  /**
   * Installation des dépendances
   */
  installDependencies() {
    this.executeCommand('npm ci', 'Installation des dépendances (npm ci)', { stdio: 'inherit' });
  }

  /**
   * Vérification du formatage du code
   */
  checkCodeFormatting() {
    this.executeCommand('npm run format:check', 'Vérification du formatage du code (Prettier)');
  }

  /**
   * Formatage du code
   */
  formatCode() {
    this.executeCommand('npm run format', 'Formatage du code (Prettier)', { stdio: 'inherit' });
  }

  /**
   * Vérification TypeScript
   */
  checkTypeScript() {
    this.executeCommand('npx tsc --noEmit', 'Vérification TypeScript (sans émission)');
  }

  /**
   * Vérification ESLint
   */
  checkLinting() {
    try {
      this.executeCommand(
        'npx eslint . --ext .ts,.tsx,.js,.jsx --max-warnings 0',
        'Vérification ESLint'
      );
    } catch (error) {
      // ESLint peut ne pas être configuré, on continue
      console.log("⚠️  ESLint non configuré, passage à l'étape suivante");
    }
  }

  /**
   * Build de l'application
   */
  buildApplication() {
    this.executeCommand('npm run build', "Build de l'application Next.js", { stdio: 'inherit' });
  }

  /**
   * Tests unitaires
   */
  runUnitTests() {
    this.executeCommand('npm run test -- --passWithNoTests', 'Tests unitaires (Jest)', {
      stdio: 'inherit',
    });
  }

  /**
   * Tests de performance
   */
  runPerformanceTests() {
    this.executeCommand('npm run test:performance', 'Tests de performance', { stdio: 'inherit' });
  }

  /**
   * Tests E2E
   */
  runE2ETests() {
    try {
      this.executeCommand('npm run test:e2e', 'Tests E2E (Playwright)', { stdio: 'inherit' });
    } catch (error) {
      console.log("⚠️  Tests E2E non disponibles, passage à l'étape suivante");
    }
  }

  /**
   * Vérification de la sécurité
   */
  checkSecurity() {
    try {
      this.executeCommand(
        'npm audit --audit-level=moderate',
        'Vérification de la sécurité (npm audit)'
      );
    } catch (error) {
      console.log('⚠️  Vulnérabilités de sécurité détectées, mais on continue');
      this.warnings.push({
        step: 'Sécurité',
        message: 'Vulnérabilités détectées par npm audit',
      });
    }
  }

  /**
   * Vérification de la taille du bundle
   */
  checkBundleSize() {
    try {
      // Vérifier si le dossier .next existe après le build
      if (fs.existsSync('.next')) {
        const stats = fs.statSync('.next');
        const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
        console.log(`📦 Taille du build: ${sizeInMB} MB`);

        if (stats.size > 50 * 1024 * 1024) {
          // 50MB
          this.warnings.push({
            step: 'Taille du bundle',
            message: `Build volumineux: ${sizeInMB} MB`,
          });
        }
      }
    } catch (error) {
      console.log('⚠️  Impossible de vérifier la taille du bundle');
    }
  }

  /**
   * Génération du rapport final
   */
  generateReport() {
    const totalTime = Date.now() - this.startTime;

    console.log('\n' + '='.repeat(60));
    console.log('📊 RAPPORT DE VALIDATION FINALE');
    console.log('='.repeat(60));

    console.log(`⏱️  Durée totale: ${(totalTime / 1000).toFixed(2)}s`);
    console.log(`✅ Étapes réussies: ${this.steps.filter(s => s.status === 'success').length}`);
    console.log(`❌ Étapes échouées: ${this.steps.filter(s => s.status === 'error').length}`);
    console.log(`⚠️  Avertissements: ${this.warnings.length}`);

    if (this.errors.length > 0) {
      console.log('\n❌ ERREURS DÉTECTÉES:');
      this.errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error.step}: ${error.error}`);
      });
    }

    if (this.warnings.length > 0) {
      console.log('\n⚠️  AVERTISSEMENTS:');
      this.warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning.step}: ${warning.message}`);
      });
    }

    console.log('\n📋 DÉTAIL DES ÉTAPES:');
    this.steps.forEach((step, index) => {
      const status = step.status === 'success' ? '✅' : '❌';
      console.log(`  ${index + 1}. ${status} ${step.name} (${step.duration}ms)`);
    });

    // Sauvegarder le rapport
    const report = {
      timestamp: new Date().toISOString(),
      totalTime,
      steps: this.steps,
      errors: this.errors,
      warnings: this.warnings,
      success: this.errors.length === 0,
    };

    const reportPath = path.join(__dirname, '../validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n💾 Rapport sauvegardé: ${reportPath}`);

    return this.errors.length === 0;
  }

  /**
   * Exécute la validation complète
   */
  async validate() {
    try {
      console.log('🚀 DÉMARRAGE DE LA VALIDATION COMPLÈTE');
      console.log('='.repeat(60));

      // 1. Vérification des prérequis
      this.checkPrerequisites();

      // 2. Installation des dépendances
      this.installDependencies();

      // 3. Vérification du formatage
      this.checkCodeFormatting();

      // 4. Formatage du code (si nécessaire)
      try {
        this.formatCode();
        // Re-vérifier après formatage
        this.checkCodeFormatting();
      } catch (error) {
        console.log('⚠️  Formatage automatique échoué, mais on continue');
      }

      // 5. Vérification TypeScript
      this.checkTypeScript();

      // 6. Vérification ESLint
      this.checkLinting();

      // 7. Build de l'application
      this.buildApplication();

      // 8. Tests unitaires
      this.runUnitTests();

      // 9. Tests de performance
      this.runPerformanceTests();

      // 10. Tests E2E
      this.runE2ETests();

      // 11. Vérification de la sécurité
      this.checkSecurity();

      // 12. Vérification de la taille du bundle
      this.checkBundleSize();

      // 13. Génération du rapport
      const success = this.generateReport();

      if (success) {
        console.log("\n🎉 VALIDATION RÉUSSIE ! L'application est prête pour la production.");
        process.exit(0);
      } else {
        console.log('\n💥 VALIDATION ÉCHOUÉE ! Des erreurs ont été détectées.');
        process.exit(1);
      }
    } catch (error) {
      console.error('\n💥 ERREUR CRITIQUE:', error.message);
      console.log('\n🛑 ARRÊT DE LA VALIDATION');
      process.exit(1);
    }
  }
}

// Exécuter la validation si le script est appelé directement
if (require.main === module) {
  const validator = new ApplicationValidator();
  validator.validate();
}

module.exports = ApplicationValidator;
