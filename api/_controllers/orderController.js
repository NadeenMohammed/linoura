import { prisma } from '../_config/prisma.js';
import { ApiError, asyncHandler, generateOrderNumber } from '../_utils/helpers.js';

export const createOrder = asyncHandler(async (req, res) => {
  const {
    email,
    phone,
    firstName,
    lastName,
    shippingAddress,
    city,
    state,
    country = 'United Arab Emirates',
    postalCode,
    paymentMethod = 'cod',
    couponCode,
    notes,
  } = req.body;

  if (!email || !phone || !firstName || !lastName || !shippingAddress || !city) {
    throw new ApiError(400, 'Please fill in all required shipping and contact fields');
  }

  const customerId = req.user?.customer?.id || null;
  const sessionId = req.headers['x-session-id'] || null;

  const cart = customerId
    ? await prisma.cart.findUnique({
        where: { customerId },
        include: { items: { include: { product: { include: { images: { take: 1 } } }, variant: true } } },
      })
    : sessionId
    ? await prisma.cart.findUnique({
        where: { sessionId: String(sessionId) },
        include: { items: { include: { product: { include: { images: { take: 1 } } }, variant: true } } },
      })
    : null;

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your shopping bag is empty');
  }

  const settings = await prisma.websiteSettings.findFirst();
  const taxRate = Number(settings?.taxRate ?? 5);
  const freeShippingMin = Number(settings?.freeShippingMin ?? 5000);
  const flatShippingFee = Number(settings?.flatShippingFee ?? 150);

  const subtotal = cart.items.reduce((sum, item) => {
    const unit = Number(item.variant?.price ?? item.product.price);
    return sum + unit * item.quantity;
  }, 0);

  let discountAmount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: String(couponCode).toUpperCase().trim() },
    });
    if (coupon && coupon.isActive && (!coupon.expiresAt || coupon.expiresAt > new Date())) {
      appliedCoupon = coupon;
      discountAmount =
        coupon.discountType === 'PERCENTAGE'
          ? Math.round((subtotal * Number(coupon.discountValue)) / 100)
          : Math.min(subtotal, Number(coupon.discountValue));
    }
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCost = afterDiscount >= freeShippingMin ? 0 : flatShippingFee;
  const taxAmount = Math.round(((afterDiscount + shippingCost) * taxRate) / 100);
  const total = afterDiscount + shippingCost + taxAmount;

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId,
        email: String(email).trim().toLowerCase(),
        phone: String(phone).trim(),
        firstName: String(firstName).trim(),
        lastName: String(lastName).trim(),
        shippingAddress: String(shippingAddress).trim(),
        city: String(city).trim(),
        state: state || null,
        country,
        postalCode: postalCode || null,
        paymentMethod,
        paymentStatus: 'PENDING',
        status: 'PENDING',
        subtotal,
        discountAmount,
        shippingCost,
        taxAmount,
        total,
        currency: settings?.currency || 'AED',
        couponId: appliedCoupon?.id || null,
        couponCode: appliedCoupon?.code || null,
        notes: notes || null,
        items: {
          create: cart.items.map((item) => {
            const unitPrice = Number(item.variant?.price ?? item.product.price);
            return {
              productId: item.productId,
              variantId: item.variantId,
              productName: item.product.name,
              variantInfo: item.variant
                ? [item.variant.color, item.variant.size].filter(Boolean).join(' / ') || item.variant.title
                : null,
              sku: item.variant?.sku || item.product.sku,
              imageUrl: item.variant?.imageUrl || item.product.images[0]?.url || null,
              unitPrice,
              quantity: item.quantity,
              totalPrice: unitPrice * item.quantity,
            };
          }),
        },
      },
      include: { items: true },
    });

    // Increment product salesCount
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { salesCount: { increment: item.quantity } },
      });
    }

    if (appliedCoupon) {
      await tx.coupon.update({
        where: { id: appliedCoupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return created;
  });

  res.status(201).json({
    success: true,
    data: {
      ...order,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      shippingCost: Number(order.shippingCost),
      taxAmount: Number(order.taxAmount),
      total: Number(order.total),
    },
  });
});

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({
    where: { orderNumber: req.params.orderNumber },
    include: { items: true },
  });
  if (!order) throw new ApiError(404, 'Order not found');
  res.json({
    success: true,
    data: {
      ...order,
      subtotal: Number(order.subtotal),
      discountAmount: Number(order.discountAmount),
      shippingCost: Number(order.shippingCost),
      taxAmount: Number(order.taxAmount),
      total: Number(order.total),
    },
  });
});

// Account endpoints
export const getMyOrders = asyncHandler(async (req, res) => {
  const customerId = req.user.customer?.id;
  if (!customerId) return res.json({ success: true, data: [] });
  const orders = await prisma.order.findMany({
    where: { customerId },
    orderBy: { createdAt: 'desc' },
    include: { items: true },
  });
  res.json({
    success: true,
    data: orders.map((o) => ({ ...o, total: Number(o.total), subtotal: Number(o.subtotal) })),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const customerId = req.user.customer?.id;
  if (!customerId) throw new ApiError(400, 'Customer profile not found');
  const { firstName, lastName, phone, company } = req.body;
  const updated = await prisma.customer.update({
    where: { id: customerId },
    data: { firstName, lastName, phone, company },
  });
  res.json({ success: true, data: updated });
});

export const getAddresses = asyncHandler(async (req, res) => {
  const customerId = req.user.customer?.id;
  const addresses = customerId
    ? await prisma.address.findMany({ where: { customerId }, orderBy: [{ isDefault: 'desc' }, { id: 'desc' }] })
    : [];
  res.json({ success: true, data: addresses });
});

export const addAddress = asyncHandler(async (req, res) => {
  const customerId = req.user.customer?.id;
  if (!customerId) throw new ApiError(400, 'Customer profile required');
  const { label, fullName, phone, street, apartment, city, state, country, postalCode, isDefault } = req.body;
  if (isDefault) {
    await prisma.address.updateMany({ where: { customerId }, data: { isDefault: false } });
  }
  const address = await prisma.address.create({
    data: {
      customerId,
      label: label || 'Home',
      fullName,
      phone,
      street,
      apartment: apartment || null,
      city,
      state: state || null,
      country: country || 'United Arab Emirates',
      postalCode: postalCode || null,
      isDefault: Boolean(isDefault),
    },
  });
  res.status(201).json({ success: true, data: address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const customerId = req.user.customer?.id;
  await prisma.address.deleteMany({ where: { id: Number(req.params.id), customerId } });
  res.json({ success: true });
});
