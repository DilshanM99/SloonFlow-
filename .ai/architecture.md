# Architecture

## System Type
Multi-tenant SaaS — Modular Monolith (Turborepo Monorepo)

## Tenancy Pattern
Shared Database, Shared Schema with Row-Level Isolation
- Application-level: Prisma Client Extensions auto-inject `companyId`
- Database-level: PostgreSQL Row-Level Security (defense-in-depth)

## Multi-Tenant Routing
Path-based routing within SPA: `app.saloonflow.com/book/{companySlug}`
- Customers access booking pages via QR code or direct link (no SEO needed)
- Dashboard routes protected by client-side auth guard
- Subdomain routing deferred to Phase 2 (public discovery site)

## Monorepo Structure

```
sloonflow/
├── apps/
│   ├── web/          # React 19 + Vite (SPA) — Dashboard + Public Booking
│   └── api/          # Express.js + TypeScript — REST API
├── packages/
│   ├── db/           # @sloon/db — Prisma schema, client, migrations
│   ├── types/        # @sloon/types — Zod schemas, TS types, permission catalog
│   ├── ui/           # @sloon/ui — Shared shadcn/ui components
│   └── config/       # @sloon/config — ESLint, TS, Tailwind, Prettier configs
```

## Frontend Architecture

Framework: React 19 + Vite (Single Page Application)
Routing: React Router v7
Styling: Tailwind CSS + shadcn/ui
State: Zustand (client-side state management)
Server State: TanStack Query (React Query) for API data fetching/caching
Auth: JWT-based (access token 15min + refresh token 7d via httpOnly cookie)

### Route Structure (Single SPA)
```
src/
├── routes/
│   ├── (auth)/           # Login, Register (unauthenticated layout)
│   ├── (dashboard)/      # All authenticated admin pages (sidebar layout)
│   ├── book/:companySlug/ # Public booking page (branded layout, no auth)
│   └── embed/:companySlug/ # Embeddable booking widget (minimal frame)
```

- Dashboard routes (`/dashboard/*`) — protected by `AuthGuard` component
- Booking routes (`/book/:slug`) — public, no auth required
- Embed routes (`/embed/:slug`) — public, minimal chrome, iframe-friendly

### Data Fetching Pattern
- All data fetched client-side via `lib/api.ts` fetch wrapper
- TanStack Query for server state (caching, refetching, optimistic updates)
- Zustand for client-only UI state (sidebar, theme, booking wizard steps)
- No Server Components, no SSR — pure client-side rendering

## Backend Architecture

Framework: Express.js + TypeScript
Pattern: Feature-Based Modular Monolith (DDD-lite)
ORM: Prisma
Database: PostgreSQL
Cache: Redis

### Module Structure
Each module in `src/modules/` is self-contained:
```
modules/{feature}/
├── {feature}.controller.ts    # HTTP layer (thin)
├── {feature}.service.ts       # Business logic (fat)
├── {feature}.routes.ts        # Route definitions
└── {feature}.validator.ts     # Zod schemas (optional, prefer @sloon/types)
```

### Middleware Pipeline
```
Request → Rate Limiter → JWT Auth → Tenant Scope → Audit Inject → Permission Check → Controller
```

### Modules (Phase 1)
1. auth
2. companies
3. branches
4. users
5. roles
6. services (includes categories, stylist-service overrides)
7. shifts (includes blockouts)
8. bookings (includes availability engine, hold system)
9. notifications (email + in-app)

## Dependency Rules

### Package Dependencies
```
apps/web → @sloon/ui → @sloon/types
apps/api → @sloon/db
apps/api → @sloon/types
```

Note: `apps/web` does NOT depend on `@sloon/db`. The frontend is a pure SPA that
communicates exclusively through the REST API. No direct database access.

### Module Dependencies (Backend)
```
Any module → auth middleware (authentication)
Any module → middleware/* (shared middleware)
bookings → services, shifts, users (availability calculation)
notifications → bookings, users (event-driven triggers)
```

### NEVER
- Module → Module (direct internal import)
- Frontend → Prisma Client (SPA has no database access)
- Frontend → `@sloon/db` (all data goes through the API)
- Raw SQL queries without tenant scoping
- Direct `prisma` client usage (always use tenant-scoped client)

## Key Algorithms

### Booking Availability Engine
Time-blocking approach (NOT fixed slots):
1. Fetch stylist shift for requested day-of-week
2. Fetch existing bookings + blockouts for that date
3. Get service duration (check StylistService override)
4. Get service buffer time
5. Check required resource availability
6. Iterate in 15-min increments, simulate booking window
7. Score slots: adjacent to existing bookings ranked higher (cluster booking)
8. Return sorted available slot list

### Double-Booking Prevention (3-layer)
1. Application: Availability check in service layer
2. Redis: Temporary hold with 5-min TTL
3. PostgreSQL: Unique constraint `@@unique([stylistId, startTime])`

### Tenant Isolation (2-layer)
1. Prisma Client Extension: Auto-inject `companyId` on all queries
2. PostgreSQL RLS: Database-level policy filtering by `company_id`

## Audit Trail
Every model includes: `createdAt`, `updatedAt`, `createdBy`, `updatedBy`
- `createdBy`/`updatedBy` are auto-populated by audit middleware from JWT claims
- Immutable once set (createdBy cannot be changed after creation)
