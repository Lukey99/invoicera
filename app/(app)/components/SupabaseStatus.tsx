'use client';

import { useSupabase } from '../hooks/useSupabase';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function SupabaseStatus() {
  const { isConnected, isLoading, error } = useSupabase();

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Connexion Supabase...</span>
      </div>
    );
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
        <CheckCircle className="w-4 h-4" />
        <span>Supabase connecté</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
      <XCircle className="w-4 h-4" />
      <span>Supabase déconnecté</span>
      {error && (
        <span className="text-xs opacity-75">({error})</span>
      )}
    </div>
  );
}
