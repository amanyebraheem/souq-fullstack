
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { FALLBACK_PRODUCT_IMAGE, resolveProductImage } from '@/lib/media';

function DashboardProductImage({ product }) {
  const resolved = resolveProductImage(product.image);
  const [src, setSrc] = useState(resolved || FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    setSrc(resolved || FALLBACK_PRODUCT_IMAGE);
  }, [resolved]);

  return (
    <div className="h-44 w-full overflow-hidden bg-slate-100">
      <img
        src={src}
        alt={product.title}
        onError={() => setSrc(FALLBACK_PRODUCT_IMAGE)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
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

    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [prodsRes, catsRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);

        setProducts(prodsRes.data || []);
        setCategories(catsRes.data || []);

        if (parsedUser?.role === 'admin') {
          const ordersRes = await api.get('/orders');
          setOrders(ordersRes.data || []);
        } else if (parsedUser?.role === 'customer') {
          const myOrdersRes = await api.get('/orders/me');
          setOrders(myOrdersRes.data || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'حدث خطأ أثناء تحميل بيانات لوحة التحكم');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">لوحة التحكم (Dashboard)</h1>
            <p className="text-sm text-slate-600">
              {user ? `مرحباً ${user.name} — الدور: ${user.role}` : 'عرض عام لإحصائيات المتجر'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <Link
              href="/seller/products"
              className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              إدارة المنتجات
            </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              الفئات والطلبات
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              صفحة المتجر
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">إجمالي المنتجات</p>
            <p className="mt-1.5 text-3xl font-black text-slate-900">{products.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">إجمالي المخزون المتاح</p>
            <p className="mt-1.5 text-3xl font-black text-indigo-600">{totalStock}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">عدد الفئات</p>
            <p className="mt-1.5 text-3xl font-black text-slate-900">{categories.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              {user?.role === 'admin' ? 'إجمالي قيمة الطلبات' : 'الطلبات المسجلة'}
            </p>
            <p className="mt-1.5 text-3xl font-black text-emerald-600">
              {user?.role === 'admin' ? `${totalRevenue} ج.م` : orders.length}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">معرض المنتجات</h2>

          {loading ? (
            <p className="text-sm text-slate-600">جاري تحميل البيانات...</p>
          ) : products.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              لا توجد منتجات حتى الآن.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <DashboardProductImage product={product} />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900">{product.title}</h3>
                      <span className="shrink-0 font-extrabold text-indigo-600">
                        {product.price} ج.م
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {product.description || 'بدون وصف'}
                    </p>
                    <p className="mt-2.5 text-xs text-slate-500">
                      الفئة: {product.category?.name || '—'} | المخزون: {product.stock}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
