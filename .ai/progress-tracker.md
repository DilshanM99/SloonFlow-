# Progress Tracker

## Current Sprint
Sprint 4: Shift Management

## Status
🟡 In Progress

---

## 2026-08-05

### Completed
- Completed Sprint 3: Service Management
- API: Implemented `ServiceCategory`, `Service`, and `StylistService` backend service logic and controllers with multi-tenant company ID scoping.
- API: Configured soft-delete (`isActive = false`) for service records to safeguard historical appointment logs.
- API: Added pre-deletion checks on service categories blocking deletion if services are attached.
- Web: Built `ServicesPage` (`/dashboard/services`) featuring interactive category/service tab navigation, search query filters, status toggles, and service cards.
- Web: Created `CategoryForm`, `ServiceForm` (with decimal-to-cents format conversions), and `StylistOverrideForm` for managing price and duration overrides per stylist.
- UI: Customized custom select chevrons across `.field-select` elements for a consistent glassmorphism aesthetic.

### In Progress
- Sprint 4: Shift Management (Weekly recurring shifts, blockouts)

### Blocked
- None

### Decisions Made
- Added a nullable `promotionalPrice` integer column to `Service` model (Option B) for promotional/special rate pricing without separate table overhead (DEC-014).
- Styled all `<select>` form elements with custom SVG chevrons via `appearance: none` and `.field-select` in `index.css`.

### Next Task
- Sprint 4: Shift Management API and weekly grid UI

---

## 2026-08-04

### Completed
- Completed Sprint 2: Employee & Role Management
- API: Created `User` and `Role` management service and controller logic with multi-relation Prisma transaction operations.
- API: Implemented authorization permission guard middleware checking active users' permissions catalog.
- Web: Integrated staff lists and slide-over forms utilizing React Hook Form + Zod validation schemas.
- Web: Implemented custom client permission roles configuration drawers with multi-select checkboxes.
- UI: Built reusable, boundaries-aware custom `Tooltip` overlays, generic `Modal` containers, slide-over `Drawer` components, and confirmation dialog actions.
- Cache: Integrated multi-query cache invalidation synchronizing assigned user counts and roles lists dynamically.

### In Progress
- Sprint 3: Service Management (ServiceCategory and Service CRUD)

### Blocked
- None

### Decisions Made
- Consolidated destructive role deletion operations to display an interactive, educational block modal instead of disabling buttons with tooltips (DEC-013).
- Unified modal page layouts using a flexible `Modal` container with support for entity profiles in headers.

### Next Task
- Sprint 3: Service categories and services list configuration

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
