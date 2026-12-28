import { prisma } from '../_config/prisma.js';
import { saveUploadedFile } from '../_config/storage.js';
import { ApiError, asyncHandler, makeSlug, parsePagination, toNumber } from '../_utils/helpers.js';
import { runCsvImport, runJsonImport, runRemoteShopifyImport } from '../_services/importService.js';

// ── Dashboard Overview ───────────────────────────────────────

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalOrders,
    totalProducts,
    totalCategories,
    totalCustomers,
    pendingOrders,
    completedOrders,
    revenueAgg,
    recentOrders,
    bestSellers,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.category.count(),
    prisma.customer.count(),
    prisma.order.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] } } }),
    prisma.order.count({ where: { status: 'DELIVERED' } }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: { items: { select: { id: true, quantity: true } } },
    }),
    prisma.product.findMany({
      take: 6,
      orderBy: { salesCount: 'desc' },
      include: {
        brand: { select: { name: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
      },
    }),
  ]);

  // Build last 6 months sales series from real DB orders
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const recentPeriodOrders = await prisma.order.findMany({
    where: { createdAt: { gte: sixMonthsAgo }, status: { not: 'CANCELLED' } },
    select: { createdAt: true, total: true },
  });

  const monthlyMap = new Map();
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    monthlyMap.set(key, { month: key, revenue: 0, orders: 0 });
  }
  for (const o of recentPeriodOrders) {
    const key = new Date(o.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
    if (monthlyMap.has(key)) {
      const bucket = monthlyMap.get(key);
      bucket.revenue += Number(o.total);
      bucket.orders += 1;
    }
  }

  res.json({
    success: true,
    data: {
      totalOrders,
      totalProducts,
      totalCategories,
      totalCustomers,
      pendingOrders,
      completedOrders,
      totalRevenue: Number(revenueAgg._sum.total || 0),
      salesSeries: Array.from(monthlyMap.values()),
      recentOrders: recentOrders.map((o) => ({
        ...o,
        total: Number(o.total),
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
      })),
      bestSellers: bestSellers.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand?.name || '—',
        price: Number(p.price),
        salesCount: p.salesCount,
        stock: p.stock,
        imageUrl: p.images[0]?.url || null,
      })),
    },
  });
});

// ── File Upload ──────────────────────────────────────────────

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');
  const folder = req.body.folder || 'products';
  const result = await saveUploadedFile(req.file, folder);
  res.status(201).json({ success: true, data: result });
});

// ── Products CRUD ────────────────────────────────────────────

