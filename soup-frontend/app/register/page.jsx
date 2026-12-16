

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      const data = res.data || {};
      const token = data.token || data.accessToken || '';
      const user = data.user || {
        id: data._id,
        name: data.name || name.trim(),
        email: data.email || email.trim(),
        role: data.role || role,
      };

      if (token && typeof window !== 'undefined') {
        localStorage.setItem('souq_token', token);
        localStorage.setItem('souq_user', JSON.stringify(user));
        setMessage('تم إنشاء الحساب وتسجيل الدخول بنجاح');
        router.push(user?.role === 'seller' ? '/seller/products' : '/dashboard');
      } else {
        setMessage('تم إنشاء الحساب بنجاح، يمكنك تسجيل الدخول الآن');
        router.push('/login');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'تعذر إنشاء الحساب — تحقق من البيانات أو من أن البريد غير مستخدم'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main dir="rtl" className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="space-y-1.5 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">إنشاء حساب جديد — Souq</h1>
          <p className="text-sm text-slate-600">
            سجل كعميل للتسوق أو كبائع لإدارة المنتجات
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
            <label htmlFor="name" className="mb-1 block text-xs font-semibold text-slate-700">
              الاسم الكامل
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سارة أحمد"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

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
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="6 أحرف على الأقل"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="role" className="mb-1 block text-xs font-semibold text-slate-700">
              نوع الحساب
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="customer">عميل (Customer)</option>
              <option value="seller">بائع (Seller)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
          >
            {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span>لديك حساب بالفعل؟</span>
          <Link href="/login" className="font-semibold text-indigo-600 hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </main>
  );
}
