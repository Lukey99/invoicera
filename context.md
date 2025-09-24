# context.md — SaaS Devis & Facturation (FR) — MVP prêt à coder

Ce document sert de **single source of truth** pour implémenter l’app dans Cursor (Next.js + Node/TS). Il décrit **vision produit, exigences légales FR, architecture, schéma de données, contrats d’API, critères d’acceptation, tests, sécurité** et **roadmap**.

---

## 0) Vision & positionnement

**Pour qui ?** Artisans & indépendants FR + TPE e‑commerce qui utilisent **Stripe Billing**.
**Proposition :** Suivre la **facturation Stripe** (produits, prix, factures) et gérer **simplement les livraisons** liées aux factures/commandes — l’utilisateur met à jour les statuts manuellement (livré / en stock / rupture).
**Différenciant :** simplicité mobile‑first, conformité FR côté pièces internes, synchro Stripe (read‑only + webhook), et module **Livraisons** minimaliste mais robuste.

**Métriques de succès** (MVP) :

- Sync Stripe initiale < 2 min pour 1k objets (local test).
- Latence webhook → UI < 5 s (dev).
- 100% des factures Stripe mappées dans l’app (produits, prix, montants).
- Gestion statuts de livraison sans intégration transporteur.

---

## 1) Légal FR — exigences MVP

- **Mentions obligatoires facture** : vendeur/acheteur (SIRET/TVA), numéro unique, dates (émission, prestation), détail lignes, quantités, PU HT, TVA %, montants HT/TVA/TTC, conditions, pénalités de retard, escompte éventuel.
- **Numérotation** : **chronologique, continue, sans trous ni doublons**. Verrouillée à l’émission.
- **Immutabilité** : facture `issued` non modifiable ; correction via **Avoir** (note de crédit) uniquement.
- **Archivage 10 ans** : conserver PDF + snapshot JSON des données utilisées.
- **Auto-entrepreneur** : TVA = 0 ; mention **« TVA non applicable – art. 293 B du CGI »**.
- **Préparer V2** : Factur-X/UBL + connexion PDP (facturation électronique 2026).

---

## 2) Stack & principes

- **Front** : Next.js (App Router), TypeScript, Tailwind, shadcn/ui.
- **API** : Next.js Route Handlers (REST) ; Zod pour validation.
- **DB** : PostgreSQL (Supabase/Railway).
- **Files** : S3‑compatible (Backblaze/Wasabi) pour PDFs (internes) si besoin.
- **Queue** : BullMQ (Redis) pour jobs (webhooks/idempotence/sync).
- **PDF** : HTML→PDF via Puppeteer (optionnel si on ne génère pas nos factures).
- **Auth** : **Supabase Auth** (email magic link). Client: `@supabase/supabase-js`. Côté serveur: client **service-role** pour tâches/seeders/webhooks.
- **Stripe** : **Stripe Billing en lecture + webhooks** (invoices, products, prices, customers, payment_intents).
- **TZ** : Europe/Paris.
- **Infra** : monorepo optionnel.

**Non-fonctionnels**

- **RLS policies Supabase** : scoper toutes les données par `workspace_id`, avec vérification `auth.uid()` via la table `workspace_users`. Exemple :

```sql
create policy "Users can access their workspace data"
on workspaces
for select using (
  exists (
    select 1 from workspace_users wu
    where wu.workspace_id = workspaces.id
    and wu.user_id = auth.uid()
  )
);
```

- Observabilité : logs structurés (pino), audit events DB, **journal des webhooks Stripe**.
- Idempotence webhook via `event_id` + `signature`.

---

## 3) Structure projet

```
apps/
  web/ (Next.js)
    src/app/(dashboard)
    src/app/api/*
    src/components/*
    src/lib/* (auth, db, s3, pdf, numbering, audit)
    src/styles/*
  worker/ (BullMQ jobs)
packages/
  db/ (Prisma schema + migrations)
  shared/ (types, zod)
```

