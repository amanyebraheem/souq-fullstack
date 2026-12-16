'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

const STATUS_OPTIONS = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingCat, setSavingCat] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';

  const loadAdminData = async () => {
    setLoading(true);
    setError('');

    let parsedUser = null;
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem('souq_user');
      if (raw) {
        try {
          parsedUser = JSON.parse(raw);
          setUser(parsedUser);
        } catch {
          parsedUser = null;
        }
      }
    }

    try {
      if (parsedUser?.role === 'admin') {
        const [catsRes, ordersRes] = await Promise.all([
          api.get('/categories'),
          api.get('/orders'),
        ]);
        setCategories(Array.isArray(catsRes.data) ? catsRes.data : []);
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      } else if (parsedUser?.role === 'customer') {
        const myOrdersRes = await api.get('/orders/me');
        setOrders(Array.isArray(myOrdersRes.data) ? myOrdersRes.data : []);
      } else {
        setOrders([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim() || !isAdmin) return;
    setSavingCat(true);
    setMessage('');
    setError('');

    try {
      await api.post('/categories', {
        name: categoryName.trim(),
        description: categoryDescription.trim() || undefined,
      });
      setCategoryName('');
      setCategoryDescription('');
      setMessage('تمت إضافة الفئة بنجاح');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إضافة الفئة');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (!isAdmin) return;
    setMessage('');
    setError('');
    try {
      await api.delete(`/categories/${categoryId}`);
      setMessage('تم حذف الفئة');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر حذف الفئة');
    }
  };

  const handleStatusChange = async (orderId, status) => {
    if (!isAdmin) return;
    setMessage('');
    setError('');
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      setMessage('تم تحديث حالة الطلب');
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر تحديث حالة الطلب');
    }
  };

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {isAdmin ? 'إدارة الفئات والطلبات' : 'سجل طلباتي'}
            </h1>
            <p className="text-sm text-slate-600">
              {isAdmin
                ? 'إدارة فئات المنتجات ومتابعة وتحديث حالات جميع الطلبات'
                : 'متابعة حالة الطلبات التي قمت بإتمامها في المتجر'}
            </p>
          </div>

          <div className="flex gap-2 text-sm">
            {isAdmin && (
              <Link
                href="/seller/products"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
              >
                إدارة المنتجات
              </Link>
            )}
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              لوحة التحكم
            </Link>
          </div>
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

        <div className={`grid grid-cols-1 gap-6 ${isAdmin ? 'lg:grid-cols-2' : ''}`}>
          {isAdmin && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                إدارة الفئات ({categories.length})
              </h2>

              <form onSubmit={handleCreateCategory} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    اسم الفئة
                  </label>
                  <input
                    type="text"
                    required
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="مثال: Electronics"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    وصف مختصر (اختياري)
                  </label>
                  <input
                    type="text"
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="أجهزة إلكترونية وإكسسوارات"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingCat}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  {savingCat ? 'جاري الإضافة...' : 'إضافة فئة'}
                </button>
              </form>

              {loading ? (
                <p className="text-sm text-slate-500">جاري تحميل الفئات...</p>
              ) : categories.length === 0 ? (
                <p className="text-sm text-slate-500">لا توجد فئات حالياً.</p>
              ) : (
                <ul className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
                  {categories.map((cat) => (
                    <li
                      key={cat._id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{cat.name}</p>
                        {cat.description && (
                          <p className="text-xs text-slate-500">{cat.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat._id)}
                        className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        حذف
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              {isAdmin ? `كل الطلبات (${orders.length})` : `طلباتي (${orders.length})`}
            </h2>

            {loading ? (
              <p className="text-sm text-slate-500">جاري تحميل الطلبات...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-slate-500">
                {user
                  ? 'لا توجد طلبات مسجلة حالياً.'
                  : 'سجل الدخول لعرض الطلبات الخاصة بحسابك.'}
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-xl border border-slate-200 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">
                        طلب #{String(order._id).slice(-6)}
                      </span>

                      {isAdmin ? (
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700">
                          {order.status || 'pending'}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-slate-600">
                      الإجمالي: <strong className="text-slate-900">{order.totalAmount ?? 0} ج.م</strong>
                      {Array.isArray(order.items) && ` • عدد الأصناف: ${order.items.length}`}
                      {order.customer?.name && ` • العميل: ${order.customer.name}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
