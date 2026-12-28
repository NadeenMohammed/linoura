import fs from 'fs';
import axios from 'axios';
import { parse } from 'csv-parse/sync';
import { prisma } from '../_config/prisma.js';
import { makeSlug, toNumber } from '../_utils/helpers.js';

const COLOR_HEX_MAP = {
  ivory: '#f4f1ea',
  white: '#fafafa',
  cream: '#efe9dd',
  beige: '#d9cbb8',
  sand: '#c9b8a1',
  taupe: '#a89a8c',
  grey: '#8e8d8a',
  gray: '#8e8d8a',
  charcoal: '#363432',
  black: '#1a1918',
  walnut: '#5c4033',
  oak: '#c19a6b',
  brass: '#b59449',
  gold: '#c2a356',
  olive: '#5c6048',
  terracotta: '#b36a4e',
  navy: '#273142',
  brown: '#6f4e37',
};

function guessColorHex(colorName) {
  if (!colorName) return null;
  const key = String(colorName).toLowerCase().trim();
  for (const [k, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (key.includes(k)) return hex;
  }
  return null;
}

async function addLog(jobId, level, message, sourceUrl = null, meta = null) {
  try {
    await prisma.importLog.create({
      data: {
        jobId,
        level,
        message: String(message).slice(0, 1000),
        sourceUrl: sourceUrl ? String(sourceUrl).slice(0, 500) : null,
        meta: meta || undefined,
      },
    });
  } catch {
    // Non-fatal logging failure
  }
}

async function ensureBrand(name) {
  if (!name || !String(name).trim()) return null;
  const cleanName = String(name).trim();
  const slug = makeSlug(cleanName);
  const existing = await prisma.brand.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.brand.create({
    data: { name: cleanName, slug, isFeatured: false },
  });
}

async function ensureCategory(name, parentId = null) {
  if (!name || !String(name).trim()) return null;
  const cleanName = String(name).trim();
  const slug = makeSlug(cleanName);
  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) return existing;
  return prisma.category.create({
    data: { name: cleanName, slug, parentId, showInNav: true },
  });
}

