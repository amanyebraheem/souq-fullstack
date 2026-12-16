'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/me')
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'تعذر تحميل الطلبات'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main dir="rtl" className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">طلباتي</h1>
          <div className="flex gap-4 text-sm">
            <Link href="/" className="text-gray-700 hover:underline">المتجر</Link>
            <Link href="/cart" className="text-gray-700 hover:underline">السلة</Link>
          </div>
        </div>

        {error && (
          <div className="rounded bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-600">جاري تحميل الطلبات...</p>
        ) : orders.length === 0 ? (
          <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
            لا توجد طلبات حتى الآن.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <span className="text-sm font-medium text-gray-700">
                    رقم الطلب: <span className="font-mono">{order._id}</span>
                  </span>
                  <span className="rounded bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-800">
                    الحالة: {order.status}
                  </span>
                </div>

                <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
                  {order.items?.map((item, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {item.title} × {item.quantity}
                      </span>
                      <span>{item.subtotal} ج.م</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 border-t border-gray-100 pt-3 text-left font-bold text-gray-900">
                  الإجمالي: {order.totalAmount} ج.م
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