export const adminListProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const { search, status, brandId } = req.query;
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: String(search) } },
      { sku: { contains: String(search) } },
    ];
  }
  if (status) where.status = String(status);
  if (brandId) where.brandId = Number(brandId);

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
      include: {
        brand: { select: { id: true, name: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 3 },
        variants: true,
        categories: { include: { category: { select: { id: true, name: true } } } },
      },
    }),
  ]);

  res.json({
    success: true,
    data: products.map((p) => ({
      ...p,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const {
    name,
    slug,
    sku,
    brandId,
    shortDesc,
    description,
    price,
    compareAtPrice,
    material,
    dimensions,
    weight,
    specifications,
    stock = 0,
    isAvailable = true,
    status = 'PUBLISHED',
    isFeatured = false,
    isBestSeller = false,
    isNewArrival = false,
    seoTitle,
    seoDescription,
    categoryIds = [],
    images = [],
    variants = [],
  } = req.body;

  if (!name || price === undefined) throw new ApiError(400, 'Product name and price are required');
  const finalSlug = makeSlug(slug || name);

  const product = await prisma.product.create({
    data: {
      name: String(name).trim(),
      slug: finalSlug,
      sku: sku || null,
      brandId: brandId ? Number(brandId) : null,
      shortDesc: shortDesc || null,
      description: description || null,
      price: toNumber(price, 0),
      compareAtPrice: compareAtPrice ? toNumber(compareAtPrice, null) : null,
      material: material || null,
      dimensions: dimensions || null,
      weight: weight || null,
      specifications: specifications || undefined,
      stock: toNumber(stock, 0),
      isAvailable: Boolean(isAvailable),
      status,
      isFeatured: Boolean(isFeatured),
      isBestSeller: Boolean(isBestSeller),
      isNewArrival: Boolean(isNewArrival),
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      categories: {
        create: categoryIds.map((cid) => ({ categoryId: Number(cid) })),
      },
      images: {
        create: images.map((img, idx) => ({
          url: typeof img === 'string' ? img : img.url,
          altText: typeof img === 'string' ? name : img.altText || name,
          isPrimary: idx === 0 || Boolean(img.isPrimary),
          sortOrder: idx,
        })),
      },
      variants: {
        create: variants.map((v) => ({
          sku: v.sku || null,
          title: v.title || [v.color, v.size].filter(Boolean).join(' / ') || 'Standard',
          color: v.color || null,
          colorHex: v.colorHex || null,
          size: v.size || null,
          material: v.material || null,
          price: toNumber(v.price, toNumber(price, 0)),
          compareAt: v.compareAt ? toNumber(v.compareAt, null) : null,
          stock: toNumber(v.stock, 0),
          isAvailable: v.isAvailable !== false,
          imageUrl: v.imageUrl || null,
        })),
      },
    },
    include: { brand: true, images: true, variants: true, categories: { include: { category: true } } },
  });

  res.status(201).json({ success: true, data: product });
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Product not found');

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name: body.name ?? existing.name,
        slug: body.slug ? makeSlug(body.slug) : existing.slug,
        sku: body.sku !== undefined ? body.sku || null : existing.sku,
        brandId: body.brandId !== undefined ? (body.brandId ? Number(body.brandId) : null) : existing.brandId,
        shortDesc: body.shortDesc ?? existing.shortDesc,
        description: body.description ?? existing.description,
        price: body.price !== undefined ? toNumber(body.price, 0) : existing.price,
        compareAtPrice:
          body.compareAtPrice !== undefined ? (body.compareAtPrice ? toNumber(body.compareAtPrice) : null) : existing.compareAtPrice,
        material: body.material ?? existing.material,
        dimensions: body.dimensions ?? existing.dimensions,
        weight: body.weight ?? existing.weight,
        specifications: body.specifications ?? existing.specifications,
        stock: body.stock !== undefined ? toNumber(body.stock, 0) : existing.stock,
        isAvailable: body.isAvailable !== undefined ? Boolean(body.isAvailable) : existing.isAvailable,
        status: body.status ?? existing.status,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
        isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : existing.isNewArrival,
        seoTitle: body.seoTitle ?? existing.seoTitle,
        seoDescription: body.seoDescription ?? existing.seoDescription,
      },
    });

    if (Array.isArray(body.categoryIds)) {
      await tx.productCategory.deleteMany({ where: { productId: id } });
      if (body.categoryIds.length > 0) {
        await tx.productCategory.createMany({
          data: body.categoryIds.map((cid) => ({ productId: id, categoryId: Number(cid) })),
        });
      }
    }

    if (Array.isArray(body.images)) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      if (body.images.length > 0) {
        await tx.productImage.createMany({
          data: body.images.map((img, idx) => ({
            productId: id,
            url: typeof img === 'string' ? img : img.url,
            altText: typeof img === 'string' ? body.name || existing.name : img.altText || existing.name,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        });
      }
    }

    if (Array.isArray(body.variants)) {
      await tx.productVariant.deleteMany({ where: { productId: id } });
      for (const v of body.variants) {
        await tx.productVariant.create({
          data: {
            productId: id,
            sku: v.sku || null,
            title: v.title || [v.color, v.size].filter(Boolean).join(' / ') || 'Standard',
            color: v.color || null,
            colorHex: v.colorHex || null,
            size: v.size || null,
            material: v.material || null,
            price: toNumber(v.price, Number(existing.price)),
            compareAt: v.compareAt ? toNumber(v.compareAt) : null,
            stock: toNumber(v.stock, 0),
            isAvailable: v.isAvailable !== false,
            imageUrl: v.imageUrl || null,
          },
        });
      }
    }
  });

  const updated = await prisma.product.findUnique({
    where: { id },
    include: { brand: true, images: true, variants: true, categories: { include: { category: true } } },
  });
  res.json({ success: true, data: updated });
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  await prisma.product.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true, message: 'Product deleted' });
});

