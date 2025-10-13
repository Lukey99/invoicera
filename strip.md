# 🚀 Guide Complet : Intégration Stripe avec Next.js et Supabase (2025)

## 📋 Table des matières

1. [Introduction](#introduction)
2. [Prérequis et Configuration](#prérequis-et-configuration)
3. [Architecture du Projet Invoicera](#architecture-du-projet-invoicera)
4. [Configuration Stripe](#configuration-stripe)
5. [Configuration Supabase](#configuration-supabase)
6. [Intégration Next.js](#intégration-nextjs)
7. [Gestion des Webhooks](#gestion-des-webhooks)
8. [Interface Utilisateur](#interface-utilisateur)
9. [Sécurité et Bonnes Pratiques](#sécurité-et-bonnes-pratiques)
10. [Tests et Déploiement](#tests-et-déploiement)
11. [Résolution de Problèmes](#résolution-de-problèmes)
12. [Ressources et Liens Utiles](#ressources-et-liens-utiles)

---

## 🎯 Introduction

Ce guide détaillé vous accompagne dans l'intégration complète de **Stripe** avec **Next.js 15** et **Supabase** pour votre projet **Invoicera** en 2025. Nous couvrirons tous les aspects : de la configuration initiale aux fonctionnalités avancées, en passant par la gestion des paiements, des abonnements et des webhooks.

### 🎯 Objectifs de ce guide

- ✅ Configuration complète de l'environnement
- ✅ Intégration sécurisée de Stripe
- ✅ Gestion des paiements et abonnements
- ✅ Interface utilisateur moderne
- ✅ Tests et déploiement
- ✅ Optimisations pour 2025

---

## 🛠️ Prérequis et Configuration

### 📦 Dépendances Requises

```bash
# Dépendances principales
npm install @supabase/supabase-js stripe @stripe/stripe-js
npm install @supabase/ssr @tanstack/react-query swr

# Dépendances de développement
npm install -D @types/stripe
```

### 🔧 Variables d'Environnement

Créez un fichier `.env.local` avec les variables suivantes :

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Configuration Invoicera
NEXT_PUBLIC_APP_URL=http://localhost:3000
STRIPE_WEBHOOK_ENDPOINT=/api/stripe/webhook
```

---

## 🏗️ Architecture du Projet Invoicera

### 📁 Structure des Dossiers

```
app/
├── (app)/                    # Pages protégées
│   ├── stripe/              # Gestion des factures Stripe
│   │   ├── invoices/        # Liste des factures
│   │   └── [id]/           # Détails d'une facture
│   ├── dashboard/           # Tableau de bord
│   ├── deliveries/          # Gestion des livraisons
│   └── components/          # Composants réutilisables
├── api/                     # Routes API
│   └── stripe/             # API Stripe
│       ├── webhook/        # Webhooks Stripe
│       ├── invoices/       # Gestion des factures
│       └── sync-initial/   # Synchronisation initiale
└── lib/                     # Utilitaires
    ├── supabase/           # Configuration Supabase
    └── stripe/             # Configuration Stripe
```

### 🔄 Flux de Données

```mermaid
graph TD
    A[Client] --> B[Next.js Frontend]
    B --> C[Supabase Auth]
    B --> D[Stripe Checkout]
    D --> E[Stripe Webhook]
    E --> F[Supabase Database]
    F --> G[Invoicera Interface]
```

---

## ⚙️ Configuration Stripe

### 1. 🏦 Création du Compte Stripe

1. **Inscription** : Créez un compte sur [stripe.com](https://stripe.com)
2. **Mode Test** : Activez le mode test pour les développements
3. **Configuration** : Récupérez vos clés API dans le tableau de bord

### 2. 🔑 Configuration des Clés API

```typescript
// lib/stripe/client.ts
import { loadStripe } from '@stripe/stripe-js';

export const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);
```

```typescript
// lib/stripe/server.ts
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia', // Version 2025
  typescript: true,
});
```

### 3. 🎯 Configuration des Produits et Prix

```typescript
// lib/stripe/products.ts
export const STRIPE_PRODUCTS = {
  BASIC_PLAN: {
    priceId: 'price_basic_monthly',
    name: 'Plan Basique',
    description: 'Accès aux fonctionnalités de base',
    amount: 2900, // 29€ en centimes
    currency: 'eur',
    interval: 'month'
  },
  PRO_PLAN: {
    priceId: 'price_pro_monthly', 
    name: 'Plan Pro',
    description: 'Fonctionnalités avancées',
    amount: 9900, // 99€ en centimes
    currency: 'eur',
    interval: 'month'
  }
} as const;
```

---

## 🗄️ Configuration Supabase

### 1. 🏗️ Schéma de Base de Données

```sql
-- Table des utilisateurs (étendue)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  stripe_customer_id TEXT UNIQUE,
  subscription_status TEXT DEFAULT 'inactive',
  subscription_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des factures Stripe
CREATE TABLE stripe_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_invoice_id TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES profiles(id),
  customer_id TEXT NOT NULL,
  amount_paid BIGINT NOT NULL,
  amount_due BIGINT NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  invoice_pdf TEXT,
  hosted_invoice_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des abonnements
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  stripe_subscription_id TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  price_id TEXT NOT NULL,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des livraisons
CREATE TABLE deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES stripe_invoices(id),
  user_id UUID REFERENCES profiles(id),
  tracking_number TEXT,
  status TEXT DEFAULT 'pending',
  delivery_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. 🔐 Configuration de l'Authentification

```typescript
// lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});
```

### 3. 🛡️ Politiques de Sécurité (RLS)

```sql
-- Politique pour les profils
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Politique pour les factures
CREATE POLICY "Users can view own invoices" ON stripe_invoices
  FOR SELECT USING (auth.uid() = user_id);

-- Politique pour les abonnements
CREATE POLICY "Users can view own subscriptions" ON subscriptions
  FOR SELECT USING (auth.uid() = user_id);
```

---

## 🚀 Intégration Next.js

### 1. 📄 Page de Factures

```typescript
// app/(app)/stripe/invoices/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useInvoices } from '../../hooks/useInvoices';
import { DataTable } from '../../components/DataTable';
import { StatusPill } from '../../components/StatusPill';

export default function InvoicesPage() {
  const { invoices, loading, error, refetch } = useInvoices();
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const columns = [
    {
      key: 'number',
      label: 'Numéro',
      render: (invoice) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            {invoice.number?.charAt(invoice.number.length - 1) || 'F'}
          </div>
          <div>
            <a href={`/stripe/invoices/${invoice.id}`} className="font-medium hover:text-blue-600">
              {invoice.number || invoice.id}
            </a>
          </div>
        </div>
      )
    },
    {
      key: 'customer',
      label: 'Client',
      render: (invoice) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 text-sm font-medium">
            {invoice.customer?.charAt(0) || 'C'}
          </div>
          <span>{invoice.customer}</span>
        </div>
      )
    },
    {
      key: 'total',
      label: 'Montant',
      render: (invoice) => (
        <span className="text-lg font-semibold">
          {(invoice.total / 100).toFixed(0)} €
        </span>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      render: (invoice) => <StatusPill status={invoice.status} />
    },
    {
      key: 'created_at',
      label: 'Créée le',
      render: (invoice) => (
        <span className="text-sm text-slate-600">
          {new Date(invoice.created_at).toLocaleDateString('fr-FR')}
        </span>
      )
    }
  ];

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Factures Stripe</h1>
        <button 
          onClick={refetch}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Actualiser
        </button>
      </div>
      
      <DataTable
        data={invoices}
        columns={columns}
        loading={loading}
        onRowClick={setSelectedInvoice}
      />
    </div>
  );
}
```

### 2. 🔧 Hook pour les Factures

```typescript
// app/(app)/hooks/useInvoices.tsx
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase/client';

export interface Invoice {
  id: string;
  stripe_invoice_id: string;
  customer_id: string;
  amount_paid: number;
  amount_due: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  created_at: string;
  updated_at: string;
}

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('stripe_invoices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (id: string, updates: Partial<Invoice>) => {
    try {
      const { error } = await supabase
        .from('stripe_invoices')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchInvoices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de mise à jour');
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  return {
    invoices,
    loading,
    error,
    refetch: fetchInvoices,
    updateInvoice
  };
}
```

### 3. 💳 Configuration du Paiement

```typescript
// app/api/stripe/create-checkout-session/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { priceId, userId } = await request.json();

    // Récupérer ou créer le client Stripe
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', userId)
      .single();

    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      // Créer un nouveau client Stripe
      const customer = await stripe.customers.create({
        metadata: { userId }
      });
      customerId = customer.id;

      // Sauvegarder l'ID client dans Supabase
      await supabase
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', userId);
    }

    // Créer la session de checkout
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error('Erreur création session:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session' },
      { status: 500 }
    );
  }
}
```

---

## 🔗 Gestion des Webhooks

### 1. 🎣 Route Webhook

```typescript
// app/api/stripe/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Erreur webhook:', err);
    return NextResponse.json({ error: 'Signature invalide' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionChange(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Événement non géré: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Erreur traitement webhook:', error);
    return NextResponse.json(
      { error: 'Erreur traitement webhook' },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  // Mettre à jour le profil utilisateur
  await supabase
    .from('profiles')
    .update({
      subscription_status: 'active',
      subscription_id: subscriptionId
    })
    .eq('stripe_customer_id', customerId);
}

async function handleSubscriptionChange(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  
  await supabase
    .from('subscriptions')
    .upsert({
      stripe_subscription_id: subscription.id,
      user_id: await getUserIdFromCustomerId(customerId),
      status: subscription.status,
      price_id: subscription.items.data[0].price.id,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end
    });
}

async function handlePaymentSucceeded(invoice: Stripe.Invoice) {
  // Enregistrer la facture dans Supabase
  await supabase
    .from('stripe_invoices')
    .insert({
      stripe_invoice_id: invoice.id,
      user_id: await getUserIdFromCustomerId(invoice.customer as string),
      customer_id: invoice.customer as string,
      amount_paid: invoice.amount_paid,
      amount_due: invoice.amount_due,
      currency: invoice.currency,
      status: invoice.status,
      invoice_pdf: invoice.invoice_pdf,
      hosted_invoice_url: invoice.hosted_invoice_url
    });
}

async function getUserIdFromCustomerId(customerId: string): Promise<string> {
  const { data } = await supabase
    .from('profiles')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .single();
  
  return data?.id;
}
```

### 2. 🔄 Synchronisation Initiale

```typescript
// app/api/stripe/sync-initial/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe/server';
import { supabase } from '../../../../lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();

    // Récupérer le profil utilisateur
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id')
      .eq('id', userId)
      .single();

    if (!profile?.stripe_customer_id) {
      return NextResponse.json({ error: 'Client Stripe non trouvé' }, { status: 404 });
    }

    // Synchroniser les factures
    const invoices = await stripe.invoices.list({
      customer: profile.stripe_customer_id,
      limit: 100
    });

    for (const invoice of invoices.data) {
      await supabase
        .from('stripe_invoices')
        .upsert({
          stripe_invoice_id: invoice.id,
          user_id: userId,
          customer_id: invoice.customer as string,
          amount_paid: invoice.amount_paid,
          amount_due: invoice.amount_due,
          currency: invoice.currency,
          status: invoice.status,
          invoice_pdf: invoice.invoice_pdf,
          hosted_invoice_url: invoice.hosted_invoice_url,
          created_at: new Date(invoice.created * 1000).toISOString()
        });
    }

    // Synchroniser les abonnements
    const subscriptions = await stripe.subscriptions.list({
      customer: profile.stripe_customer_id,
      limit: 100
    });

    for (const subscription of subscriptions.data) {
      await supabase
        .from('subscriptions')
        .upsert({
          stripe_subscription_id: subscription.id,
          user_id: userId,
          status: subscription.status,
          price_id: subscription.items.data[0].price.id,
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at_period_end: subscription.cancel_at_period_end
        });
    }

    return NextResponse.json({ 
      success: true, 
      invoices: invoices.data.length,
      subscriptions: subscriptions.data.length 
    });
  } catch (error) {
    console.error('Erreur synchronisation:', error);
    return NextResponse.json(
      { error: 'Erreur synchronisation' },
      { status: 500 }
    );
  }
}
```

---

## 🎨 Interface Utilisateur

### 1. 🎯 Composant de Paiement

```typescript
// app/(app)/components/StripeCheckout.tsx
'use client';

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { useToast } from '../hooks/useToast';

interface StripeCheckoutProps {
  priceId: string;
  userId: string;
  onSuccess?: () => void;
}

export default function StripeCheckout({ priceId, userId, onSuccess }: StripeCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleCheckout = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, userId })
      });

      const { sessionId } = await response.json();
      
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
      
      const { error } = await stripe!.redirectToCheckout({
        sessionId
      });

      if (error) {
        addToast('error', `Erreur: ${error.message}`);
      }
    } catch (error) {
      addToast('error', 'Erreur lors du paiement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleCheckout}
      disabled={loading}
      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-6 rounded-lg transition-colors"
    >
      {loading ? 'Chargement...' : 'Payer maintenant'}
    </button>
  );
}
```

### 2. 📊 Tableau de Bord

```typescript
// app/(app)/components/Dashboard.tsx
'use client';

import { useInvoices } from '../hooks/useInvoices';
import { useSubscriptions } from '../hooks/useSubscriptions';

export default function Dashboard() {
  const { invoices, loading: invoicesLoading } = useInvoices();
  const { subscriptions, loading: subsLoading } = useSubscriptions();

  const metrics = [
    {
      title: 'Revenus ce mois',
      value: `€${invoices
        .filter(inv => inv.status === 'paid')
        .reduce((sum, inv) => sum + inv.amount_paid, 0) / 100}`,
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Factures en attente',
      value: invoices.filter(inv => inv.status === 'open').length,
      change: '-3',
      trend: 'down'
    },
    {
      title: 'Abonnements actifs',
      value: subscriptions.filter(sub => sub.status === 'active').length,
      change: '+2',
      trend: 'up'
    }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Tableau de bord</h1>
      
      {/* Métriques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">
              {metric.title}
            </h3>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {metric.value}
            </p>
            <p className={`text-sm ${
              metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
            }`}>
              {metric.change}
            </p>
          </div>
        ))}
      </div>

      {/* Graphiques et listes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Factures récentes</h2>
          {/* Liste des factures récentes */}
        </div>
        
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Abonnements</h2>
          {/* Liste des abonnements */}
        </div>
      </div>
    </div>
  );
}
```

---

## 🛡️ Sécurité et Bonnes Pratiques

### 1. 🔐 Validation des Webhooks

```typescript
// lib/stripe/webhook-validation.ts
import { stripe } from './server';
import { headers } from 'next/headers';

export async function validateWebhookSignature(
  body: string,
  signature: string
): Promise<boolean> {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET non configuré');
    }

    stripe.webhooks.constructEvent(body, signature, webhookSecret);
    return true;
  } catch (error) {
    console.error('Erreur validation webhook:', error);
    return false;
  }
}
```

### 2. 🛡️ Protection des Routes API

```typescript
// lib/auth/middleware.ts
import { NextRequest } from 'next/server';
import { supabase } from '../supabase/server';

export async function requireAuth(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) {
    throw new Error('Token d\'authentification requis');
  }

  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    throw new Error('Token invalide');
  }

  return user;
}
```

### 3. 🔒 Variables d'Environnement Sécurisées

```typescript
// lib/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
  STRIPE_SECRET_KEY: z.string().startsWith('sk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_'),
});

export const env = envSchema.parse(process.env);
```

---

## 🧪 Tests et Déploiement

### 1. 🧪 Tests Unitaires

```typescript
// __tests__/stripe/webhook.test.ts
import { describe, it, expect, vi } from 'vitest';
import { POST } from '../../app/api/stripe/webhook/route';

describe('Stripe Webhook', () => {
  it('devrait traiter un événement checkout.session.completed', async () => {
    const mockEvent = {
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_123',
          customer: 'cus_test_123',
          subscription: 'sub_test_123'
        }
      }
    };

    const request = new Request('http://localhost:3000/api/stripe/webhook', {
      method: 'POST',
      body: JSON.stringify(mockEvent)
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
  });
});
```

### 2. 🚀 Configuration de Déploiement

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm run test
        
      - name: Build application
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          STRIPE_SECRET_KEY: ${{ secrets.STRIPE_SECRET_KEY }}
          
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

### 3. 📊 Monitoring et Analytics

```typescript
// lib/monitoring/analytics.ts
export class Analytics {
  static trackPayment(event: string, properties: Record<string, any>) {
    // Intégration avec votre service d'analytics
    console.log('Payment event:', event, properties);
  }

  static trackSubscription(event: string, properties: Record<string, any>) {
    console.log('Subscription event:', event, properties);
  }

  static trackError(error: Error, context: string) {
    console.error('Error tracked:', error.message, context);
  }
}
```

---

## 🔧 Résolution de Problèmes

### 1. ❌ Problèmes Courants

#### **Erreur de Webhook**
```bash
# Vérifier la signature
curl -X POST http://localhost:3000/api/stripe/webhook \
  -H "stripe-signature: whsec_..." \
  -d '{"type": "test"}'
```

#### **Erreur de Synchronisation**
```typescript
// Vérifier la connexion Supabase
const { data, error } = await supabase
  .from('stripe_invoices')
  .select('count')
  .limit(1);

if (error) {
  console.error('Erreur Supabase:', error);
}
```

### 2. 🐛 Debug et Logs

```typescript
// lib/debug/stripe-debug.ts
export function debugStripeEvent(event: any) {
  console.log('🔍 Stripe Event Debug:', {
    type: event.type,
    id: event.id,
    created: new Date(event.created * 1000),
    data: event.data.object
  });
}

export function debugSupabaseQuery(query: string, params: any) {
  console.log('🗄️ Supabase Query:', {
    query,
    params,
    timestamp: new Date().toISOString()
  });
}
```

---

## 📚 Ressources et Liens Utiles

### 🔗 Documentation Officielle

- [Stripe Documentation](https://stripe.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)

### 🛠️ Outils de Développement

- [Stripe CLI](https://stripe.com/docs/stripe-cli) - Test des webhooks en local
- [Stripe Dashboard](https://dashboard.stripe.com) - Interface d'administration
- [Supabase Dashboard](https://app.supabase.com) - Gestion de la base de données

### 📖 Guides Complémentaires

- [Guide d'intégration Stripe avec Next.js](https://stripe.com/docs/payments/quickstart)
- [Authentification Supabase](https://supabase.com/docs/guides/auth)
- [Déploiement Next.js sur Vercel](https://vercel.com/docs/deployments/overview)

### 🎯 Projet Invoicera

Ce guide est spécifiquement conçu pour votre projet **Invoicera**, une application de gestion de facturation et de livraisons. Les exemples et configurations sont adaptés à votre architecture existante.

---

## 🎉 Conclusion

Félicitations ! Vous avez maintenant une intégration complète de Stripe avec Next.js et Supabase pour votre projet Invoicera. Cette solution vous permet de :

✅ **Gérer les paiements** de manière sécurisée  
✅ **Traiter les abonnements** automatiquement  
✅ **Synchroniser les données** entre Stripe et Supabase  
✅ **Créer une interface** moderne et responsive  
✅ **Tester et déployer** en toute confiance  

### 🚀 Prochaines Étapes

1. **Testez** l'intégration en mode développement
2. **Configurez** les webhooks en production
3. **Personnalisez** l'interface selon vos besoins
4. **Surveillez** les performances et les erreurs
5. **Étendez** les fonctionnalités selon vos besoins

---

*Guide créé en 2025 pour Invoicera - Intégration Stripe, Next.js & Supabase* 🚀
