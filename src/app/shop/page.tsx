'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';

type Product = {
  id: string;
  name: string;
  amount: number;
  priceCents: number;
  author: { id: string; name: string; email: string };
};

function formatCents(cents: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const inStock = useMemo(() => products.filter((p) => p.amount > 0), [products]);

  async function load() {
    setError(null);
    try {
      const data = await api<Product[]>('/products');
      setProducts(data);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load products');
    }
  }

  async function purchase(productId: string) {
    setError(null);
    setBusyId(productId);
    try {
      await api('/transactions/purchase', { method: 'POST', body: JSON.stringify({ productId }) });
      await load();
    } catch (e: any) {
      setError(e?.message ?? 'Purchase failed');
    } finally {
      setBusyId(null);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h1 className="text-2xl font-semibold">Shop</h1>
        <p className="mt-1 text-sm text-zinc-300">
          Browse products and buy with your wallet balance. You must be logged in to purchase.
        </p>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {inStock.map((p) => (
          <div key={p.id} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-lg font-medium">{p.name}</div>
                <div className="mt-1 text-sm text-zinc-300">
                  Seller: {p.author?.name ?? 'Unknown'} • Stock: {p.amount}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold">{formatCents(p.priceCents)}</div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <button
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
                onClick={() => purchase(p.id)}
                disabled={busyId === p.id}
              >
                {busyId === p.id ? 'Buying...' : 'Buy'}
              </button>
              <a className="text-sm text-zinc-300 hover:text-white" href="/dashboard">
                Go to dashboard →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

