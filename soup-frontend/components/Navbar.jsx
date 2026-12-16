
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const ROLE_LABELS = {
  admin: 'مدير النظام',
  seller: 'بائع',
  customer: 'عميل',
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = localStorage.getItem('souq_user');
    if (!raw) {
      setUser(null);
      return;
    }
    try {
      setUser(JSON.parse(raw));
    } catch {
      setUser(null);
    }
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('souq_token');
      localStorage.removeItem('souq_user');
      localStorage.removeItem('token');
    }
    setUser(null);
    router.push('/login');
  };

  const navLinks = [
    { href: '/', label: 'المتجر', show: true },
    { href: '/cart', label: 'السلة', show: !user || user.role === 'customer' },
    { href: '/dashboard', label: 'لوحة التحكم', show: Boolean(user) },
    {
      href: '/seller/products',
      label: 'إدارة المنتجات',
      show: user?.role === 'seller' || user?.role === 'admin',
    },
    {
      href: '/admin',
      label: user?.role === 'admin' ? 'الفئات والطلبات' : 'طلباتي',
      show: user?.role === 'admin' || user?.role === 'customer',
    },
  ].filter((link) => link.show);

  return (
    <header
      dir="rtl"
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-base font-black text-white shadow-sm">
              S
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Souq<span className="text-indigo-600">.</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {navLinks.map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-3.5 py-2 font-medium transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-slate-800">
                  {user.name || user.email}
                </span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                  {ROLE_LABELS[user.role] || user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-rose-200 bg-white px-3.5 py-2 font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white transition hover:bg-slate-800"
              >
                تسجيل الدخول
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                حساب جديد
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