### ✅ Additions Stripe & Livraisons (nouveaux modèles)

```prisma
model StripeAccount {
  id            String @id @default(cuid())
  workspaceId   String
  accountId     String   // acct_*
  createdAt     DateTime @default(now())
}

model StripeWebhookEvent {
  id            String @id @default(cuid())
  workspaceId   String
  stripeEventId String @unique // evt_*
  type          String
  payload       Json
  receivedAt    DateTime @default(now())
  processedAt   DateTime?
}

model StripeCustomerRef {
  id            String @id @default(cuid())
  workspaceId   String
  customerId    String @unique // cus_*
  email         String?
  clientId      String? // lien vers Client si mappé
}

model StripeProductRef {
  id            String @id @default(cuid())
  workspaceId   String
  productId     String @unique // prod_*
  name          String
  active        Boolean @default(true)
  itemId        String? // lien vers Item si mappé
}

model StripePriceRef {
  id            String @id @default(cuid())
  workspaceId   String
  priceId       String @unique // price_*
  currency      String
  unitAmount    Int // en cents
  vatExclusive  Boolean @default(true)
  productRefId  String
}

model StripeInvoiceRef {
  id            String @id @default(cuid())
  workspaceId   String
  invoiceId     String @unique // in_*
  status        String // draft|open|paid|void|uncollectible
  number        String?
  customerRefId String?
  total         Int // cents
  subtotal      Int // cents
  currency      String
  issuedAt      DateTime?
}

model StripeInvoiceLineRef {
  id              String @id @default(cuid())
  stripeInvoiceId String
  priceRefId      String?
  productRefId    String?
  description     String?
  quantity        Int?
  unitAmount      Int? // cents
}

model Delivery {
  id            String @id @default(cuid())
  workspaceId   String
  // Optionnel: rattacher à une facture Stripe
  stripeInvoiceRefId String?
  reference     String // ex: LIV-2025-0001 (numérotation simple)
  status        String // pending|in_transit|delivered
  createdAt     DateTime @default(now())
  updatedAt     DateTime @default(now())
  items         DeliveryItem[]
}

model DeliveryItem {
  id              String @id @default(cuid())
  deliveryId      String
  // Lier à un produit Stripe ou Item interne
  stripeProductRefId String?
  itemId          String?
  description     String
  quantity        Int
  stockStatus     String // in_stock|out_of_stock
}
```

---

## 4) Modèle de données (Prisma-ish)

