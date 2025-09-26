#!/bin/bash

# Script pour exécuter tous les tests du système de vues de table

echo "🧪 Exécution des tests du système de vues de table"
echo "=================================================="

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages colorés
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier que nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    print_error "Ce script doit être exécuté depuis la racine du projet"
    exit 1
fi

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    print_status "Installation des dépendances..."
    npm install
fi

# 1. Tests unitaires des composants
print_status "Exécution des tests unitaires des composants..."
npm test -- __tests__/components/TableViewSelector.test.tsx --verbose
if [ $? -eq 0 ]; then
    print_success "Tests unitaires des composants réussis"
else
    print_error "Tests unitaires des composants échoués"
    exit 1
fi

# 2. Tests unitaires des hooks
print_status "Exécution des tests unitaires des hooks..."
npm test -- __tests__/hooks/useTableViewManager.test.tsx --verbose
if [ $? -eq 0 ]; then
    print_success "Tests unitaires des hooks réussis"
else
    print_error "Tests unitaires des hooks échoués"
    exit 1
fi

npm test -- __tests__/hooks/useTableWithViews.test.tsx --verbose
if [ $? -eq 0 ]; then
    print_success "Tests unitaires des hooks combinés réussis"
else
    print_error "Tests unitaires des hooks combinés échoués"
    exit 1
fi

# 3. Tests d'intégration
print_status "Exécution des tests d'intégration..."
npm test -- __tests__/integration/table-views.integration.test.tsx --verbose
if [ $? -eq 0 ]; then
    print_success "Tests d'intégration réussis"
else
    print_error "Tests d'intégration échoués"
    exit 1
fi

# 4. Tests E2E
print_status "Exécution des tests E2E..."
npm run test:e2e -- __tests__/e2e/table-views.e2e.test.tsx
if [ $? -eq 0 ]; then
    print_success "Tests E2E réussis"
else
    print_error "Tests E2E échoués"
    exit 1
fi

# 5. Tests de couverture
print_status "Exécution des tests avec couverture..."
npm run test:coverage -- __tests__/components/TableViewSelector.test.tsx __tests__/hooks/useTableViewManager.test.tsx __tests__/hooks/useTableWithViews.test.tsx __tests__/integration/table-views.integration.test.tsx
if [ $? -eq 0 ]; then
    print_success "Tests de couverture réussis"
else
    print_warning "Tests de couverture échoués (non critique)"
fi

# 6. Vérification des types TypeScript
print_status "Vérification des types TypeScript..."
npx tsc --noEmit
if [ $? -eq 0 ]; then
    print_success "Types TypeScript valides"
else
    print_error "Erreurs de types TypeScript"
    exit 1
fi

# 7. Vérification du linting
print_status "Vérification du linting..."
npm run format:check
if [ $? -eq 0 ]; then
    print_success "Code formaté correctement"
else
    print_warning "Problèmes de formatage détectés"
fi

# Résumé
echo ""
echo "=================================================="
print_success "Tous les tests du système de vues de table ont été exécutés !"
echo ""
echo "📊 Résumé des tests :"
echo "  ✅ Tests unitaires des composants"
echo "  ✅ Tests unitaires des hooks"
echo "  ✅ Tests d'intégration"
echo "  ✅ Tests E2E"
echo "  ✅ Vérification des types TypeScript"
echo ""
echo "🎉 Le système de vues de table est prêt pour la production !"
echo ""
