import { Router } from 'express';
import { forgotPassword, getMe, login, register } from '../controllers/authController.js';
import { addReview, getFilterFacets, getProductBySlug, listProducts } from '../controllers/productController.js';
import {
  getBrandBySlug,
  getCategoryBySlug,
  getHomeData,
  getNavigation,
  getPublicSettings,
  listBrands,
  listCategories,
  listCollections,
  subscribeNewsletter,
} from '../controllers/catalogController.js';
import {
  addToCart,
  getCart,
  getWishlist,
  removeCartItem,
  toggleWishlist,
  updateCartItem,
  validateCoupon,
} from '../controllers/cartWishlistController.js';
import {
  addAddress,
  createOrder,
  deleteAddress,
  getAddresses,
  getMyOrders,
  getOrderByNumber,
  updateProfile,
} from '../controllers/orderController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

// Public storefront & CMS
router.get('/home', getHomeData);
router.get('/navigation', getNavigation);
router.get('/settings', getPublicSettings);
router.post('/newsletter', subscribeNewsletter);

// Catalog
router.get('/products', listProducts);
router.get('/products/facets', getFilterFacets);
router.get('/products/:slug', getProductBySlug);
router.post('/products/:slug/reviews', optionalAuth, addReview);
router.get('/categories', listCategories);
router.get('/categories/:slug', getCategoryBySlug);
router.get('/brands', listBrands);
router.get('/brands/:slug', getBrandBySlug);
router.get('/collections', listCollections);

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/forgot-password', forgotPassword);
router.get('/auth/me', requireAuth, getMe);

// Cart & Wishlist (supports guest X-Session-Id or authenticated customer)
router.get('/cart', optionalAuth, getCart);
router.post('/cart', optionalAuth, addToCart);
router.put('/cart/:itemId', optionalAuth, updateCartItem);
router.delete('/cart/:itemId', optionalAuth, removeCartItem);
router.post('/cart/coupon', validateCoupon);

router.get('/wishlist', optionalAuth, getWishlist);
router.post('/wishlist/toggle', optionalAuth, toggleWishlist);

// Orders
router.post('/orders', optionalAuth, createOrder);
router.get('/orders/:orderNumber', getOrderByNumber);

// Customer account
router.get('/account/orders', requireAuth, getMyOrders);
router.put('/account/profile', requireAuth, updateProfile);
router.get('/account/addresses', requireAuth, getAddresses);
router.post('/account/addresses', requireAuth, addAddress);
router.delete('/account/addresses/:id', requireAuth, deleteAddress);

export default router;
