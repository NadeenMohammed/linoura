import slugifyLib from 'slugify';

export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export function makeSlug(text) {
  return slugifyLib(String(text || 'item'), {
    lower: true,
    strict: true,
    trim: true,
  });
}

export function parsePagination(query = {}, defaultLimit = 24, maxLimit = 100) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function toNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SLN-${datePart}-${rand}`;
}

export function formatProductResponse(product) {
  if (!product) return null;
  return {
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice !== null && product.compareAtPrice !== undefined ? Number(product.compareAtPrice) : null,
    variants: Array.isArray(product.variants)
      ? product.variants.map((v) => ({
          ...v,
          price: Number(v.price),
          compareAt: v.compareAt !== null && v.compareAt !== undefined ? Number(v.compareAt) : null,
        }))
      : [],
  };
}