async function upsertImportedProduct(raw, jobId, stats, updateExisting = true) {
  const name = raw.title || raw.name;
  if (!name) {
    stats.failedCount += 1;
    await addLog(jobId, 'ERROR', 'Skipped record missing product title/name', raw.sourceUrl || null);
    return;
  }

  const sourceUrl = raw.sourceUrl ? String(raw.sourceUrl).slice(0, 500) : null;
  const sourceProductId = raw.sourceProductId ? String(raw.sourceProductId) : null;
  const baseSlug = makeSlug(raw.slug || name);

  // Duplicate detection by sourceUrl, sourceProductId, or slug
  let existing = null;
  if (sourceUrl) existing = await prisma.product.findUnique({ where: { sourceUrl } });
  if (!existing && sourceProductId) {
    existing = await prisma.product.findFirst({ where: { sourceProductId } });
  }
  if (!existing) existing = await prisma.product.findUnique({ where: { slug: baseSlug } });

  if (existing && !updateExisting) {
    stats.duplicateCount += 1;
    await addLog(jobId, 'DUPLICATE', `Duplicate skipped: ${name}`, sourceUrl);
    return;
  }

  const brand = raw.vendor || raw.brand ? await ensureBrand(raw.vendor || raw.brand) : null;
  const images = Array.isArray(raw.images) ? raw.images.filter(Boolean) : [];
  if (images.length === 0) {
    stats.missingImages += 1;
    stats.needsReview += 1;
  }

  const variants = Array.isArray(raw.variants) ? raw.variants : [];
  const basePrice = toNumber(
    raw.price ?? variants[0]?.price,
    0
  );
  if (basePrice <= 0) stats.needsReview += 1;

  const compareAtPrice = raw.compareAtPrice ? toNumber(raw.compareAtPrice, null) : null;

  const categoryNames = Array.isArray(raw.categories)
    ? raw.categories
    : raw.productType
    ? [raw.productType]
    : [];

  const categoryIds = [];
  for (const catName of categoryNames) {
    const cat = await ensureCategory(catName);
    if (cat) {
      categoryIds.push(cat.id);
      stats._categorySet.add(cat.slug);
    }
  }

  const slug = existing ? existing.slug : baseSlug;
  const sku = raw.sku && String(raw.sku).trim() ? String(raw.sku).trim() : null;

  const productData = {
    name: String(name).trim(),
    slug,
    sku: existing ? existing.sku : sku,
    brandId: brand ? brand.id : null,
    shortDesc: raw.shortDesc || null,
    description: raw.description || raw.body_html || null,
    price: basePrice,
    compareAtPrice,
    currency: raw.currency || 'AED',
    material: raw.material || null,
    dimensions: raw.dimensions || null,
    weight: raw.weight || null,
    specifications: raw.specifications || undefined,
    stock: toNumber(raw.stock ?? variants.reduce((acc, v) => acc + toNumber(v.stock, 0), 0), 5),
    isAvailable: raw.isAvailable !== false,
    status: raw.status || 'PUBLISHED',
    sourceProductId,
    sourceUrl,
  };

  let product;
  if (existing) {
    product = await prisma.product.update({
      where: { id: existing.id },
      data: productData,
    });
    stats.updatedCount += 1;
    await addLog(jobId, 'INFO', `Updated product: ${name}`, sourceUrl);
  } else {
    try {
      product = await prisma.product.create({ data: productData });
    } catch (err) {
      if (err.code === 'P2002') {
        product = await prisma.product.create({
          data: {
            ...productData,
            slug: `${baseSlug}-${Date.now().toString(36)}`,
            sku: null,
          },
        });
      } else {
        throw err;
      }
    }
    stats.importedCount += 1;
    await addLog(jobId, 'SUCCESS', `Imported product: ${name}`, sourceUrl);
  }

  // Link categories
  for (const categoryId of categoryIds) {
    await prisma.productCategory.upsert({
      where: { productId_categoryId: { productId: product.id, categoryId } },
      update: {},
      create: { productId: product.id, categoryId },
    });
  }

  // Sync images only if product has none yet or updating
  if (images.length > 0) {
    const existingImages = await prisma.productImage.count({ where: { productId: product.id } });
    if (existingImages === 0) {
      await prisma.productImage.createMany({
        data: images.slice(0, 12).map((img, idx) => ({
          productId: product.id,
          url: typeof img === 'string' ? img : img.src || img.url,
          altText: typeof img === 'string' ? name : img.alt || name,
          isPrimary: idx === 0,
          sortOrder: idx,
        })),
      });
    }
  }

  // Sync variants
  if (variants.length > 0 && !existing) {
    for (const v of variants.slice(0, 40)) {
      const color = v.color || v.option1 || null;
      const size = v.size || v.option2 || null;
      const variantSku = v.sku && String(v.sku).trim() ? `${String(v.sku).trim()}` : null;
      try {
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            sku: variantSku,
            title: v.title || [color, size].filter(Boolean).join(' / ') || 'Standard',
            color: color ? String(color) : null,
            colorHex: v.colorHex || guessColorHex(color),
            size: size ? String(size) : null,
            material: v.material || raw.material || null,
            price: toNumber(v.price, basePrice),
            compareAt: v.compareAt ? toNumber(v.compareAt, null) : null,
            stock: toNumber(v.stock ?? (v.available ? 10 : 0), 5),
            isAvailable: v.available !== false,
            imageUrl: v.imageUrl || null,
          },
        });
      } catch {
        // Retry without SKU if SKU collided
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            title: v.title || 'Variant',
            color: color ? String(color) : null,
            colorHex: v.colorHex || guessColorHex(color),
            size: size ? String(size) : null,
            price: toNumber(v.price, basePrice),
            stock: toNumber(v.stock, 5),
            isAvailable: v.available !== false,
          },
        });
      }
    }
  }
}

