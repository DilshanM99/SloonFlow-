# Library Documentation

## Core Framework

### Vite
- Build tool and dev server for React SPA
- Config in `vite.config.ts`
- Use `@vitejs/plugin-react` for Fast Refresh
- Environment variables: `VITE_API_URL`, `VITE_APP_URL` (prefixed with `VITE_`)
- Build output: static files in `dist/` — deployable to any CDN

### React 19
- Use hooks: `useState`, `useEffect`, `useCallback`, `useMemo`
- All components are client-side (no Server Components)
- Use `React.Suspense` with fallback for async boundaries
- Use `React.lazy()` for route-level code splitting

### React Router v7
- Client-side routing for the SPA
- Route layout structure:
  - `/` — redirect to `/dashboard`
  - `/login`, `/register` — unauthenticated layout
  - `/dashboard/*` — authenticated layout (sidebar, header)
  - `/book/:companySlug` — public booking layout (branded, no auth)
  - `/embed/:companySlug` — embeddable widget (minimal frame)
- Use `<Outlet />` for nested layouts
- Use `useParams()`, `useSearchParams()`, `useNavigate()`
- Protect routes with `AuthGuard` wrapper component
- Lazy-load route components for code splitting

## State Management

### Zustand
Purpose: Client-only UI state management

Use for:
- UI state (sidebar collapsed, dark mode toggle)
- Multi-step form wizards (booking flow)
- Notification bell state
- Auth token storage (in-memory access token)

Do NOT use for:
- Server data (use TanStack Query)
- Form state (use react-hook-form)
- URL state (use React Router searchParams)

Pattern:
```typescript
import { create } from 'zustand';

interface BookingStore {
  selectedDate: Date | null;
  setDate: (date: Date) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingStore>((set) => ({
  selectedDate: null,
  setDate: (date) => set({ selectedDate: date }),
  reset: () => set({ selectedDate: null }),
}));
```

### TanStack Query (React Query v5)
Purpose: Server state management (API data fetching, caching, synchronization)

Use for:
- All API data fetching (`useQuery`)
- Mutations with optimistic updates (`useMutation`)
- Infinite scroll / pagination (`useInfiniteQuery`)
- Automatic background refetching
- Cache invalidation on mutations

Do NOT use for:
- Client-only UI state (use Zustand)
- Form state (use react-hook-form)

Pattern:
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Fetch
export const useServices = (branchId: number) =>
  useQuery({
    queryKey: ['services', { branchId }],
    queryFn: () => api.get<Service[]>(`/services?branchId=${branchId}`),
  });

// Mutate + invalidate
export const useCreateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateServiceInput) => api.post('/services', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['services'] }),
  });
};
```

## UI Components

### shadcn/ui
- Install components on demand: `npx shadcn-ui@latest add button`
- Components live in `src/components/ui/`
- Customize via Tailwind classes and CSS variables
- Never modify shadcn source files directly — extend via wrapper components

Preferred components:
- `Button` — all buttons
- `Input`, `Textarea`, `Select` — form fields
- `Dialog` — modals
- `Sheet` — slide-out panels
- `DataTable` — tables (with `@tanstack/react-table`)
- `Form` — form wrapper (with react-hook-form + Zod)
- `Card` — content containers
- `Tabs` — tab navigation
- `DropdownMenu` — context menus
- `Badge` — status indicators
- `Sonner` (toast) — notifications
- `Calendar` — date picker
- `Skeleton` — loading states
- `Avatar` — user images
- `Separator` — visual dividers

Avoid building:
- Custom dropdowns
- Custom modals/dialogs
- Custom date pickers
- Custom toggle switches

### @tanstack/react-table
Use with shadcn/ui DataTable pattern for all tables.
Features: sorting, filtering, pagination, column visibility.

### react-hook-form
Use for all forms in combination with:
- `@hookform/resolvers/zod` — validation resolver
- Zod schemas from `@sloon/types`

Pattern:
```typescript
const form = useForm<CreateServiceInput>({
  resolver: zodResolver(createServiceSchema),
  defaultValues: { name: '', basePrice: 0 },
});
```

## Styling

### Tailwind CSS
- Configure in `tailwind.config.ts`
- Extend theme with design tokens from `ui-tokens.md`
- Use `cn()` utility from `lib/utils.ts` for conditional classes
- Responsive: mobile-first (`sm:`, `md:`, `lg:`, `xl:`)
- Dark mode: `class` strategy (`dark:` variant)
- PostCSS configured in `postcss.config.js` (Vite handles this automatically)

Avoid:
- Inline styles (except dynamic CSS variables like brand color)
- CSS modules
- Styled-components
- Emotion

### cn() utility
```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

## Backend

### Express.js
- Use `express.Router()` per module
- Async route handlers with error catching
- Use `express.json()` middleware
- CORS configured for subdomain patterns

### Prisma
- Schema in `packages/db/prisma/schema.prisma`
- Generate: `npx prisma generate`
- Migrate: `npx prisma migrate dev --name {name}`
- Studio: `npx prisma studio`
- Always use tenant-scoped client (never raw `prisma`)
- Use `$transaction` for multi-step operations

### Zod
- All schemas in `packages/types/`
- Export both schema and inferred type
- Use `.transform()` for data normalization
- Use `.refine()` for custom validation

Pattern:
```typescript
export const createServiceSchema = z.object({
  name: z.string().min(1).max(100),
  basePrice: z.number().int().positive(),
  baseDuration: z.number().int().min(5).max(480),
  categoryId: z.number().int().optional(),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
```

### bcryptjs
- Hash passwords on registration and password change
- Minimum 12 salt rounds
- Never store plain text passwords

### jsonwebtoken
- Access token: 15 minute expiry
- Refresh token: 7 day expiry
- Include in payload: `userId`, `companyId`, `branchId`
- Store refresh token in httpOnly cookie

### date-fns + date-fns-tz
- Use for all date manipulation
- `format()`, `addMinutes()`, `isWithinInterval()`
- `utcToZonedTime()` for display conversion
- `zonedTimeToUtc()` for storage conversion

### Redis (ioredis)
- Slot holds: `SET hold:{stylistId}:{isoTime} 1 EX 300`
- Rate limiting: sliding window counter
- Session data (optional)

### Resend
- Transactional emails (booking confirmations)
- React Email templates for HTML emails
- Free tier: 100 emails/day

## Monorepo

### Turborepo
- `turbo.json` defines build pipeline
- Tasks: `build`, `dev`, `lint`, `test`, `db:generate`, `db:migrate`
- Use `--filter` for targeted execution: `pnpm --filter @sloon/api dev`

### pnpm
- Workspace protocol: `"@sloon/db": "workspace:*"`
- Lock file: `pnpm-lock.yaml` (committed)
- Node version: 20+ (LTS)

## Testing

### Vitest
- Test runner for all packages
- Config in each package's `vitest.config.ts`
- Use `describe`, `it`, `expect`

### Testing Library
- `@testing-library/react` for component tests
- `@testing-library/user-event` for interaction simulation
