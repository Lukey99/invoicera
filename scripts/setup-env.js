#!/usr/bin/env node

/**
 * Script pour créer le fichier .env.local avec les bonnes variables
 */

const fs = require('fs');
const path = require('path');

const envContent = `# 🎯 Configuration Invoicera
# Copiez ce fichier vers .env.local et remplissez les valeurs

# 🔗 Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# 🌐 Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Invoicera

# 🚀 Cache Redis (Optionnel)
REDIS_URL=redis://localhost:6379

# 📊 Monitoring (Optionnel)
MONITORING_WEBHOOK_URL=https://your-monitoring-service.com/webhook
MONITORING_API_KEY=your_monitoring_api_key

# 📈 Analytics
ANALYTICS_ENABLED=true
PERFORMANCE_MONITORING=true
ERROR_TRACKING=true

# 💳 Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# 🔌 WebSocket Configuration
NEXT_PUBLIC_WS_URL=ws://localhost:3002

# 🧪 Tests
SUPABASE_TEST_MODE=true
`;

const envPath = path.join(__dirname, '..', '.env.local');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Fichier .env.local créé avec succès !');
  console.log('📝 N\'oubliez pas de remplir vos vraies clés Supabase et Stripe');
  console.log('🔧 Variables importantes à configurer :');
  console.log('   - NEXT_PUBLIC_SUPABASE_URL');
  console.log('   - NEXT_PUBLIC_SUPABASE_ANON_KEY');
  console.log('   - SUPABASE_SERVICE_ROLE_KEY');
  console.log('   - STRIPE_SECRET_KEY');
  console.log('   - STRIPE_WEBHOOK_SECRET');
  console.log('   - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY');
} catch (error) {
  console.error('❌ Erreur lors de la création du fichier .env.local:', error.message);
  process.exit(1);
}