export async function runJsonImport(records, sourceLabel = 'json_upload', updateExisting = true) {
  const job = await prisma.importJob.create({
    data: {
      source: sourceLabel,
      sourceType: 'json',
      status: 'RUNNING',
      startedAt: new Date(),
      totalDiscovered: Array.isArray(records) ? records.length : 0,
    },
  });

  const stats = {
    totalDiscovered: Array.isArray(records) ? records.length : 0,
    importedCount: 0,
    updatedCount: 0,
    failedCount: 0,
    duplicateCount: 0,
    missingImages: 0,
    needsReview: 0,
    _categorySet: new Set(),
  };

  try {
    for (const raw of records || []) {
      try {
        await upsertImportedProduct(raw, job.id, stats, updateExisting);
      } catch (err) {
        stats.failedCount += 1;
        await addLog(job.id, 'ERROR', `Failed "${raw?.name || raw?.title}": ${err.message}`, raw?.sourceUrl);
      }
    }

    const status = stats.failedCount > 0 ? 'PARTIAL' : 'COMPLETED';
    return await prisma.importJob.update({
      where: { id: job.id },
      data: {
        status,
        totalCategories: stats._categorySet.size,
        totalDiscovered: stats.totalDiscovered,
        importedCount: stats.importedCount,
        updatedCount: stats.updatedCount,
        failedCount: stats.failedCount,
        duplicateCount: stats.duplicateCount,
        missingImages: stats.missingImages,
        needsReview: stats.needsReview,
        completedAt: new Date(),
        summary: {
          categories: Array.from(stats._categorySet),
          note: 'JSON import completed.',
        },
      },
      include: { logs: { orderBy: { id: 'desc' }, take: 50 } },
    });
  } catch (err) {
    await addLog(job.id, 'ERROR', `Fatal import error: ${err.message}`);
    return prisma.importJob.update({
      where: { id: job.id },
      data: { status: 'FAILED', completedAt: new Date() },
      include: { logs: { orderBy: { id: 'desc' }, take: 50 } },
    });
  }
}

