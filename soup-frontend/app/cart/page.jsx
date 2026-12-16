
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { FALLBACK_PRODUCT_IMAGE, resolveProductImage } from '@/lib/media';

function CartItemThumb({ item }) {
  const resolved = resolveProductImage(item.image);
  const [src, setSrc] = useState(resolved || FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    setSrc(resolved || FALLBACK_PRODUCT_IMAGE);
  }, [resolved]);

  return (
    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <img
        src={src}
        alt={item.title || 'منتج'}
        onError={() => setSrc(FALLBACK_PRODUCT_IMAGE)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const normalizeItems = (data) => {
    const rawItems = Array.isArray(data)
      ? data
      : data?.items || data?.cart?.items || [];

    return rawItems.map((item, idx) => {
      const prod =
        item.product && typeof item.product === 'object' ? item.product : {};

      const productId =
        prod._id || prod.id || item.productId || item.product || `item-${idx}`;

      const image =
        prod.image ||
        (Array.isArray(prod.images) && prod.images[0]) ||
        item.image ||
        '';

      const stockValue =
        typeof prod.stock === 'number'
          ? prod.stock
          : typeof item.stock === 'number'
          ? item.stock
          : 50;

      return {
        _id: item._id || productId,
        productId: String(productId),
        title: prod.title || item.title || 'منتج',
        price: Number(prod.price ?? item.price ?? 0),
        image,
        stock: stockValue > 0 ? stockValue : 50,
        quantity: Number(item.quantity ?? 1),
      };
    });
  };

  const fetchCart = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/cart');
      setItems(normalizeItems(res.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'تعذر تحميل السلة — تأكد من تسجيل الدخول'
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQty = async (item, delta) => {
    const productId = item.productId;
    const nextQty = (Number(item.quantity) || 1) + delta;
    if (nextQty < 1 || updatingId) return;

    setUpdatingId(productId);
    setMessage('');
    setError('');

    try {
      const res = await api.patch(`/cart/items/${productId}`, {
        quantity: nextQty,
      });
      setItems(normalizeItems(res.data));
      setMessage('تم تحديث الكمية بنجاح');
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر تحديث الكمية');
    } finally {
      setUpdatingId('');
    }
  };

  const handleRemoveItem = async (productId) => {
    if (updatingId) return;
    setUpdatingId(productId);
    setMessage('');
    setError('');

    try {
      const res = await api.delete(`/cart/items/${productId}`);
      setItems(normalizeItems(res.data));
      setMessage('تم حذف المنتج من السلة');
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر حذف المنتج من السلة');
    } finally {
      setUpdatingId('');
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0 || checkingOut) return;
    setCheckingOut(true);
    setMessage('');
    setError('');

    try {
      await api.post('/orders');
      setMessage('تم إنشاء الطلب بنجاح');
      setItems([]);
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر إتمام الطلب');
    } finally {
      setCheckingOut(false);
    }
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">سلة المشتريات</h1>
            <p className="text-sm text-slate-600">
              مراجعة المنتجات المختارة وتعديل الكميات قبل إتمام الطلب
            </p>
          </div>

          <div className="flex gap-2 text-sm">
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              متابعة التسوق
            </Link>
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

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
            جاري تحميل السلة...
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-slate-600">سلة المشتريات فارغة حالياً.</p>
            <Link
              href="/"
              className="inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              استعراض المنتجات
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {items.map((item) => {
                const isBusy = updatingId === item.productId;
                return (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-center gap-3.5">
                      <CartItemThumb item={item} />
                      <div>
                        <Link
                          href={`/products/${item.productId}`}
                          className="font-bold text-slate-900 hover:text-indigo-600"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          سعر الوحدة: {item.price} ج.م
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-indigo-600">
                          الإجمالي: {item.price * item.quantity} ج.م
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy || item.quantity <= 1}
                          onClick={() => handleUpdateQty(item, -1)}
                          className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || item.quantity >= item.stock}
                          onClick={() => handleUpdateQty(item, 1)}
                          className="h-8 w-8 rounded-lg border border-slate-300 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemoveItem(item.productId)}
                        className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-40"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">ملخص الطلب</h2>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="text-slate-600">عدد القطع</span>
                <span className="font-bold text-slate-900">
                  {items.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-base">
                <span className="font-bold text-slate-900">الإجمالي الكلي</span>
                <span className="text-xl font-black text-indigo-600">
                  {totalAmount} ج.م
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkingOut}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
              >
                {checkingOut ? 'جاري إتمام الطلب...' : 'إتمام الطلب (Checkout)'}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
