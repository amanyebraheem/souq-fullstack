
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      const data = res.data || {};
      const token = data.token || data.accessToken || '';
      const user = data.user || {
        id: data._id,
        name: data.name || email.trim(),
        email: data.email || email.trim(),
        role: data.role || 'customer',
      };

      if (!token) {
        setError('تم تسجيل الدخول لكن لم يتم استلام token من السيرفر');
        return;
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('souq_token', token);
        localStorage.setItem('souq_user', JSON.stringify(user));
      }

      setMessage('تم تسجيل الدخول بنجاح');

      if (user?.role === 'seller') {
        router.push('/seller/products');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'بيانات الدخول غير صحيحة أو تعذر الاتصال بالسيرفر'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main dir="rtl" className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">تسجيل الدخول — Souq</h1>
          <p className="text-sm text-slate-600">
            سجل الدخول للوصول إلى السلة، الطلبات، وإدارة المنتجات
          </p>
        </div>

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-semibold text-slate-700">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-semibold text-slate-700">
              كلمة المرور
            </label>
            <div className="flex items-center gap-2">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="shrink-0 rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                {showPassword ? 'إخفاء' : 'إظهار'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span>ليس لديك حساب؟</span>
          <Link href="/register" className="font-semibold text-indigo-600 hover:underline">
            إنشاء حساب جديد
          </Link>
        </div>
      </div>
    </main>
  );
}
