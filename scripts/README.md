# Scripts de Validation

Ce dossier contient les scripts de validation et de qualité pour l'application Invoicera.

## 🚀 Scripts Disponibles

### 1. Validation Complète

```bash
npm run validate:full
# ou
node scripts/validate-all.js
```

**Ce que fait :**

- ✅ Vérifie les prérequis (Node.js, npm, fichiers essentiels)
- ✅ Installe les dépendances (`npm ci`)
- ✅ Vérifie le formatage du code (Prettier)
- ✅ Formate automatiquement le code si nécessaire
- ✅ Vérifie TypeScript (`tsc --noEmit`)
- ✅ Vérifie ESLint (si configuré)
- ✅ Build l'application (`npm run build`)
- ✅ Exécute tous les tests unitaires
- ✅ Exécute tous les tests de performance
- ✅ Exécute les tests E2E (si disponibles)
- ✅ Vérifie la sécurité (`npm audit`)
- ✅ Vérifie la taille du bundle
- ✅ Génère un rapport détaillé

**Arrêt sur erreur :** OUI - S'arrête dès qu'une étape échoue

### 2. Validation Rapide

```bash
npm run validate:quick
# ou
node scripts/validate-quick.js
```

**Ce que fait :**

- ✅ Vérifie le formatage
- ✅ Build l'application
- ✅ Exécute les tests unitaires

**Arrêt sur erreur :** OUI - Version allégée pour les vérifications essentielles

### 3. Pré-commit Git

```bash
node scripts/pre-commit.js
```

**Ce que fait :**

- ✅ Vérifie le formatage
- ✅ Vérifie TypeScript
- ✅ Exécute les tests unitaires

**Arrêt sur erreur :** OUI - Empêche les commits avec des erreurs

## 📊 Rapports

### Rapport de Validation

Le script `validate-all.js` génère un rapport détaillé :

- **Fichier :** `validation-report.json`
- **Contenu :** Durée, étapes, erreurs, avertissements
- **Format :** JSON structuré

### Exemple de rapport

```json
{
  "timestamp": "2025-01-27T10:30:00.000Z",
  "totalTime": 45000,
  "steps": [
    {
      "name": "Installation des dépendances",
      "status": "success",
      "duration": 5000
    }
  ],
  "errors": [],
  "warnings": [],
  "success": true
}
```

## 🔧 Configuration

### Variables d'environnement

```bash
# Désactiver certains tests
SKIP_E2E_TESTS=true npm run validate:full
SKIP_PERFORMANCE_TESTS=true npm run validate:full

# Mode silencieux
SILENT=true npm run validate:full
```

### Personnalisation

Modifiez `scripts/validate-all.js` pour :

- Ajouter de nouvelles étapes
- Modifier les seuils de validation
- Changer les commandes exécutées

## 🚨 Gestion des Erreurs

### Types d'erreurs

1. **Erreurs critiques** : Arrêt immédiat du script
2. **Erreurs d'étape** : Arrêt à la fin de l'étape
3. **Avertissements** : Continuation avec notification

### Codes de sortie

- `0` : Succès complet
- `1` : Erreur détectée
- `2` : Erreur de configuration

## 🔄 Intégration CI/CD

### GitHub Actions

Le workflow `.github/workflows/validate.yml` :

- S'exécute sur push/PR
- Utilise `npm run validate:full`
- Upload le rapport comme artefact
- Comment les PR avec les résultats

### Hooks Git

Le hook `.husky/pre-commit` :

- S'exécute avant chaque commit
- Utilise `scripts/pre-commit.js`
- Empêche les commits avec erreurs

## 💡 Bonnes Pratiques

### Avant de commiter

```bash
# Validation rapide
npm run validate:quick
```

### Avant de pusher

```bash
# Validation complète
npm run validate:full
```

### En local

```bash
# Validation continue (watch mode)
npm run test -- --watch
```

### En production

```bash
# Validation complète + rapport
npm run validate:full > validation.log 2>&1
```

## 🛠️ Dépannage

### Erreur de formatage

```bash
npm run format
npm run validate:quick
```

### Erreur TypeScript

```bash
npx tsc --noEmit
# Corriger les erreurs
npm run validate:quick
```

### Erreur de build

```bash
npm run build
# Vérifier les erreurs
npm run validate:quick
```

### Tests qui échouent

```bash
npm run test
# Corriger les tests
npm run validate:quick
```

## 📈 Métriques de Qualité

Le script mesure :

- **Temps d'exécution** par étape
- **Taux de réussite** des tests
- **Taille du bundle** généré
- **Vulnérabilités** de sécurité
- **Conformité** du formatage

Ces métriques sont sauvegardées dans le rapport pour suivi historique.
