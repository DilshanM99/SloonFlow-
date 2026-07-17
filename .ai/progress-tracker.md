# Progress Tracker

## Current Sprint
Sprint 1: Auth & Tenant Core

## Status
🟡 In Progress

---

## 2026-07-14

### Completed
- Completed Sprint 0: Foundation
- Scaffolding of Turborepo monorepo with pnpm workspaces
- Root configuration setup (`package.json`, `turbo.json`, `pnpm-workspace.yaml`, `.gitignore`, `.prettierrc`, `.env.example`, `.env`)
- Config package (`packages/config`): Shared TypeScript presets and ESLint configurations for Node/React projects
- UI package (`packages/ui`): Created class utility wrapper (`cn()`)
- Types package (`packages/types`): Added Zod input validation schemas (auth, user, company, service, customer, booking) and permissions catalog
- Database package (`packages/db`): Configured schema.prisma database mappings, generated prisma-client-js, and executed initial migrations
- Database Seeding: Implemented and completed initial seed scripting (Glow Salon, Colombo Branch, Customer John Doe, and booking schedule)
- API app (`apps/api`): Configured Express.js server boilerplate, CORS properties, helmet security policies, custom rate limiters, global validate decorators, custom `AppError` handlers, and standard `/health` endpoints
- Web app (`apps/web`): Configured Vite + React 19 + React Router v7 layout routes, TanStack Query client config, Zustand dark-mode store, and Tailwind v4 theme mapping

### In Progress
- Sprint 1: Auth module and tenant scoping

### Blocked
- None

### Decisions Made
- Added `companyId` denormalized columns on RLS join tables (`UserBranch`, `StylistService`, `BookingService`) for simplified multi-tenant queries.
- Normalized RBAC by mapping `RolePermission` and `Permission` models.
- Abstracted customer profiling into a dedicated `Customer` entity.
- Expanded `Booking` model to record confirmed/cancelled/completed timestamps and cancel reasons.
- Enhanced API audit logging with `ipAddress` and `userAgent` logs.

### Next Task
- Sprint 1: API Auth module (register, login, refresh JWT)

---

## 2026-07-13

### Completed
- SRS analysis and architecture design
- Decision lock-in (Tailwind+shadcn, Turborepo+pnpm)
- Architecture pivot: Next.js → React 19 + Vite (no SSR needed for Phase 1)
- Auth pivot: Auth.js → manual JWT (no server-side framework)
- State management: Zustand (client) + TanStack Query (server state)
- Routing pivot: subdomain → path-based (`/book/:slug`)
- `.ai/` project operating system created

### In Progress
- Monorepo scaffold (Turborepo + pnpm)

### Blocked
- None

### Decisions Made
- Frontend: React 19 + Vite SPA (no Next.js — no SEO needed for Phase 1)
- Auth: JWT-based (manual implementation, access 15min + refresh 7d)
- Styling: Tailwind CSS + shadcn/ui
- State: Zustand (client UI) + TanStack Query (server data)
- Routing: Path-based (`/book/:companySlug`) — subdomain deferred to Phase 2
- Notifications: Email + in-app for Phase 1; SMS deferred to Phase 2
- Public booking: Standalone page + embeddable widget for client sites
- Audit: All models include createdAt/updatedAt/createdBy/updatedBy

### Next Task
- Sprint 1: Auth module setup
