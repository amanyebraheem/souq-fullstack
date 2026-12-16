const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const BACKEND_ORIGIN = API_BASE.replace(/\/api$/, '');

export const FALLBACK_PRODUCT_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#f1f5f9"/>
      <rect x="145" y="95" width="110" height="80" rx="12" fill="#cbd5e1"/>
      <circle cx="175" cy="122" r="10" fill="#94a3b8"/>
      <path d="M155 162 L185 135 L205 152 L225 130 L245 162 Z" fill="#64748b"/>
      <text x="200" y="205" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#64748b">Souq Product</text>
    </svg>`
  );

export function resolveProductImage(src) {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${BACKEND_ORIGIN}${normalized}`;
}
