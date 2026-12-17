import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Souq — منصة التجارة الإلكترونية المتكاملة',
  description: 'متجر إلكتروني متعدد الأدوار لإدارة المنتجات، السلة، والطلبات',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-600 selection:text-white">
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