export const adminDuplicateProduct = asyncHandler(async (req, res) => {
  const source = await prisma.product.findUnique({
    where: { id: Number(req.params.id) },
    include: { images: true, variants: true, categories: true },
  });
  if (!source) throw new ApiError(404, 'Product not found');

  const suffix = Date.now().toString(36);
  const copy = await prisma.product.create({
    data: {
      name: `${source.name} (Copy)`,
      slug: `${source.slug}-copy-${suffix}`,
      sku: source.sku ? `${source.sku}-${suffix}` : null,
      brandId: source.brandId,
      shortDesc: source.shortDesc,
      description: source.description,
      price: source.price,
      compareAtPrice: source.compareAtPrice,
      material: source.material,
      dimensions: source.dimensions,
      weight: source.weight,
      specifications: source.specifications || undefined,
      stock: source.stock,
      status: 'DRAFT',
      images: {
        create: source.images.map((i) => ({ url: i.url, altText: i.altText, isPrimary: i.isPrimary, sortOrder: i.sortOrder })),
      },
      categories: {
        create: source.categories.map((c) => ({ categoryId: c.categoryId })),
      },
      variants: {
        create: source.variants.map((v) => ({
          title: v.title,
          color: v.color,
          colorHex: v.colorHex,
          size: v.size,
          price: v.price,
          stock: v.stock,
          isAvailable: v.isAvailable,
          imageUrl: v.imageUrl,
        })),
      },
    },
  });
  res.status(201).json({ success: true, data: copy });
});

// ── Categories CRUD ──────────────────────────────────────────

export const adminCreateCategory = asyncHandler(async (req, res) => {
  const { name, slug, description, imageUrl, bannerUrl, parentId, sortOrder, showInNav, isFeatured } = req.body;
  if (!name) throw new ApiError(400, 'Category name is required');
  const category = await prisma.category.create({
    data: {
      name: String(name).trim(),
      slug: makeSlug(slug || name),
      description: description || null,
      imageUrl: imageUrl || null,
      bannerUrl: bannerUrl || null,
      parentId: parentId ? Number(parentId) : null,
      sortOrder: toNumber(sortOrder, 0),
      showInNav: showInNav !== false,
      isFeatured: Boolean(isFeatured),
    },
  });
  res.status(201).json({ success: true, data: category });
});

export const adminUpdateCategory = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const { name, slug, description, imageUrl, bannerUrl, parentId, sortOrder, showInNav, isFeatured } = req.body;
  const category = await prisma.category.update({
    where: { id },
    data: {
      name,
      ...(slug ? { slug: makeSlug(slug) } : {}),
      description,
      imageUrl,
      bannerUrl,
      parentId: parentId ? Number(parentId) : null,
      sortOrder: sortOrder !== undefined ? toNumber(sortOrder, 0) : undefined,
      showInNav: showInNav !== undefined ? Boolean(showInNav) : undefined,
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : undefined,
    },
  });
  res.json({ success: true, data: category });
});

export const adminDeleteCategory = asyncHandler(async (req, res) => {
  await prisma.category.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

// ── Brands CRUD ──────────────────────────────────────────────

export const adminCreateBrand = asyncHandler(async (req, res) => {
  const { name, slug, logoUrl, bannerUrl, description, origin, websiteUrl, isFeatured, sortOrder } = req.body;
  if (!name) throw new ApiError(400, 'Brand name is required');
  const brand = await prisma.brand.create({
    data: {
      name: String(name).trim(),
      slug: makeSlug(slug || name),
      logoUrl: logoUrl || null,
      bannerUrl: bannerUrl || null,
      description: description || null,
      origin: origin || null,
      websiteUrl: websiteUrl || null,
      isFeatured: Boolean(isFeatured),
      sortOrder: toNumber(sortOrder, 0),
    },
  });
  res.status(201).json({ success: true, data: brand });
});

export const adminUpdateBrand = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body;
  const brand = await prisma.brand.update({
    where: { id },
    data: {
      name: body.name,
      ...(body.slug ? { slug: makeSlug(body.slug) } : {}),
      logoUrl: body.logoUrl,
      bannerUrl: body.bannerUrl,
      description: body.description,
      origin: body.origin,
      websiteUrl: body.websiteUrl,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
      sortOrder: body.sortOrder !== undefined ? toNumber(body.sortOrder, 0) : undefined,
    },
  });
  res.json({ success: true, data: brand });
});