```prismaprisma
model Workspace {
  id               String @id @default(cuid())
  name             String
  siret            String?
  vatNumber        String?
  address          String?
  city             String?
  zip              String?
  country          String @default("FR")
  autoEntrepreneur Boolean @default(false)
  legalMentions    String? // pénalités, escompte, conditions
  invoicePrefix    String  // ex: "A"
  users            WorkspaceUser[]
  clients          Client[]
  items            Item[]
  invoices         Invoice[]
  quotes           Quote[]
  counters         Counter[]
}

model WorkspaceUser {
  id          String @id @default(cuid())
  workspaceId String
  userId      String
  role        String // ADMIN|USER
}

model Client {
  id          String @id @default(cuid())
  workspaceId String
  name        String
  email       String?
  address     String?
  city        String?
  zip         String?
  country     String?
  siret       String?
  vatIntra    String?
}

model Item {
  id          String @id @default(cuid())
  workspaceId String
  name        String
  sku         String?
  unit        String? // h, unité, m², etc.
  unitPriceHT Decimal @db.Decimal(12,2)
  vatRate     Decimal @db.Decimal(5,2) // 0, 5.5, 10, 20
}

model Quote {
  id          String @id @default(cuid())
  workspaceId String
  clientId    String
  status      String // draft|sent|accepted|invoiced|expired
  number      String?
  issueDate   DateTime?
  expireDate  DateTime?
  currency    String @default("EUR")
  conditions  String?
  penaltyRate Decimal? @db.Decimal(5,2)
  discountTerms String?
  signatureIp   String?
  signatureAt   DateTime?
  totalsHT    Decimal @db.Decimal(12,2)
  totalsTVA   Decimal @db.Decimal(12,2)
  totalsTTC   Decimal @db.Decimal(12,2)
  lines       QuoteLine[]
}

model QuoteLine {
  id        String @id @default(cuid())
  quoteId   String
  itemId    String?
  description String
  qty       Decimal @db.Decimal(12,3)
  unitPriceHT Decimal @db.Decimal(12,2)
  vatRate   Decimal @db.Decimal(5,2)
  discount  Decimal? @db.Decimal(5,2)
}

model Invoice {
  id            String @id @default(cuid())
  workspaceId   String
  clientId      String
  status        String // draft|issued|paid|partially_paid|canceled
  number        String @unique
  issueDate     DateTime
  dueDate       DateTime?
  currency      String @default("EUR")
  conditions    String?
  penaltyRate   Decimal? @db.Decimal(5,2)
  discountTerms String?
  ae293b        Boolean @default(false) // auto-entrepreneur mention
  totalsHT      Decimal @db.Decimal(12,2)
  totalsTVA     Decimal @db.Decimal(12,2)
  totalsTTC     Decimal @db.Decimal(12,2)
  pdfUrl        String?
  dataSnapshot  Json // client + lignes + taux + mentions
  integrityHash String?
  lines         InvoiceLine[]
}

model InvoiceLine {
  id          String @id @default(cuid())
  invoiceId   String
  itemId      String?
  description String
  qty         Decimal @db.Decimal(12,3)
  unitPriceHT Decimal @db.Decimal(12,2)
  vatRate     Decimal @db.Decimal(5,2)
  discount    Decimal? @db.Decimal(5,2)
}

model CreditNote {
  id            String @id @default(cuid())
  workspaceId   String
  invoiceId     String
  number        String @unique
  issueDate     DateTime
  totalsHT      Decimal @db.Decimal(12,2)
  totalsTVA     Decimal @db.Decimal(12,2)
  totalsTTC     Decimal @db.Decimal(12,2)
  pdfUrl        String?
  dataSnapshot  Json
  integrityHash String?
}

model Counter {
  id          String @id @default(cuid())
  workspaceId String
  year        Int
  type        String // invoice|credit
  current     Int @default(0)
  @@unique([workspaceId, year, type])
}

model AuditLog {
  id          String @id @default(cuid())
  workspaceId String
  actorId     String
  action      String // INVOICE_ISSUE, INVOICE_PAY, CREDIT_CREATE...
  entity      String // invoice|credit|quote
  entityId    String
  at          DateTime @default(now())
  beforeHash  String?
  afterHash   String?
}
```

---

## 5) Contrats d’API (REST, JSON)

### Auth

- `POST /api/auth/signin` { email }

### Stripe sync (lecture + webhooks)

- `POST /api/stripe/webhook` — reçoit les événements (type: `invoice.created|updated|finalized|paid`, `product.created|updated`, `price.created|updated`, `customer.*`). Idempotent via `stripeEventId`.
- `POST /api/stripe/sync-initial` — job de **sync initiale** (products, prices, customers, invoices + lines).

### Clients / Items (internes)

- `GET /api/clients` — clients internes (peuvent être mappés à des `StripeCustomerRef`).
- `POST /api/clients`
- `GET /api/items`
- `POST /api/items`

### Factures (lecture Stripe)

- `GET /api/stripe/invoices` — liste paginée des `StripeInvoiceRef` + lignes.
- `GET /api/stripe/invoices/:id` — détail + lignes + lien vers livraisons liées.

### Livraisons (manuel)

