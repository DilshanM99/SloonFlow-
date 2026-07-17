# Design Tokens

## Colors

### Brand (SaloonFlow Default)
```css
--primary: #6C5CE7;           /* Purple — main CTA, active states */
--primary-foreground: #FFFFFF;
--primary-hover: #5A4BD1;
--primary-light: #6C5CE720;   /* 12% opacity for backgrounds */
```

### Neutral
```css
--background: #FFFFFF;
--foreground: #0F172A;
--muted: #F1F5F9;
--muted-foreground: #64748B;
--border: #E2E8F0;
--input: #E2E8F0;
--ring: #6C5CE7;
```

### Dark Mode
```css
--background: #0F172A;
--foreground: #F8FAFC;
--muted: #1E293B;
--muted-foreground: #94A3B8;
--border: #334155;
--input: #334155;
```

### Semantic
```css
--success: #10B981;           /* Green — confirmed, active */
--success-light: #10B98120;
--warning: #F59E0B;           /* Amber — pending, attention */
--warning-light: #F59E0B20;
--destructive: #EF4444;       /* Red — delete, cancel, error */
--destructive-light: #EF444420;
--info: #3B82F6;              /* Blue — information, links */
--info-light: #3B82F620;
```

### Booking Status Colors
```css
--status-confirmed: #10B981;
--status-completed: #6C5CE7;
--status-cancelled: #EF4444;
--status-no-show: #F59E0B;
--status-held: #3B82F6;
```

## Border Radius
```css
--radius-sm: 4px;             /* Small elements (badges, chips) */
--radius-md: 6px;             /* Inputs, buttons */
--radius-lg: 8px;             /* Cards, dialogs */
--radius-xl: 12px;            /* Large containers */
--radius-full: 9999px;        /* Avatars, pills */
```

Tailwind mapping:
- `rounded-sm` → 4px
- `rounded-md` → 6px (shadcn default)
- `rounded-lg` → 8px
- `rounded-xl` → 12px
- `rounded-full` → pill

## Spacing
Base unit: 4px

| Token | Value | Tailwind |
|-------|-------|----------|
| xs | 4px | `p-1`, `gap-1` |
| sm | 8px | `p-2`, `gap-2` |
| md | 16px | `p-4`, `gap-4` |
| lg | 24px | `p-6`, `gap-6` |
| xl | 32px | `p-8`, `gap-8` |
| 2xl | 48px | `p-12`, `gap-12` |

## Typography

### Font Family
```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### Font Sizes
| Token | Size | Line Height | Weight | Tailwind |
|-------|------|-------------|--------|----------|
| h1 | 32px | 40px | 700 (bold) | `text-3xl font-bold` |
| h2 | 24px | 32px | 600 (semibold) | `text-2xl font-semibold` |
| h3 | 20px | 28px | 600 (semibold) | `text-xl font-semibold` |
| h4 | 16px | 24px | 500 (medium) | `text-base font-medium` |
| body | 14px | 20px | 400 (regular) | `text-sm` |
| small | 12px | 16px | 400 (regular) | `text-xs` |
| caption | 11px | 14px | 500 (medium) | `text-[11px] font-medium` |

## Shadows
```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.07);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
```

## Z-Index Scale
| Token | Value | Usage |
|-------|-------|-------|
| dropdown | 50 | Dropdown menus |
| sticky | 100 | Sticky headers, sidebar |
| modal-backdrop | 200 | Modal overlay |
| modal | 300 | Modal content |
| toast | 400 | Toast notifications |
| tooltip | 500 | Tooltips |

## Transitions
```css
--transition-fast: 150ms ease;
--transition-normal: 200ms ease;
--transition-slow: 300ms ease;
```

Tailwind: `transition-all duration-150`, `duration-200`, `duration-300`

## Grid
- Dashboard content max-width: 1400px
- Card grid columns: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`
- Form columns: `grid-cols-1 md:grid-cols-2`
- Sidebar width: 280px (expanded), 64px (collapsed)
