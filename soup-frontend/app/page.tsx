// @ts-nocheck
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { FALLBACK_PRODUCT_IMAGE, resolveProductImage } from '@/lib/media';

function ProductCard({ product, onAddToCart, addingId }) {
  const resolved = resolveProductImage(product.image);
  const [imgSrc, setImgSrc] = useState(resolved || FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    setImgSrc(resolved || FALLBACK_PRODUCT_IMAGE);
  }, [resolved]);

  const outOfStock = Number(product.stock) < 1;
  const isAdding = addingId === product._id;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <Link href={`/products/${product._id}`} className="relative block h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={product.title}
          onError={() => setImgSrc(FALLBACK_PRODUCT_IMAGE)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
          {product.category?.name || 'عام'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <Link
            href={`/products/${product._id}`}
            className="line-clamp-1 text-base font-bold text-slate-900 transition hover:text-indigo-600"
          >
            {product.title}
          </Link>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {product.description || 'منتج عالي الجودة متاح للطلب المباشر.'}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold text-slate-900">
              {product.price} <span className="text-xs font-semibold text-slate-500">ج.م</span>
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                outOfStock
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {outOfStock ? 'نفدت الكمية' : `متوفر (${product.stock})`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={outOfStock || isAdding}
              onClick={() => onAddToCart(product._id)}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {outOfStock ? 'غير متوفر' : isAdding ? 'جاري الإضافة...' : 'أضف إلى السلة'}
            </button>
            <Link
              href={`/products/${product._id}`}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              التفاصيل
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchStoreData = async (catId = selectedCategory, query = search) => {
    setLoading(true);
    try {
      const params = {};
      if (catId) params.category = catId;
      if (query.trim()) params.search = query.trim();

      const [prodsRes, catsRes] = await Promise.all([
        api.get('/products', { params }),
        api.get('/categories'),
      ]);

      setProducts(Array.isArray(prodsRes.data) ? prodsRes.data : []);
      setCategories(Array.isArray(catsRes.data) ? catsRes.data : []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'تعذر تحميل المنتجات من السيرفر',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStoreData(selectedCategory, search);
  };

  const handleCategoryFilter = (catId) => {
    setSelectedCategory(catId);
    fetchStoreData(catId, search);
  };

  const handleAddToCart = async (productId) => {
    setAddingId(productId);
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      setFeedback({ type: 'success', text: 'تمت إضافة المنتج إلى سلة المشتريات بنجاح' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'يرجى تسجيل الدخول لإضافة منتجات إلى السلة',
      });
    } finally {
      setAddingId('');
    }
  };

  return (
    <main dir="rtl" className="min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="border-b border-slate-200 bg-gradient-to-bl from-indigo-900 via-slate-900 to-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <div className="max-w-2xl space-y-4">
            <span className="inline-block rounded-full bg-indigo-500/20 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
              منصة تسوق متكاملة — Fullstack E-Commerce
            </span>
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              اكتشف أفضل المنتجات واطلبها بكل سهولة وأمان
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              تصفح المنتجات حسب الفئة، أضف إلى سلة المشتريات، وأتمم طلباتك مع تحديث فوري للمخزون.
            </p>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="mt-8 flex max-w-xl gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم المنتج..."
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder-slate-300 backdrop-blur focus:border-indigo-400 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              بحث
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-6 px-6 pt-8">
        {feedback.text && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Categories Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCategoryFilter('')}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === ''
                ? 'bg-slate-900 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryFilter(cat._id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat._id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-800">لا توجد منتجات مطابقة</p>
            <p className="mt-1 text-xs text-slate-500">جرّب تغيير كلمة البحث أو اختيار فئة أخرى.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={handleAddToCart}
                addingId={addingId}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
