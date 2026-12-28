# LINOURA — Luxury Furniture & Living E-Commerce Platform

A unified, single-root full-stack luxury furniture, lighting, rugs, and home decor e-commerce application built with **React + Vite**, **Node.js + Express**, **MySQL + Prisma ORM**, and **Bootstrap 5**.

## Project Structure

```
├── src/          # Entire React frontend (storefront, pages, components, admin dashboard, styles)
├── api/          # Node.js / Express serverless API (routes, controllers, middleware, services, config)
├── prisma/       # MySQL schema & seed script
├── public/       # Static assets (logo, favicon, etc.)
├── index.html    # Vite HTML entry
├── vite.config.js
├── vercel.json   # Unified Vercel deployment config
└── package.json  # Single root package.json
```

## Quick Start

### 1. Environment Variables
Copy `.env.example` to `.env` and configure your MySQL `DATABASE_URL` (with `?sslaccept=strict` for TiDB Cloud or cloud SSL MySQL).

### 2. Install Dependencies (One Command)
```bash
npm install
```

### 3. Generate Prisma Client, Sync Schema & Seed
```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

Default admin credentials (change immediately in production):
- **URL:** `/admin/login`
- **Email:** `admin@linoura.com`
- **Password:** `ChangeMe123!`

### 4. Local Development
Run the API and frontend in two terminals:
```bash
npm run dev:api   # Express API on http://localhost:5001
npm run dev       # Vite frontend on http://localhost:5173 (proxies /api -> 5001)
```

### 5. Deploy to Vercel
Connect this single GitHub repository to Vercel and add these Environment Variables:
- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_JWT_SECRET`
- `NODE_ENV=production`
- `STORAGE_PROVIDER=local` *(or `cloudinary` with Cloudinary credentials for persistent uploads)*
- `VITE_API_URL=/api`

Vercel builds the React app to `dist/` and runs `api/index.js` as a serverless function handling all `/api/*` endpoints.