- `GET /api/deliveries` — liste filtrable (status, lié à invoice, date).
- `POST /api/deliveries` { stripeInvoiceRefId?, reference?, items:\[{ description, quantity, stripeProductRefId?, itemId?, stockStatus }] }
- `PATCH /api/deliveries/:id` { status }
- `PATCH /api/deliveries/:id/items/:itemId` { stockStatus } // **l’utilisateur gère manuellement**

**Erreurs d’intérêt**

- 409 `WEBHOOK_DUPLICATE`
- 400 `WEBHOOK_SIGNATURE_INVALID`
- 404 `DELIVERY_NOT_FOUND`
- 422 `INVALID_STATUS`

---

## 6) Règles métier — implémentation

**Stripe (lecture & mapping)**

- **Sync initiale** : paginer Stripe (products, prices, customers, invoices + lines) → stocker dans `Stripe*Ref`.
- **Webhooks** : vérifier signature, idempotence par `stripeEventId`, upsert des refs. Ne pas créer de factures internes — **l’app suit Stripe**.
- **Mapping optionnel** : lier `StripeCustomerRef → Client` et `StripeProductRef → Item` pour reporting/stock.

**Livraisons (manuel)**

- Création d’une `Delivery` éventuellement reliée à une facture Stripe (`stripeInvoiceRefId`).
- Statuts **manuels** : `pending|in_transit|delivered` côté livraison ; par item : `in_stock|out_of_stock`.
- Aucune intégration transporteur : UX simple (select/toggle) + historique `updatedAt`.

**Numérotation livraisons**

- Série simple : `LIV-YYYY-000001` via table `Counter (type: delivery)`.

**Conformité**

- Les documents légaux restent ceux de Stripe pour la facturation. L’app n’édite pas les factures Stripe.

---

## 7) PDF — gabarit (optionnel)

- Si besoin d’exports internes (bordereaux de livraison) :
  - En‑tête workspace, référence livraison, lien facture Stripe (si présent).
  - Tableau : article, quantité, stockStatus.
  - Notes internes.

- Sauvegarde S3 (facultatif au MVP).

---

## 8) Sécurité & conformité

- Auth obligatoire (sauf webhook Stripe → signature requise + secret).
- Autorisations : ressources isolées par `workspaceId`.
- **Webhook** : vérifier signature Stripe, idempotence, journaliser payload, possibilité de rejouer un event non traité.
- RGPD : export/suppression données (hors refs Stripe minimisées).

---

## 9) Test plan (MVP)

- **Stripe sync** :
  - Sync initiale → présence de products/prices/customers/invoices/lines.
  - Webhook `invoice.paid` → mise à jour `StripeInvoiceRef.status=paid`.
  - Idempotence `WEBHOOK_DUPLICATE`.

- **Livraisons** :
  - Création livraison liée à une facture Stripe.
  - Changement de `status` livraison et `stockStatus` item (validation 422 si invalide).
  - Numérotation `LIV-YYYY-xxxxx` sans doublon en concurrence.

---

## 10) .env exemple (dev)

```
DATABASE_URL=postgres://...
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
EMAIL_FROM=noreply@tondomaine.fr
S3_ENDPOINT=...
S3_KEY=...
S3_SECRET=...
S3_BUCKET=biz-docs
REDIS_URL=redis://...
TIMEZONE=Europe/Paris
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

DATABASE_URL=postgres\://...
NEXTAUTH_SECRET=...
EMAIL_SERVER=...
EMAIL_FROM=[noreply@tondomaine.fr](mailto:noreply@tondomaine.fr)
S3_ENDPOINT=...
S3_KEY=...
S3_SECRET=...
S3_BUCKET=biz-docs
REDIS_URL=redis\://...
TIMEZONE=Europe/Paris
STRIPE_SECRET_KEY=sk_test\_...
STRIPE_WEBHOOK_SECRET=whsec\_...

```

