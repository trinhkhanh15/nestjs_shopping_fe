'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import { setToken } from '@/lib/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.accessToken);
      window.location.href = '/dashboard';
    } catch (e: any) {
      setError(e?.message ?? 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h1 className="text-2xl font-semibold">Login</h1>
        <p className="mt-1 text-sm text-zinc-300">Use email/password or Google OAuth.</p>
      </div>

      <form onSubmit={submit} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 space-y-3">
        <label className="block text-sm">
          <div className="text-zinc-300">Email</div>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </label>
        <label className="block text-sm">
          <div className="text-zinc-300">Password</div>
          <input
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
        </label>

        {error ? <p className="text-sm text-red-300">{error}</p> : null}

        <button
          className="w-full rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
          disabled={busy}
        >
          {busy ? 'Signing in...' : 'Sign in'}
        </button>

        <div className="flex items-center justify-between text-sm text-zinc-300">
          <a className="hover:text-white" href="/signup">
            Create account →
          </a>
          <a className="hover:text-white" href={`${apiUrl}/auth/google`}>
            Sign in with Google →
          </a>
        </div>
      </form>
    </div>
  );
}

