# Decision Log

All architectural and technical decisions are recorded here with rationale.
This prevents future AI sessions from re-discovering or overriding past decisions.

---

## DEC-001: Auth Provider
**Date:** 2026-07-13
**Decision:** ~~Auth.js v5 (NextAuth) with Credentials provider~~ → JWT-based auth (manual implementation)
**Alternatives Considered:** Clerk (managed), Supabase Auth, Firebase Auth, Auth.js v5
**Rationale:** Auth.js v5 requires a server-side framework (Next.js). Since we switched to React + Vite SPA, we handle JWT auth manually. Express API issues JWT tokens, frontend stores access token in memory and refresh token in httpOnly cookie.
**Impact:** Auth module uses JWT (access 15min + refresh 7d). API client includes auth interceptor for automatic token refresh. No external auth dependency.
**Updated:** 2026-07-13 — Changed from Auth.js to manual JWT due to Next.js → Vite migration.

## DEC-002: Styling Framework
**Date:** 2026-07-13
**Decision:** Tailwind CSS + shadcn/ui
**Alternatives Considered:** Vanilla CSS + CSS Variables, Material UI, Chakra UI
**Rationale:** shadcn/ui provides premium, customizable components. Tailwind enables rapid styling. Components are copied into project (not a dependency), giving full control.
**Impact:** All UI components use Tailwind classes. shadcn/ui components in `src/components/ui/`.

## DEC-003: State Management
**Date:** 2026-07-13
**Decision:** Zustand (client state) + TanStack Query (server state)
**Alternatives Considered:** Redux Toolkit, Jotai, React Context
**Rationale:** Zustand for client-only UI state (sidebar, theme, wizard steps). TanStack Query for all server data (API responses with caching, refetching, optimistic updates). Clear separation of concerns.
**Impact:** Zustand stores in `src/stores/`. TanStack Query hooks in `src/hooks/`. One Zustand store per domain (auth, booking, notification, theme). All API data fetched via TanStack Query.
**Updated:** 2026-07-13 — Added TanStack Query for server state since Server Components are no longer available.

## DEC-004: Multi-Tenant Routing
**Date:** 2026-07-13
**Decision:** ~~Subdomain-based (`acme.saloonflow.com`)~~ → Path-based (`app.saloonflow.com/book/acme`)
**Alternatives Considered:** Subdomain-based (`acme.saloonflow.com`)
**Rationale:** Phase 1 booking pages are accessed via QR codes or direct links — no SEO needed. Path-based routing is simpler (no wildcard DNS, no subdomain middleware). Subdomain routing can be added in Phase 2 as a premium feature.
**Impact:** Single SPA with route separation. `/book/:companySlug` for public booking, `/dashboard/*` for authenticated management. No wildcard DNS needed.
**Updated:** 2026-07-13 — Changed from subdomain to path-based due to Next.js → Vite migration and no SEO requirement.

## DEC-005: Notifications (Phase 1)
**Date:** 2026-07-13
**Decision:** Email (Resend) + In-app (SSE/WebSocket)
**Alternatives Considered:** Email only, Push notifications, SMS
**Rationale:** Email provides booking confirmations. In-app notifications keep staff updated in real-time. SMS deferred to Phase 2 (Twilio cost).
**Impact:** Notification module with `channel` field ("email" | "in_app"). SSE endpoint for real-time dashboard updates.

## DEC-006: Public Booking + Embeddable Widget
**Date:** 2026-07-13
**Decision:** Standalone public booking page + `<script>` embeddable widget
**Alternatives Considered:** Dashboard-only booking, React widget npm package
**Rationale:** Salon owners need a branded booking URL AND the ability to embed booking on their existing website. iframe-based widget is simplest for external sites.
**Impact:** Two routes: `/book/[companySlug]` (full page) and `/embed/[companySlug]` (minimal iframe). `embed.js` script creates iframe.

## DEC-007: Audit Trail
**Date:** 2026-07-13
**Decision:** `createdAt`, `updatedAt`, `createdBy`, `updatedBy` on all models
**Alternatives Considered:** Separate audit log table, Event sourcing
**Rationale:** Simple and effective for MVP. Inline audit fields on each model capture who created/modified records. A separate audit log table can be added in Phase 2 for full history tracking.
**Impact:** Audit middleware auto-populates `createdBy`/`updatedBy` from JWT user ID.

## DEC-008: Deployment Strategy
**Date:** 2026-07-13
**Decision:** ~~Vercel (free tier)~~ → Static CDN (Cloudflare Pages / Netlify) + Railway (free tier)
**Alternatives Considered:** AWS (EC2/ECS), DigitalOcean, Vercel, self-hosted VPS
**Rationale:** React + Vite SPA builds to static files — no Node.js server needed for frontend. Cloudflare Pages / Netlify offer generous free tiers for static hosting. Railway for API + DB + Redis.
**Impact:** Frontend on Cloudflare Pages (or Netlify), API + DB + Redis on Railway. CI/CD via GitHub Actions.
**Updated:** 2026-07-13 — Changed from Vercel to static CDN since SPA doesn't need SSR server.