DATABASE_URL=postgres://...
NEXTAUTH_SECRET=...
EMAIL_SERVER=...
EMAIL_FROM=noreply@tondomaine.fr
S3_ENDPOINT=...
S3_KEY=...
S3_SECRET=...
S3_BUCKET=biz-docs
REDIS_URL=redis://...
TIMEZONE=Europe/Paris
INVOICE_PREFIX=A
```

---

## 11) UX — écrans MVP

1. **Dashboard** : KPIs Stripe (CA, factures payées/ouvertes), livraisons en attente.
2. **Factures Stripe** : liste & détail (lignes, produits, montants).
3. **Livraisons** : liste, création, mise à jour des statuts (manuel).
4. **Clients** : mapping optionnel avec Stripe customers.
5. **Catalogue** : items internes (optionnel) + mapping Stripe products.
6. **Paramètres** : Auth (profil), **Stripe** (clé secrète, test live), Webhooks (secret), Workspace.

---

## 12) Roadmap V2

- **Rapports** : marge par produit (si item mappé), délais moyens de livraison.
- **Rôles & permissions** avancées.
- **Imports/exports** CSV.
- **Carriers** (facultatif) : champ tracking URL (manuel).
- **Notifications** : e‑mail/WhatsApp pour changement de statut.

---

## 13) Règles pour Cursor (prompts dev)

- **Convention TS** : strict, zod pour validation I/O.
- **API** : `zod` schemas + handlers idempotents.
- **DB** : toutes queries dans `@/lib/db` ; transactions via `prisma.$transaction`.
- **Numérotation** : fonction `issueInvoiceTx(invoiceId)` unique, testée (vitest).
- **PDF** : `renderInvoiceHtml(snapshot)` puis `htmlToPdf(html)`.
- **Hash** : `hash(snapshotJson) + hash(pdfBuffer)` → `integrityHash`.
- **Logs** : `audit.emit(actorId, action, entity, id, beforeHash?, afterHash?)`.

**Critères d’acceptation pull request**

- Tests passent (unit + e2e sur numérotation).
- Linter + types OK.
- Aucune route ne permet de modifier une facture `issued`.

---

## 14) Exemples d’objets (JSON)

```json
// POST /api/stripe/sync-initial (sans corps)
{}
```

```json
// POST /api/deliveries
{
  "stripeInvoiceRefId": "sir_123",
  "reference": "LIV-2025-0001",
  "items": [
    {
      "description": "Tee-shirt Indigo S",
      "quantity": 3,
      "stripeProductRefId": "spr_abc",
      "stockStatus": "in_stock"
    },
    { "description": "Pantalon Noir L", "quantity": 1, "stockStatus": "out_of_stock" }
  ]
}
```

```json
// PATCH /api/deliveries/:id
{ "status": "delivered" }
```

```json
// PATCH /api/deliveries/:id/items/:itemId
{ "stockStatus": "in_stock" }
```

---

## 15) Tâches immédiates (ordre conseillé)

1. Config Next.js + **Supabase Auth** (client + middleware) + Prisma + DB.
2. Créer les **policies RLS Supabase** pour sécuriser les tables (workspaces, workspace_users, clients, deliveries, etc.) avec `auth.uid()`.
3. Modèles **Stripe\*Ref** + **Deliveries** + migrations.
4. **Sync initiale Stripe** + journaling webhook + idempotence.
5. Pages **Factures Stripe** (liste/détail) & **Livraisons** (CRUD + statuts).
6. Seeders :
   - Utiliser `SUPABASE_SERVICE_ROLE_KEY` pour créer un **utilisateur démo** via `supabase.auth.admin.createUser({ email, password, email_confirm: true })`.
   - Créer un workspace lié et remplir `workspace_users` pour associer cet utilisateur.
   - Générer données Stripe mock + livraisons démo.

7. Tests unitaires (mapping) + **Playwright E2E** (login Supabase, sync affichée, création livraison, MAJ statuts).
8. Mise en prod des webhooks.

---

**MVP mis à jour — Supabase Auth + RLS + Stripe Billing (lecture) + Livraisons manuelles.**
