export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Paramètres</h1>
      <section className="grid gap-4 md:grid-cols-3">
        <div className="card p-4">
          <h2 className="font-medium mb-2">Profil (mock Supabase)</h2>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">demo@invoicera.dev</div>
        </div>
        <div className="card p-4">
          <h2 className="font-medium mb-2">Stripe</h2>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">sk_live_••••••••••••</div>
        </div>
        <div className="card p-4">
          <h2 className="font-medium mb-2">Workspace</h2>
          <div className="text-sm text-[hsl(var(--muted-foreground))]">Invoicera Demo</div>
        </div>
      </section>
    </div>
  );
}
