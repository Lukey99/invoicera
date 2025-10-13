# 🔧 Corrections Nécessaires pour l'Expertise Stripe

## 📦 Dépendances à Ajouter

```bash
# Dépendances Stripe manquantes
npm install stripe @stripe/stripe-js

# Types TypeScript
npm install -D @types/stripe

# Composants UI manquants
npm install @radix-ui/react-tabs @radix-ui/react-progress @radix-ui/react-alert-dialog
```

## 🔧 Variables d'Environnement à Corriger

```env
# AVANT (incorrect)
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=...

# APRÈS (correct)
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## 🎯 Composants UI à Créer

### 1. Tabs Component
```typescript
// components/ui/tabs.tsx
import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

const Tabs = TabsPrimitive.Root
const TabsList = TabsPrimitive.List
const TabsTrigger = TabsPrimitive.Trigger
const TabsContent = TabsPrimitive.Content

export { Tabs, TabsList, TabsTrigger, TabsContent }
```

### 2. Progress Component
```typescript
// components/ui/progress.tsx
import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>
>(({ className, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    )}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className="h-full w-full flex-1 bg-primary transition-all"
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
))
Progress.displayName = ProgressPrimitive.Root.displayName

export { Progress }
```

### 3. Alert Component
```typescript
// components/ui/alert.tsx
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

const alertVariants = cva(
  "relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        destructive:
          "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
))
Alert.displayName = "Alert"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertDescription }
```

## 🚨 Erreurs TypeScript à Corriger

### 1. Payment Expert - Type Any
```typescript
// Dans lib/stripe/payment-expert.ts ligne 363
// AVANT
const failedPayments = await stripe.paymentIntents.list({
  limit: 100
});

// APRÈS
const failedPayments = await stripe.paymentIntents.list({
  limit: 100
});

// Ajouter le type explicite
const failedPayments: Stripe.PaymentIntent[] = await stripe.paymentIntents.list({
  limit: 100
});
```

### 2. Imports Stripe Manquants
```typescript
// Dans tous les fichiers lib/stripe/
// AVANT
import Stripe from 'stripe';

// APRÈS (après installation)
import Stripe from 'stripe';
```

## 🎯 API Routes Manquantes

### 1. Dashboard Metrics API
```typescript
// app/api/stripe/dashboard-metrics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { InvoiceraAnalyticsExpert } from '../../../../lib/stripe/analytics-expert';

export async function GET(request: NextRequest) {
  try {
    const metrics = await InvoiceraAnalyticsExpert.getInvoiceraMetrics('30d');
    return NextResponse.json(metrics);
  } catch (error) {
    return NextResponse.json({ error: 'Erreur métriques' }, { status: 500 });
  }
}
```

## 🗄️ Tables Supabase Manquantes

```sql
-- Tables nécessaires pour l'expertise Stripe
CREATE TABLE stripe_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES profiles(id),
  customer_id TEXT NOT NULL,
  amount BIGINT NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  fraud_score INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE checkout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES profiles(id),
  price_id TEXT NOT NULL,
  plan_type TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE sync_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  event_type TEXT NOT NULL,
  metrics JSONB,
  status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id),
  session_id TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🎯 Tests Manquants

### 1. Tests Unitaires
```typescript
// __tests__/stripe/pricing-expert.test.ts
import { InvoiceraPricingExpert } from '../../lib/stripe/pricing-expert';

describe('InvoiceraPricingExpert', () => {
  test('should create usage based pricing', async () => {
    // Test implementation
  });
});
```

### 2. Tests d'Intégration
```typescript
// __tests__/stripe/webhook.test.ts
import { POST } from '../../app/api/stripe/webhook/route';

describe('Stripe Webhook', () => {
  test('should handle payment_intent.succeeded', async () => {
    // Test implementation
  });
});
```

## 🚀 Améliorations Suggérées

### 1. Cache Redis
```typescript
// lib/cache/redis.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!);

export class CacheManager {
  static async set(key: string, value: any, ttl: number = 3600) {
    await redis.setex(key, ttl, JSON.stringify(value));
  }
  
  static async get(key: string) {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  }
}
```

### 2. Monitoring Avancé
```typescript
// lib/monitoring/stripe-monitor.ts
export class StripeMonitor {
  static async trackEvent(event: string, data: any) {
    // Envoyer à votre service de monitoring
    console.log(`[STRIPE] ${event}:`, data);
  }
}
```

### 3. Configuration Environnement
```typescript
// lib/config/stripe-config.ts
export const STRIPE_CONFIG = {
  apiVersion: '2024-12-18.acacia',
  maxNetworkRetries: 3,
  timeout: 30000,
  webhookTolerance: 300,
  retryDelays: [1000, 2000, 4000, 8000]
};
```