## DEC-009: Booking Engine Algorithm
**Date:** 2026-07-13
**Decision:** Time-blocking with dynamic slot generation (not pre-defined fixed slots)
**Alternatives Considered:** Fixed 15/30/60 minute slots stored in DB
**Rationale:** Services have variable durations (20min haircut vs 120min coloring). Fixed slots waste time or force awkward durations. Dynamic generation computes availability on-the-fly.
**Impact:** `availability.service.ts` iterates in 15-min increments and checks overlap with existing bookings + blockouts + resources.

## DEC-010: Monorepo Tool
**Date:** 2026-07-13
**Decision:** Turborepo + pnpm workspaces
**Alternatives Considered:** Nx, Lerna, Yarn workspaces
**Rationale:** Turborepo is lightweight, fast (remote caching), and integrates natively with Vercel. pnpm is fastest package manager with strict dependency isolation.
**Impact:** Root `turbo.json` + `pnpm-workspace.yaml`. Shared packages prefixed `@sloon/`.

## DEC-011: Frontend Framework
**Date:** 2026-07-13
**Decision:** React 19 + Vite (SPA) instead of Next.js 15
**Alternatives Considered:** Next.js 15 (App Router), Remix, Astro
**Rationale:** Phase 1 has no SEO requirement — booking pages are accessed via QR codes/direct links, not search engines. Next.js SSR/SSG adds complexity (server components, caching, middleware, Node.js hosting) without tangible benefit. Vite offers faster dev server, simpler mental model, and free static hosting. A public discovery site ("find a salon") with SEO can be built separately in Phase 2 using Next.js, consuming the same API.
**Impact:** All frontend code is client-side rendered. React Router for routing, TanStack Query for server state, Zustand for client state. Builds to static files deployable on any CDN. API-first architecture enables future clients (mobile app, public site) without backend changes.

## DEC-012: Database Schema & Core Domain Enhancements
**Date:** 2026-07-14
**Decision:** Implement database schema extensions including explicit Customer profiles, join tables companyId denormalization, normalized RolePermission relationship mapping, advanced booking state attributes, and client browser security tracking in AuditLogs.
**Alternatives Considered:** Simplified direct-to-MVP flat tables, keeping string arrays for RBAC permissions, and storing customer metadata as flat strings inside Bookings.
**Rationale:** Standardizing these relationships prevents multi-tenant leakage issues under strict Row Level Security (RLS) policies by making all join associations (UserBranch, StylistService, BookingService) directly traversable by companyId. Furthermore, moving permission mappings to relational tables opens support for robust permission grouping, custom role mappings, and administrative user management tools. Customer profiles are abstracted into their own table to enable future CRM, loyalty, and customer analytics, rather than treating customers as volatile strings in booking sheets. Removing standard database uniqueness on booking intervals simplifies integration with future programmatic double-booking algorithms and time-overlap validation processes.
**Impact:** All Prisma schema modifications successfully applied to packages/db/prisma/schema.prisma and packages/db/prisma/seed.ts. The packages/types input schemas have been restructured to support branchIds array parameters, customerIds links, and cancelReason parameters.

## DEC-013: Conflict Pre-Deletion Handling (UX Workflow)
**Date:** 2026-08-04
**Decision:** Interactive, single-action educational warning dialogs instead of disabled buttons with hover tooltips.
**Alternatives Considered:** Disabling buttons + showing hovering tooltips, allowing the network delete request and outputting standard REST API query error toasts.
**Rationale:** Disabled buttons create friction because they hide information and can appear "broken". Hover tooltips do not translate to touch screen devices (mobile/tablet). Letting the network request fail is poor practice as it leads to unnecessary backend hits and generic toast alerts. Utilizing the unified modal/dialog wrapper to present a clean, single-action ("Understood") notice explaining why the item cannot be deleted (e.g., listing how many active staff are assigned) guides the user clearly and behaves perfectly on all device widths.
**Impact:** `ConfirmDialog` was enhanced to support `showCancel` and `confirmVariant` configurations. Applied this alert modal to role cards inside the dashboard view.

## DEC-014: Service Promotional Pricing (Option B)
**Date:** 2026-08-05
**Decision:** Add a nullable `promotionalPrice` integer column (in cents) directly to the `Service` Prisma model.
**Alternatives Considered:** Creating a separate `promotions` table with date range rules, or keeping `basePrice` only for MVP (deferring promotional pricing to Phase 2).
**Rationale:** A dedicated promotions engine with complex date ranges and eligibility constraints is heavy for Phase 1 MVP scope. Adding `promotionalPrice Int?` to `Service` provides an immediate, lightweight mechanism to support sale pricing without schema migration overhead or blocking Sprint 4.
**Impact:** Updated `schema.prisma`, `@sloon/types`, `ServiceForm`, and card rendering to display strikethrough base prices and highlighted sale prices when `promotionalPrice` is set.

