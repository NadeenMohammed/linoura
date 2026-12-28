import { Router } from 'express';
import { adminLogin } from '../_controllers/authController.js';
import {
  adminCreateBrand,
  adminCreateCategory,
  adminCreateProduct,
  adminDeleteBanner,
  adminDeleteBrand,
  adminDeleteCategory,
  adminDeleteProduct,
  adminDuplicateProduct,
  adminExportOrdersCsv,
  adminGetSettings,
  adminListBanners,
  adminListCustomers,
  adminListImportJobs,
  adminListNewsletter,
  adminListOrders,
  adminListProducts,
  adminRunFileImport,
  adminRunRemoteImport,
  adminSaveBanner,
  adminUpdateBrand,
  adminUpdateCategory,
  adminUpdateOrder,
  adminUpdateProduct,
  adminUpdateSettings,
  getDashboardStats,
  uploadSingleImage,
} from '../_controllers/adminController.js';
import { listBrands, listCategories } from '../_controllers/catalogController.js';
import { requireAdmin } from '../_middleware/auth.js';
import { uploadImage, uploadImportFile } from '../_middleware/upload.js';

const router = Router();

// Admin Auth
router.post('/login', adminLogin);

// Protected admin routes
router.use(requireAdmin);

router.get('/dashboard', getDashboardStats);
router.post('/upload', uploadImage.single('image'), uploadSingleImage);

// Products
router.get('/products', adminListProducts);
router.post('/products', adminCreateProduct);
router.put('/products/:id', adminUpdateProduct);
router.delete('/products/:id', adminDeleteProduct);
router.post('/products/:id/duplicate', adminDuplicateProduct);

// Categories
router.get('/categories', listCategories);
router.post('/categories', adminCreateCategory);
router.put('/categories/:id', adminUpdateCategory);
router.delete('/categories/:id', adminDeleteCategory);

// Brands
router.get('/brands', listBrands);
router.post('/brands', adminCreateBrand);
router.put('/brands/:id', adminUpdateBrand);
router.delete('/brands/:id', adminDeleteBrand);

// Orders
router.get('/orders', adminListOrders);
router.get('/orders/export', adminExportOrdersCsv);
router.put('/orders/:id', adminUpdateOrder);

// Customers
router.get('/customers', adminListCustomers);

// Content & CMS
router.get('/banners', adminListBanners);
router.post('/banners', adminSaveBanner);
router.delete('/banners/:id', adminDeleteBanner);
router.get('/newsletter', adminListNewsletter);

// Settings
router.get('/settings', adminGetSettings);
router.put('/settings', adminUpdateSettings);

// Catalog Import
router.get('/imports', adminListImportJobs);
router.post('/imports/remote', adminRunRemoteImport);
router.post('/imports/file', uploadImportFile.single('file'), adminRunFileImport);

export default router;