export const adminDeleteBrand = asyncHandler(async (req, res) => {
  await prisma.brand.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

// ── Orders Management ────────────────────────────────────────

export const adminListOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const { search, status } = req.query;
  const where = {};
  if (status) where.status = String(status);
  if (search) {
    where.OR = [
      { orderNumber: { contains: String(search) } },
      { email: { contains: String(search) } },
      { lastName: { contains: String(search) } },
    ];
  }
  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    }),
  ]);
  res.json({
    success: true,
    data: orders.map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      discountAmount: Number(o.discountAmount),
      shippingCost: Number(o.shippingCost),
      taxAmount: Number(o.taxAmount),
      total: Number(o.total),
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

export const adminUpdateOrder = asyncHandler(async (req, res) => {
  const { status, paymentStatus, trackingNumber, notes } = req.body;
  const order = await prisma.order.update({
    where: { id: Number(req.params.id) },
    data: {
      ...(status ? { status } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
      ...(trackingNumber !== undefined ? { trackingNumber } : {}),
      ...(notes !== undefined ? { notes } : {}),
    },
    include: { items: true },
  });
  res.json({ success: true, data: { ...order, total: Number(order.total) } });
});

export const adminExportOrdersCsv = asyncHandler(async (_req, res) => {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, include: { items: true } });
  const header = 'OrderNumber,Date,Customer,Email,City,Status,PaymentStatus,TotalAED\n';
  const rows = orders
    .map((o) =>
      [
        o.orderNumber,
        o.createdAt.toISOString().slice(0, 10),
        `"${o.firstName} ${o.lastName}"`,
        o.email,
        `"${o.city}"`,
        o.status,
        o.paymentStatus,
        Number(o.total).toFixed(2),
      ].join(',')
    )
    .join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="solenne-orders.csv"');
  res.send(header + rows);
});

// ── Customers Management ─────────────────────────────────────

export const adminListCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const where = search
    ? {
        OR: [
          { firstName: { contains: String(search) } },
          { lastName: { contains: String(search) } },
          { user: { email: { contains: String(search) } } },
        ],
      }
    : {};
  const customers = await prisma.customer.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { email: true, isActive: true, createdAt: true } },
      orders: { select: { id: true, orderNumber: true, total: true, status: true, createdAt: true } },
    },
  });
  res.json({
    success: true,
    data: customers.map((c) => ({
      ...c,
      orderCount: c.orders.length,
      totalSpent: c.orders.reduce((s, o) => s + Number(o.total), 0),
    })),
  });
});

// ── CMS: Banners, Newsletter & Settings ──────────────────────

export const adminListBanners = asyncHandler(async (_req, res) => {
  const banners = await prisma.banner.findMany({ orderBy: [{ placement: 'asc' }, { sortOrder: 'asc' }] });
  res.json({ success: true, data: banners });
});

export const adminSaveBanner = asyncHandler(async (req, res) => {
  const { id, placement, title, subtitle, ctaLabel, ctaUrl, imageUrl, mobileImage, sortOrder, isActive } = req.body;
  if (!imageUrl || !placement) throw new ApiError(400, 'Placement and imageUrl are required');
  const data = {
    placement,
    title: title || null,
    subtitle: subtitle || null,
    ctaLabel: ctaLabel || null,
    ctaUrl: ctaUrl || null,
    imageUrl,
    mobileImage: mobileImage || null,
    sortOrder: toNumber(sortOrder, 0),
    isActive: isActive !== false,
  };
  const banner = id
    ? await prisma.banner.update({ where: { id: Number(id) }, data })
    : await prisma.banner.create({ data });
  res.json({ success: true, data: banner });
});

