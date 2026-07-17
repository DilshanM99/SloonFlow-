# Coding Standards

## Language
TypeScript (strict mode) across all packages and apps.

## General Rules
- No `any` — use explicit types or `unknown`
- No duplicate services or utilities — reuse from shared packages
- No barrel files (`index.ts` re-exporting everything) — import directly
- Prefer `const` over `let`; never use `var`
- Use early returns to avoid deep nesting
- Maximum function length: ~50 lines (extract helpers)

## Naming Conventions

### Files
```
{feature}.controller.ts      # HTTP handlers
{feature}.service.ts         # Business logic
{feature}.routes.ts          # Route definitions
{feature}.validator.ts       # Zod schemas (if not in @sloon/types)
{feature}.test.ts            # Tests
```

### Variables & Functions
- camelCase for variables and functions: `getUserById`, `isActive`
- PascalCase for types, interfaces, React components: `UserResponse`, `BookingCard`
- UPPER_SNAKE for constants: `MAX_HOLD_MINUTES`, `DEFAULT_BUFFER`
- Prefix booleans: `is`, `has`, `can`, `should`: `isActive`, `hasPermission`

### Database
- PascalCase for model names: `StylistService`, `BookingResource`
- camelCase for field names: `companyId`, `startTime`, `isRequested`
- Plural for relation fields: `bookings`, `services`, `userRoles`

### API Endpoints
- Plural nouns: `/api/users`, `/api/bookings`
- kebab-case for multi-word: `/api/service-categories`
- Nested resources where ownership is clear: `/api/users/:id/shifts`

## Backend Patterns

### Controller (Thin)
```typescript
// GOOD: Controller only parses request and returns response
async createBooking(req: Request, res: Response) {
  const data = req.validatedBody; // Already validated by middleware
  const result = await this.bookingService.create(data, req.tenantPrisma, req.user);
  res.status(201).json({ success: true, data: result });
}
```

### Service (Fat)
```typescript
// GOOD: All business logic lives in services
async create(data: CreateBookingInput, prisma: TenantPrisma, user: AuthUser) {
  // 1. Validate availability
  // 2. Check resource constraints
  // 3. Create booking
  // 4. Trigger notification
  return booking;
}
```

### Error Handling
- Throw typed errors from services: `throw new AppError('SLOT_UNAVAILABLE', 409)`
- Global error handler middleware catches and formats response
- Never catch errors silently

### Validation
- Use Zod schemas from `@sloon/types`
- Validate in middleware, not in controllers or services
- Use `.transform()` for data sanitization

## Frontend Patterns

### React Components
- Functional components only (no class components)
- All components are client-side (no Server Components in Vite SPA)
- shadcn/ui for base components; never build raw inputs/buttons
- Colocate component-specific logic in the component file
- Use `React.lazy()` for route-level code splitting

### State Management (Zustand)
```typescript
// GOOD: Focused stores, one per domain
export const useBookingStore = create<BookingStore>((set) => ({
  selectedDate: null,
  selectedStylist: null,
  setDate: (date) => set({ selectedDate: date }),
}));
```

- One store per domain (auth, booking, notification, theme)
- Server state: TanStack Query hooks (never Zustand for API data)
- Client state only: UI state, form wizards, user preferences
- Auth token: access token in memory (Zustand), refresh token in httpOnly cookie

### API Calls
```typescript
// Always use lib/api.ts wrapper — never raw fetch in components
const users = await api.get<User[]>('/users');
```

## Shared Packages

### @sloon/types
- Zod schemas are the source of truth for validation
- Export inferred types: `type CreateBookingInput = z.infer<typeof createBookingSchema>`
- Both frontend and backend import from this package

### @sloon/db
- Never import Prisma Client in the frontend (SPA has no database access)
- Only `apps/api` uses `@sloon/db`
- API modules use the tenant-scoped client
- Migrations managed via `pnpm --filter @sloon/db db:migrate`

## Prices
- Always store in **cents** (integer): `$25.00` → `2500`
- Convert to display format only at the UI layer
- Never use floating point for money

## Dates & Timezones
- Store all dates in **UTC** in the database
- Branch model has `timezone` field (e.g., `"Asia/Colombo"`)
- Convert to local timezone only at the UI layer using `date-fns-tz`
- Shift times stored as `"HH:mm"` strings in branch timezone

## Audit Fields
Every model must include:
```prisma
createdAt  DateTime  @default(now())
updatedAt  DateTime  @updatedAt
createdBy  Int?
updatedBy  Int?
```

## Testing
- Unit tests for services (business logic)
- Integration tests for API endpoints
- Component tests for critical UI flows (booking wizard)
- Test files colocated: `booking.service.test.ts` next to `booking.service.ts`

## Git Conventions
- Branch naming: `feature/booking-engine`, `fix/tenant-isolation`, `chore/eslint-config`
- Commit messages: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`)
- PR required for `main` branch
