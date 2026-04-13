import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'DevOps practice shop monolith',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <header className="flex items-center justify-between gap-4">
            <a className="text-lg font-semibold" href="/shop">
              Clean Monolith Shop
            </a>
            <nav className="flex items-center gap-3 text-sm text-zinc-300">
              <a className="hover:text-white" href="/shop">
                Shop
              </a>
              <a className="hover:text-white" href="/dashboard">
                Dashboard
              </a>
              <a className="hover:text-white" href="/login">
                Login
              </a>
            </nav>
          </header>
          <main className="mt-10">{children}</main>
        </div>
      </body>
    </html>
  );
}

