import { prisma } from '../_config/prisma.js';
import { ApiError, asyncHandler, formatProductResponse, parsePagination } from '../_utils/helpers.js';

export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 24, 100);
  const {
    search,
    category,
    subcategory,
    brand,
    collection,
    minPrice,
    maxPrice,
    color,
    size,
    material,
    availability,
    featured,
    bestSeller,
    newArrival,
    sort = 'featured',
  } = req.query;

  const where = { status: 'PUBLISHED' };
  const andConditions = [];

  if (search) {
    andConditions.push({
      OR: [
        { name: { contains: String(search) } },
        { shortDesc: { contains: String(search) } },
        { sku: { contains: String(search) } },
        { brand: { name: { contains: String(search) } } },
      ],
    });
  }

  const categorySlug = subcategory || category;
  if (categorySlug && categorySlug !== 'all') {
    const catRecord = await prisma.category.findUnique({
      where: { slug: String(categorySlug) },
      include: { children: { select: { id: true } } },
    });
    if (catRecord) {
      const ids = [catRecord.id, ...catRecord.children.map((c) => c.id)];
      andConditions.push({
        categories: { some: { categoryId: { in: ids } } },
      });
    } else {
      andConditions.push({ id: -1 });
    }
  }

  if (brand) {
    const slugs = String(brand).split(',').filter(Boolean);
    andConditions.push({ brand: { slug: { in: slugs } } });
  }

  if (collection) {
    andConditions.push({ collections: { some: { collection: { slug: String(collection) } } } });
  }

  if (minPrice !== undefined && minPrice !== '') {
    andConditions.push({ price: { gte: Number(minPrice) } });
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    andConditions.push({ price: { lte: Number(maxPrice) } });
  }

  if (color) {
    const colors = String(color).split(',').filter(Boolean);
    andConditions.push({ variants: { some: { color: { in: colors } } } });
  }

  if (size) {
    const sizes = String(size).split(',').filter(Boolean);
    andConditions.push({ variants: { some: { size: { in: sizes } } } });
  }

  if (material) {
    andConditions.push({ material: { contains: String(material) } });
  }

  if (availability === 'in_stock') {
    andConditions.push({ isAvailable: true, stock: { gt: 0 } });
  }

  if (featured === 'true') where.isFeatured = true;
  if (bestSeller === 'true') where.isBestSeller = true;
  if (newArrival === 'true') where.isNewArrival = true;

  if (andConditions.length > 0) where.AND = andConditions;

  let orderBy = [{ isFeatured: 'desc' }, { createdAt: 'desc' }];
  switch (sort) {
    case 'best_selling':
      orderBy = [{ salesCount: 'desc' }, { isBestSeller: 'desc' }];
      break;
    case 'alpha_asc':
      orderBy = [{ name: 'asc' }];
      break;
    case 'alpha_desc':
      orderBy = [{ name: 'desc' }];
      break;
    case 'price_asc':
      orderBy = [{ price: 'asc' }];
      break;
    case 'price_desc':
      orderBy = [{ price: 'desc' }];
      break;
    case 'newest':
      orderBy = [{ isNewArrival: 'desc' }, { createdAt: 'desc' }];
      break;
    default:
      orderBy = [{ isFeatured: 'desc' }, { id: 'desc' }];
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        brand: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 4 },
        variants: {
          select: {
            id: true,
            sku: true,
            title: true,
            color: true,
            colorHex: true,
            size: true,
            price: true,
            compareAt: true,
            stock: true,
            isAvailable: true,
            imageUrl: true,
          },
        },
        categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
      },
    }),
  ]);

  res.json({
    success: true,
    data: products.map(formatProductResponse),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { orderBy: { id: 'asc' } },
      categories: { include: { category: { include: { parent: true } } } },
      collections: { include: { collection: true } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: 'desc' } },
    },
  });

  if (!product) throw new ApiError(404, 'Product not found');

  const categoryIds = product.categories.map((c) => c.categoryId);
  const related = await prisma.product.findMany({
    where: {
      status: 'PUBLISHED',
      id: { not: product.id },
      ...(categoryIds.length > 0
        ? { categories: { some: { categoryId: { in: categoryIds } } } }
        : product.brandId
        ? { brandId: product.brandId }
        : {}),
    },
    take: 4,
    include: {
      brand: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
      variants: { take: 6 },
    },
  });

  res.json({
    success: true,
    data: formatProductResponse(product),
    related: related.map(formatProductResponse),
  });
});

export const getFilterFacets = asyncHandler(async (_req, res) => {
  const [brands, categories, materials, colors, sizes, priceRange] = await Promise.all([
    prisma.brand.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true, _count: { select: { products: true } } },
    }),
    prisma.category.findMany({
      where: { parentId: null },
      orderBy: { sortOrder: 'asc' },
      include: {
        children: { orderBy: { sortOrder: 'asc' }, select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.product.findMany({
      where: { status: 'PUBLISHED', material: { not: null } },
      distinct: ['material'],
      select: { material: true },
    }),
    prisma.productVariant.findMany({
      where: { color: { not: null } },
      distinct: ['color'],
      select: { color: true, colorHex: true },
    }),
    prisma.productVariant.findMany({
      where: { size: { not: null } },
      distinct: ['size'],
      select: { size: true },
    }),
    prisma.product.aggregate({
      where: { status: 'PUBLISHED' },
      _min: { price: true },
      _max: { price: true },
    }),
  ]);

  res.json({
    success: true,
    data: {
      brands,
      categories,
      materials: materials.map((m) => m.material).filter(Boolean),
      colors: colors.filter((c) => c.color),
      sizes: sizes.map((s) => s.size).filter(Boolean),
      priceRange: {
        min: Number(priceRange._min.price || 0),
        max: Number(priceRange._max.price || 50000),
      },
    },
  });
});

export const addReview = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { authorName, rating, title, comment } = req.body;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) throw new ApiError(404, 'Product not found');

  const review = await prisma.review.create({
    data: {
      productId: product.id,
      customerId: req.user?.customer?.id || null,
      authorName: authorName || (req.user?.customer ? `${req.user.customer.firstName} ${req.user.customer.lastName}` : 'Verified Guest'),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      title: title || null,
      comment: comment || null,
      isApproved: true,
    },
  });

  res.status(201).json({ success: true, data: review });
});
