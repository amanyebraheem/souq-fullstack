'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { FALLBACK_PRODUCT_IMAGE, resolveProductImage } from '@/lib/media';

function ProductDetailsContent() {
  const params = useParams();
  const productId = params?.id;

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imgSrc, setImgSrc] = useState(FALLBACK_PRODUCT_IMAGE);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!productId) return;

    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/products/${productId}`);
        const data = res.data?.product || res.data;
        setProduct(data);
        setImgSrc(resolveProductImage(data?.image) || FALLBACK_PRODUCT_IMAGE);
        setQuantity(1);
      } catch (err) {
        setError(err.response?.data?.message || 'تعذر تحميل بيانات المنتج');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    setMessage('');
    setError('');

    try {
      await api.post('/cart/items', {
        productId: product._id,
        quantity: Number(quantity) || 1,
      });
      setMessage('تمت إضافة المنتج إلى السلة بنجاح');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'سجل الدخول لإضافة المنتجات إلى السلة'
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100"
          >
            ← العودة إلى المتجر
          </Link>

          <div className="flex gap-2 text-sm">
            <Link
              href="/cart"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 transition hover:bg-slate-100"
            >
              سلة المشتريات
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 transition hover:bg-slate-100"
            >
              لوحة التحكم
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
            جاري تحميل تفاصيل المنتج...
          </div>
        ) : error && !product ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : !product ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
            المنتج غير موجود.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
            <div className="flex h-80 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 md:h-96">
              <img
                src={imgSrc}
                alt={product.title}
                onError={() => setImgSrc(FALLBACK_PRODUCT_IMAGE)}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700">
                    {product.category?.name || 'فئة عامة'}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 font-semibold ${
                      product.stock > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {product.stock > 0
                      ? `متوفر في المخزون (${product.stock})`
                      : 'نفدت الكمية'}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold text-slate-900">{product.title}</h1>
                <p className="text-3xl font-black text-indigo-600">
                  {product.price} <span className="text-sm font-semibold text-slate-500">ج.م</span>
                </p>

                <p className="pt-2 text-sm leading-relaxed text-slate-600">
                  {product.description || 'لا يوجد وصف متاح لهذا المنتج.'}
                </p>

                {product.seller?.name && (
                  <p className="pt-2 text-xs text-slate-500">
                    البائع: <span className="font-semibold text-slate-700">{product.seller.name}</span>
                  </p>
                )}
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-5">
                {message && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <label htmlFor="qty" className="text-sm font-semibold text-slate-700">
                    الكمية:
                  </label>
                  <input
                    id="qty"
                    type="number"
                    min={1}
                    max={Math.max(1, Number(product.stock) || 1)}
                    value={quantity}
                    onChange={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      const maxStock = Number(product.stock) || val;
                      setQuantity(Math.min(val, maxStock));
                    }}
                    disabled={product.stock < 1}
                    className="w-24 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  />

                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock < 1 || adding}
                    className="flex-1 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-40"
                  >
                    {product.stock < 1
                      ? 'نفدت الكمية'
                      : adding
                      ? 'جاري الإضافة...'
                      : 'أضف إلى السلة'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
          <div className="mx-auto max-w-5xl rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">
            جاري تحميل تفاصيل المنتج...
          </div>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
