import { prisma } from '../_config/prisma.js';
import { ApiError, asyncHandler } from '../_utils/helpers.js';

async function getOrCreateCart(req) {
  const customerId = req.user?.customer?.id || null;
  const sessionId = req.headers['x-session-id'] || null;

  if (customerId) {
    let cart = await prisma.cart.findUnique({ where: { customerId } });
    if (!cart) cart = await prisma.cart.create({ data: { customerId } });
    return cart;
  }
  if (!sessionId) throw new ApiError(400, 'Missing X-Session-Id header');
  let cart = await prisma.cart.findUnique({ where: { sessionId: String(sessionId) } });
  if (!cart) cart = await prisma.cart.create({ data: { sessionId: String(sessionId) } });
  return cart;
}

async function getOrCreateWishlist(req) {
  const customerId = req.user?.customer?.id || null;
  const sessionId = req.headers['x-session-id'] || null;

  if (customerId) {
    let wl = await prisma.wishlist.findUnique({ where: { customerId } });
    if (!wl) wl = await prisma.wishlist.create({ data: { customerId } });
    return wl;
  }
  if (!sessionId) throw new ApiError(400, 'Missing X-Session-Id header');
  let wl = await prisma.wishlist.findUnique({ where: { sessionId: String(sessionId) } });
  if (!wl) wl = await prisma.wishlist.create({ data: { sessionId: String(sessionId) } });
  return wl;
}

async function loadCartWithTotals(cartId) {
  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            include: {
              brand: { select: { name: true, slug: true } },
              images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
            },
          },
          variant: true,
        },
      },
    },
  });

  const items = (cart?.items || []).map((item) => {
    const unitPrice = Number(item.variant?.price ?? item.product.price);
    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
      product: {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        brand: item.product.brand,
        imageUrl: item.variant?.imageUrl || item.product.images[0]?.url || null,
        stock: item.variant ? item.variant.stock : item.product.stock,
      },
      variant: item.variant
        ? {
            id: item.variant.id,
            sku: item.variant.sku,
            title: item.variant.title,
            color: item.variant.color,
            size: item.variant.size,
            price: Number(item.variant.price),
          }
        : null,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { id: cart?.id, items, subtotal, itemCount };
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const data = await loadCartWithTotals(cart.id);
  res.json({ success: true, data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, variantId = null, quantity = 1 } = req.body;
  const qty = Math.max(1, Number(quantity) || 1);

  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) throw new ApiError(404, 'Product not found');

  if (variantId) {
    const variant = await prisma.productVariant.findUnique({ where: { id: Number(variantId) } });
    if (!variant || variant.productId !== product.id) {
      throw new ApiError(400, 'Selected variant is invalid');
    }
  }

  const cart = await getOrCreateCart(req);
  const existing = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId: product.id,
      variantId: variantId ? Number(variantId) : null,
    },
  });

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + qty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        variantId: variantId ? Number(variantId) : null,
        quantity: qty,
      },
    });
  }

  const data = await loadCartWithTotals(cart.id);
  res.status(201).json({ success: true, data });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const itemId = Number(req.params.itemId);
  const qty = Number(req.body.quantity);

  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id } });
  if (!item) throw new ApiError(404, 'Cart item not found');

  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: itemId } });
  } else {
    await prisma.cartItem.update({ where: { id: itemId }, data: { quantity: qty } });
  }

  const data = await loadCartWithTotals(cart.id);
  res.json({ success: true, data });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req);
  const itemId = Number(req.params.itemId);
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  const data = await loadCartWithTotals(cart.id);
  res.json({ success: true, data });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  if (!code) throw new ApiError(400, 'Coupon code is required');

  const coupon = await prisma.coupon.findUnique({ where: { code: String(code).toUpperCase().trim() } });
  if (!coupon || !coupon.isActive) throw new ApiError(404, 'Coupon code is invalid or inactive');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'Coupon has expired');
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) throw new ApiError(400, 'Coupon usage limit reached');
  if (coupon.minOrderValue && Number(subtotal) < Number(coupon.minOrderValue)) {
    throw new ApiError(400, `Minimum order value for this coupon is AED ${Number(coupon.minOrderValue).toLocaleString()}`);
  }

  const discountAmount =
    coupon.discountType === 'PERCENTAGE'
      ? Math.round((Number(subtotal) * Number(coupon.discountValue)) / 100)
      : Math.min(Number(subtotal), Number(coupon.discountValue));

  res.json({
    success: true,
    data: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
      discountAmount,
    },
  });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const wl = await getOrCreateWishlist(req);
  const items = await prisma.wishlistItem.findMany({
    where: { wishlistId: wl.id },
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        include: {
          brand: { select: { name: true, slug: true } },
          images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 2 },
          variants: { take: 6 },
        },
      },
    },
  });

  res.json({
    success: true,
    data: items.map((i) => ({
      id: i.id,
      productId: i.productId,
      product: {
        ...i.product,
        price: Number(i.product.price),
        compareAtPrice: i.product.compareAtPrice ? Number(i.product.compareAtPrice) : null,
      },
    })),
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const wl = await getOrCreateWishlist(req);
  const productId = Number(req.body.productId);
  if (!productId) throw new ApiError(400, 'productId is required');

  const existing = await prisma.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wl.id, productId } },
  });

  let added = false;
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({ data: { wishlistId: wl.id, productId } });
    added = true;
  }

  const count = await prisma.wishlistItem.count({ where: { wishlistId: wl.id } });
  res.json({ success: true, added, count });
});
