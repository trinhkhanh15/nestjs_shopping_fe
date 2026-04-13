'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { clearToken, getToken, setToken } from '@/lib/auth';

type Me = { id: string; email: string; name: string; balanceCents: number };
type Product = {
  id: string;
  name: string;
  amount: number;
  priceCents: number;
  author: { id: string; email: string; name: string };
};

function formatCents(cents: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(cents / 100);
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export default function DashboardPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [depositCents, setDepositCents] = useState(500);
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState(1);
  const [newPriceCents, setNewPriceCents] = useState(100);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState(0);
  const [editPriceCents, setEditPriceCents] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const authed = useMemo(() => !!getToken(), []);
  const myProducts = useMemo(
    () => (me ? products.filter((p) => p.author?.id === me.id) : []),
    [products, me],
  );

  async function loadMe() {
    try {
      const u = await api<Me>('/auth/me');
      setMe(u);
    } catch (_e: unknown) {
      setMe(null);
      setError('Not logged in. Please login first.');
    }
  }

  async function loadProducts() {
    try {
      const data = await api<Product[]>('/products');
      setProducts(data);
    } catch (e: unknown) {
      setError(getErrorMessage(e, 'Failed to load products'));
    }
  }

  async function deposit() {
    setBusy(true);
    setError(null);
    try {
      await api('/wallet/deposit', {
        method: 'POST',
        body: JSON.stringify({ amountCents: depositCents }),
      });
      await loadMe();
    } catch (e: unknown) {
      setError(getErrorMessage(e, 'Deposit failed'));
    } finally {
      setBusy(false);
    }
  }

  async function createProduct() {
    setBusy(true);
    setError(null);
    try {
      await api('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: newName,
          amount: newAmount,
          priceCents: newPriceCents,
        }),
      });
      setNewName('');
      setNewAmount(1);
      setNewPriceCents(100);
      await loadProducts();
    } catch (e: unknown) {
      setError(getErrorMessage(e, 'Create product failed'));
    } finally {
      setBusy(false);
    }
  }

  function beginEdit(product: Product) {
    setEditId(product.id);
    setEditName(product.name);
    setEditAmount(product.amount);
    setEditPriceCents(product.priceCents);
  }

  async function saveEdit() {
    if (!editId) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/products/${editId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName,
          amount: editAmount,
          priceCents: editPriceCents,
        }),
      });
      setEditId(null);
      await loadProducts();
    } catch (e: unknown) {
      setError(getErrorMessage(e, 'Update product failed'));
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct(productId: string) {
    setBusy(true);
    setError(null);
    try {
      await api(`/products/${productId}`, { method: 'DELETE' });
      if (editId === productId) setEditId(null);
      await loadProducts();
    } catch (e: unknown) {
      setError(getErrorMessage(e, 'Delete product failed'));
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    clearToken();
    window.location.href = '/login';
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      setToken(token);
      params.delete('token');
      const clean = `${window.location.pathname}${params.toString() ? `?${params}` : ''}`;
      window.history.replaceState({}, '', clean);
    }
    void loadMe();
    void loadProducts();
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="mt-1 text-sm text-zinc-300">Wallet, identity, and quick actions.</p>
          </div>
          <div className="flex items-center gap-2">
            <a className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-900" href="/shop">
              Shop
            </a>
            <button
              className="rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-900"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="text-sm text-zinc-300">Current user</div>
          {me ? (
            <>
              <div className="mt-2 text-lg font-semibold">{me.name}</div>
              <div className="text-sm text-zinc-300">{me.email}</div>
              <div className="mt-4 text-sm text-zinc-300">Balance</div>
              <div className="text-3xl font-semibold">{formatCents(me.balanceCents)}</div>
            </>
          ) : (
            <div className="mt-2 text-sm text-zinc-300">
              <a className="text-white underline" href="/login">
                Login
              </a>{' '}
              to view your wallet.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="text-sm text-zinc-300">Deposit</div>
          <div className="mt-3 flex items-center gap-2">
            <input
              className="w-40 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              type="number"
              min={1}
              value={depositCents}
              onChange={(e) => setDepositCents(Number(e.target.value))}
              disabled={!me}
            />
            <button
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
              onClick={deposit}
              disabled={!me || busy}
            >
              {busy ? 'Depositing...' : 'Deposit (cents)'}
            </button>
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            Amount is in cents to keep backend accounting integer-safe. (Example: 500 = $5.00)
          </p>
          {!authed ? <p className="mt-2 text-xs text-zinc-500">Tip: OAuth login redirects here with a token.</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <h2 className="text-lg font-semibold">Create product</h2>
          <div className="mt-3 space-y-2">
            <input
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
              placeholder="Product name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              disabled={!me}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Stock"
                value={newAmount}
                onChange={(e) => setNewAmount(Number(e.target.value))}
                disabled={!me}
              />
              <input
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                type="number"
                min={1}
                placeholder="Price (cents)"
                value={newPriceCents}
                onChange={(e) => setNewPriceCents(Number(e.target.value))}
                disabled={!me}
              />
            </div>
            <button
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 disabled:opacity-50"
              disabled={!me || busy || !newName.trim()}
              onClick={() => {
                void createProduct();
              }}
            >
              {busy ? 'Processing...' : 'Create'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <h2 className="text-lg font-semibold">My products</h2>
          <div className="mt-3 space-y-3">
            {myProducts.length === 0 ? (
              <p className="text-sm text-zinc-300">No products yet.</p>
            ) : (
              myProducts.map((p) => (
                <div key={p.id} className="rounded-lg border border-zinc-700 p-3">
                  {editId === p.id ? (
                    <div className="space-y-2">
                      <input
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                          type="number"
                          min={0}
                          value={editAmount}
                          onChange={(e) => setEditAmount(Number(e.target.value))}
                        />
                        <input
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                          type="number"
                          min={1}
                          value={editPriceCents}
                          onChange={(e) => setEditPriceCents(Number(e.target.value))}
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-zinc-950 disabled:opacity-50"
                          disabled={busy || !editName.trim()}
                          onClick={() => {
                            void saveEdit();
                          }}
                        >
                          Save
                        </button>
                        <button
                          className="rounded-lg border border-zinc-700 px-3 py-2 text-xs"
                          onClick={() => setEditId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-zinc-300">
                          Stock: {p.amount} • Price: {formatCents(p.priceCents)}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg border border-zinc-700 px-3 py-2 text-xs"
                          onClick={() => beginEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="rounded-lg border border-red-700 px-3 py-2 text-xs text-red-300 disabled:opacity-50"
                          disabled={busy}
                          onClick={() => {
                            void removeProduct(p.id);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

