# Retail POS

Modern, mobile-first, cloud-based Supermarket & Retail POS system built as a Progressive Web App.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, PWA |
| State | Zustand, TanStack Query, React Hook Form, Zod |
| Backend | NestJS, REST API, JWT Auth |
| Database | PostgreSQL + Prisma |
| Offline | IndexedDB (Dexie) |
| Cache | Redis |
| Monorepo | pnpm workspaces + Turborepo |

## Project Structure

```
apps/
  web/          # Next.js PWA frontend
  api/          # NestJS REST API
packages/
  ui/           # Shared UI components
  types/        # Shared TypeScript types
  utils/        # Shared utilities
```

## Prerequisites

- Node.js 20+
- pnpm 10+
- Docker (for PostgreSQL & Redis)

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start infrastructure

```bash
docker compose up -d   # Postgres runs on port 5433 (avoids conflict with local Postgres on 5432)
```

### 3. Set up database

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:push
```

### 4. Run development servers

```bash
pnpm dev
```

- **Web app:** http://localhost:3000
- **API:** http://localhost:4000/api/v1

## MVP Features (Scaffolded)

- [x] Monorepo architecture
- [x] JWT authentication with roles (Owner, Manager, Cashier)
- [x] Multi-tenant SaaS data model
- [x] Dashboard with sales stats
- [x] Billing screen with barcode input & cart
- [x] Product inventory API & listing
- [x] Customer management
- [x] Sales reports
- [x] Store settings
- [x] PWA manifest & service worker
- [x] Offline IndexedDB storage & sync queue
- [x] Responsive mobile-first UI

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create store & owner account |
| POST | `/auth/login` | Sign in |
| POST | `/auth/refresh` | Refresh access token |
| GET | `/dashboard/stats` | Dashboard metrics |
| GET/POST | `/billing/invoices` | Invoice management |
| GET | `/inventory/products` | Product search |
| GET | `/inventory/products/barcode/:code` | Barcode lookup |
| GET/POST | `/customers` | Customer CRUD |
| GET | `/reports/sales` | Sales report |
| GET/PATCH | `/settings` | Store settings |

## Scripts

```bash
pnpm dev          # Start all apps in dev mode
pnpm build        # Build all apps
pnpm db:generate  # Generate Prisma client
pnpm db:push      # Push schema to database
pnpm db:migrate   # Run migrations
pnpm db:studio    # Open Prisma Studio
```

## PWA Installation

On mobile: open the app in Chrome/Safari → "Add to Home Screen"

On desktop: click the install icon in the browser address bar

## Roadmap

- Thermal printing (58mm / 80mm)
- PDF invoice generation
- WhatsApp sharing
- Camera barcode scanning
- Full offline sync with conflict resolution
- Supplier & purchase orders
- Expense tracking
- Capacitor native packaging

## License

Private — All rights reserved.
