'use client';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/mock-auth';

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo } = useAuth();

  const handleLogin = async () => {
    await loginDemo();
    router.push('/dashboard');
  };

  return (
    <main className="min-h-dvh flex items-center justify-center p-6">
      <div className="card p-6 w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-2">Connexion</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">Démo sans backend.</p>
        <button
          className="btn-primary w-full h-10 rounded-md font-medium"
          onClick={handleLogin}
          aria-label="Connexion démo"
        >
          Connexion démo
        </button>
      </div>
    </main>
  );
}