export const adminDeleteBanner = asyncHandler(async (req, res) => {
  await prisma.banner.delete({ where: { id: Number(req.params.id) } });
  res.json({ success: true });
});

export const adminListNewsletter = asyncHandler(async (_req, res) => {
  const list = await prisma.newsletter.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: list });
});

export const adminGetSettings = asyncHandler(async (_req, res) => {
  let settings = await prisma.websiteSettings.findFirst();
  if (!settings) {
    settings = await prisma.websiteSettings.create({ data: {} });
  }
  const sections = settings.homepageSections && typeof settings.homepageSections === 'object' ? settings.homepageSections : {};
  res.json({
    success: true,
    data: {
      ...settings,
      taxRate: Number(settings.taxRate),
      freeShippingMin: Number(settings.freeShippingMin),
      flatShippingFee: Number(settings.flatShippingFee),
      themeColors: sections.themeColors || {
        navy: '#0c131d',
        navyDeep: '#080d14',
        gold: '#e2b982',
        bg: '#f3f4f6',
        surface: '#ffffff',
        text: '#111315',
      },
    },
  });
});

export const adminUpdateSettings = asyncHandler(async (req, res) => {
  const existing = await prisma.websiteSettings.findFirst();
  const data = { ...req.body };
  const incomingColors = data.themeColors;
  delete data.id;
  delete data.updatedAt;
  delete data.themeColors;

  if (incomingColors && typeof incomingColors === 'object') {
    const prevSections =
      existing?.homepageSections && typeof existing.homepageSections === 'object'
        ? existing.homepageSections
        : {};
    data.homepageSections = {
      ...prevSections,
      ...(data.homepageSections && typeof data.homepageSections === 'object' ? data.homepageSections : {}),
      themeColors: incomingColors,
    };
  }

  if (data.taxRate !== undefined) data.taxRate = toNumber(data.taxRate, 5);
  if (data.freeShippingMin !== undefined) data.freeShippingMin = toNumber(data.freeShippingMin, 5000);
  if (data.flatShippingFee !== undefined) data.flatShippingFee = toNumber(data.flatShippingFee, 150);

  const settings = existing
    ? await prisma.websiteSettings.update({ where: { id: existing.id }, data })
    : await prisma.websiteSettings.create({ data });

  const sections = settings.homepageSections && typeof settings.homepageSections === 'object' ? settings.homepageSections : {};
  res.json({
    success: true,
    data: {
      ...settings,
      taxRate: Number(settings.taxRate),
      freeShippingMin: Number(settings.freeShippingMin),
      flatShippingFee: Number(settings.flatShippingFee),
      themeColors: sections.themeColors || null,
    },
  });
});

// ── Catalog Import System ────────────────────────────────────

export const adminListImportJobs = asyncHandler(async (_req, res) => {
  const jobs = await prisma.importJob.findMany({
    orderBy: { createdAt: 'desc' },
    take: 25,
    include: { logs: { orderBy: { id: 'desc' }, take: 30 } },
  });
  res.json({ success: true, data: jobs });
});

export const adminRunRemoteImport = asyncHandler(async (req, res) => {
  const { url = 'https://linorauae.com', maxPages = 10, importImages = false } = req.body;
  const job = await runRemoteShopifyImport(url, { maxPages, importImages });
  res.json({ success: true, data: job });
});

export const adminRunFileImport = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please upload a CSV or JSON file');
  const ext = req.file.originalname.toLowerCase();
  const updateExisting = req.body.updateExisting !== 'false';

  let job;
  if (ext.endsWith('.csv')) {
    job = await runCsvImport(req.file.path, req.file.originalname, updateExisting);
  } else {
    const fs = await import('fs');
    const content = JSON.parse(fs.readFileSync(req.file.path, 'utf-8'));
    fs.unlink(req.file.path, () => {});
    const records = Array.isArray(content) ? content : content.products || [];
    job = await runJsonImport(records, req.file.originalname, updateExisting);
  }

  res.json({ success: true, data: job });
});
