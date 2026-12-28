import { prisma } from '../_config/prisma.js';
import { ApiError, asyncHandler } from '../_utils/helpers.js';

export const getNavigation = asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    where: { parentId: null, showInNav: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      children: {
        where: { showInNav: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      },
    },
  });
  const brands = await prisma.brand.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, slug: true, logoUrl: true, isFeatured: true },
  });
  res.json({ success: true, data: { categories, brands } });
});

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      children: { orderBy: { sortOrder: 'asc' } },
      _count: { select: { products: true } },
    },
  });
  res.json({ success: true, data: categories });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await prisma.category.findUnique({
    where: { slug: req.params.slug },
    include: {
      parent: true,
      children: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!category) throw new ApiError(404, 'Category not found');
  res.json({ success: true, data: category });
});

export const listBrands = asyncHandler(async (_req, res) => {
  const brands = await prisma.brand.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  });
  res.json({ success: true, data: brands });
});

export const getBrandBySlug = asyncHandler(async (req, res) => {
  const brand = await prisma.brand.findUnique({
    where: { slug: req.params.slug },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) throw new ApiError(404, 'Brand not found');
  res.json({ success: true, data: brand });
});

export const listCollections = asyncHandler(async (_req, res) => {
  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { products: true } } },
  });
  res.json({ success: true, data: collections });
});

export const getHomeData = asyncHandler(async (_req, res) => {
  const [
    settings,
    banners,
    featuredCategories,
    featuredCollections,
    featuredBrands,
    newArrivals,
    bestSellers,
    decorProducts,
    lightingProducts,
    rugProducts,
    furnitureProducts,
  ] = await Promise.all([
    prisma.websiteSettings.findFirst(),
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ placement: 'asc' }, { sortOrder: 'asc' }],
    }),
    prisma.category.findMany({
      where: { parentId: null, isFeatured: true },
      orderBy: { sortOrder: 'asc' },
      take: 7,
    }),
    prisma.collection.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: 'asc' },
      take: 6,
    }),
    prisma.brand.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: 'asc' },
      take: 8,
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', isNewArrival: true },
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 6 },
      },
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', isBestSeller: true },
      take: 8,
      orderBy: { salesCount: 'desc' },
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 6 },
      },
    }),
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        categories: { some: { category: { OR: [{ slug: 'decor' }, { parent: { slug: 'decor' } }] } } },
      },
      take: 4,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 4 },
      },
    }),
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        categories: { some: { category: { OR: [{ slug: 'lighting' }, { parent: { slug: 'lighting' } }] } } },
      },
      take: 4,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 4 },
      },
    }),
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        categories: { some: { category: { OR: [{ slug: 'rugs' }, { parent: { slug: 'rugs' } }] } } },
      },
      take: 4,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 4 },
      },
    }),
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        categories: { some: { category: { OR: [{ slug: 'furniture' }, { parent: { slug: 'furniture' } }] } } },
      },
      take: 4,
      include: {
        brand: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
        variants: { take: 4 },
      },
    }),
  ]);

  const mapP = (list) =>
    list.map((p) => ({
      ...p,
      price: Number(p.price),
      compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
      variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
    }));

  res.json({
    success: true,
    data: {
      settings,
      banners,
      featuredCategories,
      featuredCollections,
      featuredBrands,
      newArrivals: mapP(newArrivals),
      bestSellers: mapP(bestSellers),
      decorProducts: mapP(decorProducts),
      lightingProducts: mapP(lightingProducts),
      rugProducts: mapP(rugProducts),
      furnitureProducts: mapP(furnitureProducts),
    },
  });
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await prisma.websiteSettings.findFirst();
  res.json({
    success: true,
    data: settings
      ? {
          storeName: settings.storeName,
          tagline: settings.tagline,
          logoUrl: settings.logoUrl,
          faviconUrl: settings.faviconUrl,
          announcementText: settings.announcementText,
          announcementActive: settings.announcementActive,
          currency: settings.currency,
          taxRate: Number(settings.taxRate),
          freeShippingMin: Number(settings.freeShippingMin),
          flatShippingFee: Number(settings.flatShippingFee),
          contactEmail: settings.contactEmail,
          contactPhone: settings.contactPhone,
          address: settings.address,
          socialInstagram: settings.socialInstagram,
          socialPinterest: settings.socialPinterest,
          socialFacebook: settings.socialFacebook,
          socialLinkedin: settings.socialLinkedin,
          seoTitle: settings.seoTitle,
          seoDescription: settings.seoDescription,
          aboutContent: settings.aboutContent,
          faqContent: settings.faqContent,
          homepageSections: settings.homepageSections,
          themeColors: settings.homepageSections?.themeColors || null,
        }
      : null,
  });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email, source = 'footer' } = req.body;
  if (!email || !String(email).includes('@')) {
    throw new ApiError(400, 'Please enter a valid email address');
  }
  const cleanEmail = String(email).toLowerCase().trim();
  const entry = await prisma.newsletter.upsert({
    where: { email: cleanEmail },
    update: { isSubscribed: true },
    create: { email: cleanEmail, source, isSubscribed: true },
  });
  res.status(201).json({
    success: true,
    message: 'Thank you for subscribing to the SOLENNE journal.',
    data: entry,
  });
});
