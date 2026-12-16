

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { FALLBACK_PRODUCT_IMAGE, resolveProductImage } from '@/lib/media';

function SellerProductThumb({ product }) {
  const resolved = resolveProductImage(product.image);
  const [src, setSrc] = useState(resolved || FALLBACK_PRODUCT_IMAGE);

  useEffect(() => {
    setSrc(resolved || FALLBACK_PRODUCT_IMAGE);
  }, [resolved]);

  return (
    <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <img
        src={src}
        alt={product.title}
        onError={() => setSrc(FALLBACK_PRODUCT_IMAGE)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

const emptyForm = {
  title: '',
  description: '',
  price: '',
  stock: '',
  image: '',
  category: '',
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodsRes, catsRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ]);
      setProducts(Array.isArray(prodsRes.data) ? prodsRes.data : []);
      setCategories(Array.isArray(catsRes.data) ? catsRes.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر تحميل المنتجات والفئات');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setLocalPreview(URL.createObjectURL(file));
    } else {
      setLocalPreview('');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setLocalPreview('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('price', String(Number(form.price)));
      formData.append('stock', String(Number(form.stock)));
      if (form.category) formData.append('category', form.category);

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (form.image.trim()) {
        formData.append('image', form.image.trim());
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (editingId) {
        await api.patch(`/products/${editingId}`, formData, config);
        setMessage('تم تحديث المنتج بنجاح');
      } else {
        await api.post('/products', formData, config);
        setMessage('تمت إضافة المنتج بنجاح');
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'تأكد من تسجيل الدخول بحساب بائع أو أدمن واختيار فئة صحيحة'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (product) => {
    setMessage('');
    setError('');
    setEditingId(product._id);
    setImageFile(null);
    setLocalPreview('');
    setForm({
      title: product.title || '',
      description: product.description || '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      image: product.image || '',
      category: product.category?._id || product.category || '',
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDelete = async (productId) => {
    setMessage('');
    setError('');
    try {
      await api.delete(`/products/${productId}`);
      setMessage('تم حذف المنتج');
      if (editingId === productId) resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'تعذر حذف المنتج');
    }
  };

  const previewUrl = localPreview || resolveProductImage(form.image);

  return (
    <main dir="rtl" className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">إدارة المنتجات والصور</h1>
            <p className="text-sm text-slate-600">
              إضافة منتج جديد أو تعديل المنتجات الحالية برفع صورة أو وضع رابط مباشر
            </p>
          </div>

          <div className="flex gap-2 text-sm">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              لوحة التحكم
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
            >
              صفحة المتجر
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

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            {editingId ? 'تعديل منتج موجود' : 'إضافة منتج جديد'}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                اسم المنتج
              </label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="مثال: Sony WH-1000XM5 Headphones"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                الفئة
              </label>
              <select
                name="category"
                required
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                <option value="">اختر الفئة</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                السعر (ج.م)
              </label>
              <input
                type="number"
                name="price"
                required
                min="0"
                step="any"
                value={form.price}
                onChange={handleChange}
                placeholder="350"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                الكمية المتاحة (Stock)
              </label>
              <input
                type="number"
                name="stock"
                required
                min="0"
                value={form.stock}
                onChange={handleChange}
                placeholder="14"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                رفع صورة من الجهاز (اختياري)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                أو رابط صورة خارجي (URL)
              </label>
              <input
                type="text"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                الوصف
              </label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="اكتب وصفاً مختصراً للمنتج..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            {previewUrl && (
              <div className="md:col-span-2">
                <p className="mb-1.5 text-xs font-semibold text-slate-700">معاينة الصورة:</p>
                <div className="h-40 w-56 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={previewUrl}
                    alt="معاينة المنتج"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                {submitting
                  ? 'جاري الحفظ...'
                  : editingId
                  ? 'حفظ التعديلات'
                  : 'إضافة المنتج'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            قائمة المنتجات ({products.length})
          </h2>

          {loading ? (
            <p className="text-sm text-slate-600">جاري تحميل المنتجات...</p>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              لا توجد منتجات مسجلة حالياً.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3.5">
                    <SellerProductThumb product={product} />
                    <div>
                      <h3 className="font-bold text-slate-900">{product.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {product.price} ج.م | المخزون: {product.stock} |{' '}
                        {product.category?.name || 'بدون فئة'}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                        {product.description || 'بدون وصف'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5 text-xs">
                    <button
                      onClick={() => startEdit(product)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      حذف
                    </button>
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
