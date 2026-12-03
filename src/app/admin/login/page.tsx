'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        const next = new URLSearchParams(window.location.search).get('next') || '';
        // Uniquement l'accueil ou une page du back-office
        window.location.assign(/^\/(admin(\/[a-z-]+)*)?$/.test(next) ? next : '/admin');
        return;
      }
      setError(data.error);
    } catch {
      setError('Connexion impossible. Réessayez.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 space-y-5">
        <div className="text-center space-y-2">
          <Lock className="w-8 h-8 text-prime-500 mx-auto" />
          <h1 className="text-xl font-black text-slate-900">Back-Office Gérant</h1>
        </div>
        <label className="block text-sm font-bold text-slate-700">
          Mot de passe
          <input
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full border border-slate-300 rounded-xl px-4 py-3 font-normal"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-rose-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-prime-500 text-white font-bold rounded-xl py-3 disabled:opacity-60"
        >
          {submitting ? 'Connexion...' : 'Se connecter'}
        </button>
        <Link href="/" className="block text-center text-xs font-bold text-slate-500">
          Retour au site
        </Link>
      </form>
    </div>
  );
}
