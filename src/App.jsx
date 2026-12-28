import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);
  return null;
}
import { StorefrontLayout } from './layouts/StorefrontLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BrandDetailPage, BrandsPage } from './pages/BrandsPages';
import { CartPage, CheckoutPage, OrderConfirmationPage } from './pages/CartCheckoutPages';
import { AccountPage, AuthPage, WishlistPage } from './pages/AccountWishlistPages';
import { AboutPage, ContactPage, DoNotSellPage, FaqPage, PrivacyPolicyPage, TermsOfUsePage, TradeProgramPage } from './pages/StaticPages';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage';
import {
  AdminBannerFormPage,
  AdminBrandFormPage,
  AdminCategoryFormPage,
  AdminOrderFormPage,
} from './pages/admin/AdminEntityFormPages';
import { AdminImportPage } from './pages/admin/AdminImportPage';
import {
  AdminBrandsPage,
  AdminCategoriesPage,
  AdminContentPage,
  AdminCustomersPage,
  AdminOrdersPage,
  AdminSettingsPage,
} from './pages/admin/AdminManagePages';

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Storefront */}
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/collections" element={<CollectionPage />} />
            <Route path="/collections/:slug" element={<CollectionPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<BrandDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/register" element={<AuthPage defaultMode="register" />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/trade-program" element={<TradeProgramPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/do-not-sell-my-information" element={<DoNotSellPage />} />
            <Route path="/terms-of-use" element={<TermsOfUsePage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Admin Dashboard */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductFormPage />} />
            <Route path="products/:id/edit" element={<AdminProductFormPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="categories/new" element={<AdminCategoryFormPage />} />
            <Route path="categories/:id/edit" element={<AdminCategoryFormPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="brands/new" element={<AdminBrandFormPage />} />
            <Route path="brands/:id/edit" element={<AdminBrandFormPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id/edit" element={<AdminOrderFormPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="content/new" element={<AdminBannerFormPage />} />
            <Route path="content/:id/edit" element={<AdminBannerFormPage />} />
            <Route path="import" element={<AdminImportPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
