# SOLENNE — Luxury Furniture & Living E-Commerce Platform

A custom-built, production-ready luxury furniture, lighting, rugs, and home decor e-commerce application inspired by Scandinavian editorial retail aesthetics.

## Technology Stack

- **Frontend (`/client`)**: React 18, Vite, JavaScript, Bootstrap 5, React Bootstrap, SCSS, React Router v6, Axios, Lucide Icons, Recharts
- **Backend (`/server`)**: Node.js, Express.js, REST API, JWT Authentication, Multer (local or Cloudinary storage provider), bcryptjs
- **Database (`/prisma`)**: MySQL + Prisma ORM (24 normalized models)

## Quick Start

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the project root and set your MySQL connection string:

```env
DATABASE_URL="mysql://root:yourpassword@localhost:3306/solenne_store"
JWT_SECRET="your-strong-secret"
ADMIN_JWT_SECRET="your-strong-admin-secret"
STORAGE_PROVIDER="local"
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Generate Prisma Client, Run Migrations & Seed Database

Make sure MySQL is running and the `solenne_store` database exists, then:

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

Default seeded admin credentials (change immediately in production):
- URL: `http://localhost:5173/admin/login`
- Email: `admin@solenne.ae`
- Password: `ChangeMe123!`

### 4. Run Development Servers

Start backend and frontend in separate terminals:

```bash
npm run dev:server   # Express API on http://localhost:5000
npm run dev:client   # Vite React App on http://localhost:5173
```

### 5. Build for Production

```bash
npm run build:client
npm run start:server
```

## Catalog Import System

Navigate to **Admin Dashboard → Import Catalog** (`/admin/import`):
- **Remote Storefront Sync**: Attempts paginated Shopify-compatible `/products.json` discovery. If a target site blocks automated requests, the job logs the exact HTTP status/reason without silently skipping products.
- **CSV / JSON Upload**: Supports Shopify CSV exports or structured JSON files with automatic duplicate detection by `sourceUrl`, `sourceProductId`, or `slug`, plus full import reports (`totalCategories`, `totalDiscovered`, `importedCount`, `updatedCount`, `duplicateCount`, `missingImages`, `needsReview`, `failedCount`).

## Key REST API Endpoints

### Storefront
- `GET /api/home` — Homepage data (banners, featured categories, collections, brands, product rows)
- `GET /api/navigation` — Dynamic database-driven mega menu categories & brands
- `GET /api/products` — Filtered, sorted, paginated product listing
- `GET /api/products/facets` — Filter options (brands, categories, colors, sizes, materials, price range)
- `GET /api/products/:slug` — Product details, variants, gallery, reviews & related items
- `GET /api/categories` / `GET /api/brands` / `GET /api/collections`
- `GET/POST/PUT/DELETE /api/cart` & `POST /api/cart/coupon`
- `GET /api/wishlist` & `POST /api/wishlist/toggle`
- `POST /api/orders` & `GET /api/orders/:orderNumber`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `GET /api/auth/me`
- `POST /api/newsletter`

### Admin (`/api/admin`, protected by `requireAdmin` JWT)
- `POST /api/admin/login`
- `GET /api/admin/dashboard`
- `POST /api/admin/upload`
- `GET/POST/PUT/DELETE /api/admin/products` & `POST /api/admin/products/:id/duplicate`
- `GET/POST/PUT/DELETE /api/admin/categories`
- `GET/POST/PUT/DELETE /api/admin/brands`
- `GET/PUT /api/admin/orders` & `GET /api/admin/orders/export`
- `GET /api/admin/customers`
- `GET/POST/DELETE /api/admin/banners` & `GET /api/admin/newsletter`
- `GET/PUT /api/admin/settings`
- `GET /api/admin/imports`, `POST /api/admin/imports/remote`, `POST /api/admin/imports/file`