export async function runCsvImport(filePath, originalName = 'products.csv', updateExisting = true) {
  const rawCsv = fs.readFileSync(filePath, 'utf-8');
  const rows = parse(rawCsv, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  // Group rows by Handle / sourceUrl / name (supports Shopify CSV & Solenne CSV)
  const grouped = new Map();
  for (const row of rows) {
    const key = row.Handle || row.handle || row.slug || row.sourceUrl || row.Title || row.name;
    if (!key) continue;
    if (!grouped.has(key)) {
      grouped.set(key, {
        name: row.Title || row.name || row.Name,
        slug: row.Handle || row.handle || row.slug,
        vendor: row.Vendor || row.Brand || row.brand,
        productType: row.Type || row.Category || row.category,
        categories: (row.Categories || row.categories || row.Type || row.Category || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: row['Body (HTML)'] || row.Description || row.description || '',
        material: row.Material || row.material || '',
        dimensions: row.Dimensions || row.dimensions || '',
        price: row['Variant Price'] || row.Price || row.price || 0,
        compareAtPrice: row['Variant Compare At Price'] || row.CompareAtPrice || row.compareAtPrice || null,
        sku: row['Variant SKU'] || row.SKU || row.sku || '',
        stock: row['Variant Inventory Qty'] || row.Stock || row.stock || 5,
        sourceUrl: row.SourceUrl || row.sourceUrl || '',
        sourceProductId: row.SourceProductId || row.sourceProductId || '',
        images: [],
        variants: [],
      });
    }
    const item = grouped.get(key);
    const imgUrl = row['Image Src'] || row.ImageUrl || row.imageUrl || row.Images;
    if (imgUrl) {
      String(imgUrl)
        .split(/[|,]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((u) => {
          if (!item.images.includes(u)) item.images.push(u);
        });
    }
    if (row['Option1 Value'] || row['Option2 Value'] || row.Color || row.Size || row['Variant SKU']) {
      item.variants.push({
        sku: row['Variant SKU'] || row.SKU || '',
        color: row.Color || row['Option1 Value'] || '',
        size: row.Size || row['Option2 Value'] || '',
        price: row['Variant Price'] || row.Price || item.price,
        compareAt: row['Variant Compare At Price'] || null,
        stock: row['Variant Inventory Qty'] || row.Stock || 5,
        available: true,
      });
    }
  }

  fs.unlink(filePath, () => {});
  return runJsonImport(Array.from(grouped.values()), originalName, updateExisting);
}

export async function runRemoteShopifyImport(baseUrl, options = {}) {
  const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
  const maxPages = Math.min(20, Number(options.maxPages) || 10);
  const importImages = options.importImages === true;

  const job = await prisma.importJob.create({
    data: {
      source: cleanBase,
      sourceType: 'remote_url',
      status: 'RUNNING',
      startedAt: new Date(),
    },
  });

  const stats = {
    totalDiscovered: 0,
    importedCount: 0,
    updatedCount: 0,
    failedCount: 0,
    duplicateCount: 0,
    missingImages: 0,
    needsReview: 0,
    _categorySet: new Set(),
  };

  try {
    let allProducts = [];
    let blockedReason = null;

    for (let page = 1; page <= maxPages; page++) {
      const endpoint = `${cleanBase}/products.json?limit=250&page=${page}`;
      try {
        const res = await axios.get(endpoint, {
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SolenneCatalogSync/1.0)',
            Accept: 'application/json',
          },
        });
        const list = res.data?.products;
        if (!Array.isArray(list) || list.length === 0) break;
        allProducts = allProducts.concat(list);
        await addLog(job.id, 'INFO', `Fetched page ${page}: ${list.length} products`, endpoint);
        if (list.length < 250) break;
      } catch (err) {
        blockedReason = err.response?.status
          ? `Remote server returned HTTP ${err.response.status} on ${endpoint}`
          : err.message;
        await addLog(job.id, 'WARNING', `Remote fetch interrupted: ${blockedReason}`, endpoint);
        break;
      }
    }

    stats.totalDiscovered = allProducts.length;

    if (allProducts.length === 0) {
      return await prisma.importJob.update({
        where: { id: job.id },
        data: {
          status: 'FAILED',
          completedAt: new Date(),
          summary: {
            blocked: true,
            reason: blockedReason || 'No accessible product feed found.',
            recommendation: 'Use the CSV or JSON import workflow below to import authorized catalog exports without skipping records.',
          },
        },
        include: { logs: { orderBy: { id: 'desc' }, take: 50 } },
      });
    }

    for (const p of allProducts) {
      try {
        await upsertImportedProduct(
          {
            sourceProductId: String(p.id),
            sourceUrl: `${cleanBase}/products/${p.handle}`,
            title: p.title,
            slug: p.handle,
            vendor: p.vendor,
            productType: p.product_type,
            categories: [p.product_type].filter(Boolean),
            description: p.body_html || '',
            price: p.variants?.[0]?.price || 0,
            compareAtPrice: p.variants?.[0]?.compare_at_price || null,
            sku: p.variants?.[0]?.sku || null,
            currency: 'AED',
            images: importImages ? (p.images || []).map((i) => ({ src: i.src, alt: i.alt || p.title })) : [],
            variants: (p.variants || []).map((v) => ({
              sku: v.sku,
              title: v.title,
              option1: v.option1,
              option2: v.option2,
              price: v.price,
              compareAt: v.compare_at_price,
              available: v.available !== false,
              stock: v.available !== false ? 5 : 0,
            })),
          },
          job.id,
          stats,
          true
        );
      } catch (err) {
        stats.failedCount += 1;
        await addLog(job.id, 'ERROR', `Failed "${p.title}": ${err.message}`, `${cleanBase}/products/${p.handle}`);
      }
    }

    return await prisma.importJob.update({
      where: { id: job.id },
      data: {
        status: stats.failedCount > 0 || blockedReason ? 'PARTIAL' : 'COMPLETED',
        totalCategories: stats._categorySet.size,
        totalDiscovered: stats.totalDiscovered,
        importedCount: stats.importedCount,
        updatedCount: stats.updatedCount,
        failedCount: stats.failedCount,
        duplicateCount: stats.duplicateCount,
        missingImages: stats.missingImages,
        needsReview: stats.needsReview,
        completedAt: new Date(),
        summary: {
          categories: Array.from(stats._categorySet),
          importImages,
          blockedReason,
        },
      },
      include: { logs: { orderBy: { id: 'desc' }, take: 50 } },
    });
  } catch (err) {
    await addLog(job.id, 'ERROR', err.message);
    return prisma.importJob.update({
      where: { id: job.id },
      data: { status: 'FAILED', completedAt: new Date() },
      include: { logs: { orderBy: { id: 'desc' }, take: 50 } },
    });
  }
}
