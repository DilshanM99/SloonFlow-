# Project Overview

## Product
SaloonFlow — Multi-Tenant Salon Booking SaaS

## Purpose
A white-labeled booking platform for salons, spas, and barbershops. Each business (tenant) gets their own branded subdomain, dashboard, and public booking page.

## Target Users

### Salon Owners
- Register company, configure branding
- Manage branches, employees, services
- View booking calendar, business overview

### Salon Staff (Stylists, Receptionists)
- View personal schedule
- Manage walk-in bookings
- Complete bookings (checkout)

### Customers (End Users)
- Browse services on public booking page
- Select stylist or "any available"
- Choose time slot and confirm booking
- Receive email confirmation

## Modules

### Phase 1 (MVP)
1. **Auth** — Registration, login, JWT tokens
2. **Company Management** — Branding, settings, slug configuration
3. **Branch Management** — Multi-location support with timezone
4. **Employee Management** — Staff profiles, branch assignment
5. **Role & Permission Management** — Dynamic RBAC
6. **Service Management** — Categories, services, stylist-specific pricing
7. **Shift Management** — Weekly schedules, blockouts (vacation/sick)
8. **Booking Engine** — Real-time availability, slot holds, conflict prevention
9. **Notifications** — Email confirmations + in-app dashboard notifications
10. **Public Booking Page** — Branded booking flow per company
11. **Embeddable Widget** — `<script>` tag for client websites

### Phase 2 (Future)
- Stripe payment integration (deposits, full payment)
- SMS notifications (Twilio)
- Expanded service types (spa, nail, pedicure)
- POS & billing module
- Commission tracking & payroll reports
- React Native mobile app
- Group bookings (bridal parties)
- Service sequencing (multi-step bookings)

## Business Model
Phase 1: "Book now, pay later" — Free online reservations, payments at counter.
Phase 2: Online payments with Stripe integration.

## Domain Challenges (SRS)
1. Stylist-specific pricing & durations
2. Equipment/room resource constraints
3. Calendar fragmentation (unbookable gaps)
4. Service sequencing (multi-step bookings)
5. "Request" vs "Any Stylist" commission splits
6. Walk-in vs online booking race conditions
7. Double-booking prevention
8. Timezone handling across branches
9. Tenant data isolation (security)

## Current Phase
Phase 1 — MVP Development

## Deployment
- Frontend: Cloudflare Pages / Netlify (free tier, static SPA hosting)
- Backend: Railway (free tier)
- Database: PostgreSQL (Railway or Neon)
- Cache: Redis (Upstash free tier)
- Email: Resend (free tier)
