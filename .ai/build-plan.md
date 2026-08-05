# Build Plan

## Phase 1 — MVP

### Sprint 0: Foundation
- [x] Initialize Turborepo monorepo with pnpm workspaces
- [x] Configure shared ESLint, TypeScript, Prettier configs
- [x] Setup `packages/db` — Prisma schema, initial migration
- [x] Setup `packages/types` — Zod schemas, permission catalog
- [x] Setup `packages/ui` — shadcn/ui base components (cn utility wrapper)
- [x] Setup `apps/api` — Express.js boilerplate, middleware stack
- [x] Setup `apps/web` — React 19 + Vite boilerplate, React Router v7, Tailwind CSS v4 setup, TanStack Query client, theme Zustand store
- [x] Configure environment variables (.env.example and .env)
- [x] Setup `.ai/` documentation (this directory)

### Sprint 1: Auth & Tenant Core
- [x] API: Auth module (register, login, refresh JWT)
- [x] API: Company module (onboarding, settings, branding)
- [x] API: Tenant scope middleware (Prisma Client Extension)
- [x] API: Audit middleware (createdBy/updatedBy injection)
- [x] Web: Auth pages (login, register)
- [x] Web: Auth flow (JWT storage, refresh interceptor, AuthGuard component)
- [x] Web: API client setup (`lib/api.ts` with Axios/fetch + interceptors)
- [x] Web: TanStack Query provider setup
- [x] Web: React Router setup (auth routes, dashboard routes, public booking routes)

- [x] Web: Dashboard layout (sidebar, header, theme provider)
- [x] DB: Seed script (default company + owner + roles)

### Sprint 2: Employee & Role Management
- [x] API: User module (CRUD, branch assignment)
- [x] API: Role module (CRUD, permission catalog)
- [x] API: UserRole assignment
- [x] API: Authorization middleware (permission checking)
- [x] Web: Employee list page (DataTable)
- [x] Web: Employee create/edit form
- [x] Web: Role management page
- [x] Web: Permission assignment UI

### Sprint 3: Service Management
- [x] API: ServiceCategory module (CRUD)
- [x] API: Service module (CRUD)
- [x] API: StylistService module (price/duration overrides)
- [x] API/Web: Support for flat service rates and configuration of special/promotional rates
- [x] Web: Service category management
- [x] Web: Service list + create/edit
- [x] Web: Stylist-service assignment with overrides

### Sprint 4: Shift Management
- [ ] API: Shift module (weekly recurring shifts)
- [ ] API: Blockout module (vacations, sick days)
- [ ] Web: Weekly shift calendar grid
- [ ] Web: Shift create/edit
- [ ] Web: Blockout management

### Sprint 5: Booking Engine
- [ ] API: Availability service (slot generation algorithm)
- [ ] API: Support for "any available / no preference" barber auto-assignment logic in availability service
- [ ] API: Hold service (Redis TTL locks)
- [ ] API: Booking module (create, update status, cancel)
- [ ] API: Double-booking prevention (unique constraint)
- [ ] API: Resource constraint checking
- [ ] Web: Booking calendar view (dashboard)
- [ ] Web: Create booking modal (staff-facing)
- [ ] Web: Booking detail/status update

### Sprint 6: Public Booking Flow
- [ ] API: Public endpoints (services, stylists, availability, book)
- [ ] Web: Public booking page (`/book/:companySlug`)
- [ ] Web: Booking wizard (service → stylist → date/time → confirm) with preferred stylist or "Any Available" option
- [ ] Web: Brand color theming (dynamic CSS variables)
- [ ] Web: Mobile responsive booking flow
- [ ] Web: QR code generation for salon booking links

### Sprint 7: Notifications
- [ ] API: Notification module (CRUD, mark read)
- [ ] API: Email service (Resend integration)
- [ ] API: Email templates (booking confirmed, booking cancelled)
- [ ] API: Real-time notifications (SSE)
- [ ] Web: Notification bell + dropdown in header
- [ ] Web: Notification list page

### Sprint 8: Embeddable Widget & Polish
- [ ] Web: Embeddable booking widget (`/embed/[companySlug]`)
- [ ] Web: `embed.js` script for external websites
- [ ] Web: Dark mode toggle + persistence
- [ ] Web: Settings page (company branding, logo upload)
- [ ] Web: Dashboard overview page (stats, today's bookings)
- [ ] API: Rate limiting on public endpoints
- [ ] Testing: Integration tests for critical flows
- [ ] Testing: Tenant isolation verification

---

## Phase 2 — Future Scale (Not Yet)
- [ ] Public discovery website (Next.js, SEO-optimized) — "Find a salon near you"
- [ ] Stripe payment integration
- [ ] SMS notifications (Twilio)
- [ ] Subdomain-based routing (`acme.saloonflow.com`) for premium branding
- [ ] Expanded service types (spa, nail, pedicure)
- [ ] POS & billing module
- [ ] Commission tracking & payroll
- [ ] Group bookings
- [ ] Service sequencing (multi-step)
- [ ] React Native mobile app (consumes same API)
- [ ] PostgreSQL RLS policies (defense-in-depth)
- [ ] Migrate backend to Java/Go
