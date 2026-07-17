# UI Rules

## Component Library
shadcn/ui — All base components must come from shadcn/ui.
Never build custom inputs, buttons, modals, dropdowns, tables from scratch.

## Theming

### Brand Customization
- Each company has a `primaryColor` stored in the database (hex)
- Public booking pages inject this as CSS variable: `--primary`
- Dashboard uses the SaloonFlow default theme
- Override Tailwind `primary` color via CSS variables

### Dark Mode
- Toggle stored in `localStorage` via Zustand `theme.store.ts`
- Apply `class="dark"` on `<html>` element
- All components must work in both light and dark mode
- Use Tailwind `dark:` variants for all color specifications

## Layout

### Dashboard Layout
- Collapsible sidebar (left) — 280px expanded, 64px collapsed
- Top header bar — user avatar, notifications bell, branch selector
- Main content area — max-width 1400px, centered
- Breadcrumb navigation below header

### Public Booking Layout
- Full-width, no sidebar
- Company logo + name in header
- Brand-colored accents
- Mobile-first responsive

## Forms

### Rules
- Labels above input fields (never inline)
- Required fields marked with red asterisk `*`
- Validation errors shown below the input (red text)
- Use shadcn/ui `Form` component with `react-hook-form` + Zod
- Submit button at bottom-right of form
- Cancel button at bottom-left
- Loading state: disable submit + show spinner

### Field Ordering
- Most important fields first
- Group related fields (e.g., first name + last name on same row)
- Use `Separator` between field groups

## Buttons

### Hierarchy
| Type | Usage | Style |
|------|-------|-------|
| Primary | Main action (Save, Create, Book) | Filled, brand color |
| Secondary | Alternate action (Cancel, Back) | Outlined |
| Destructive | Delete, Remove | Red filled |
| Ghost | Subtle actions (Edit inline, links) | Text only |

### Rules
- One primary button per form/modal
- Button text is action verb: "Save Employee", not "Submit"
- Minimum width 120px for primary actions
- Icon + text for important actions; icon-only for toolbar actions

## Tables

### Rules
- Use shadcn/ui `DataTable` pattern
- Sticky headers on scroll
- Row hover highlight
- Action column on the right (edit, delete icons)
- Pagination at bottom (10/25/50 per page)
- Search/filter bar above table
- Empty state: illustration + "No {items} found" message
- Loading state: skeleton rows

## Cards

### Rules
- 24px padding (p-6)
- Border radius: `rounded-lg` (8px)
- Subtle border: `border` (1px)
- Shadow: `shadow-sm` for elevation
- Hover: `hover:shadow-md` for interactive cards

## Spacing

### System
8px base unit:
- xs: 4px (gap-1)
- sm: 8px (gap-2)
- md: 16px (gap-4)
- lg: 24px (gap-6)
- xl: 32px (gap-8)
- 2xl: 48px (gap-12)

### Page Sections
- Section gap: 32px (space-y-8)
- Card gap in grid: 16px (gap-4)
- Form field gap: 16px (space-y-4)

## Typography

### Font
Inter (from Google Fonts) — loaded via `@fontsource/inter` package

### Scale
| Token | Size | Usage |
|-------|------|-------|
| h1 | 32px / 2rem | Page titles |
| h2 | 24px / 1.5rem | Section headings |
| h3 | 20px / 1.25rem | Card titles |
| h4 | 16px / 1rem | Subsection labels |
| body | 14px / 0.875rem | Default text |
| small | 12px / 0.75rem | Labels, captions, meta |

## Responsive Breakpoints

### Strategy: Mobile-first
- `sm`: 640px
- `md`: 768px (tablet)
- `lg`: 1024px (desktop)
- `xl`: 1280px (wide desktop)

### Rules
- Dashboard sidebar: hidden on mobile, collapsible on tablet+
- Tables: horizontal scroll on mobile
- Forms: single column on mobile, multi-column on desktop
- Card grids: 1 column mobile, 2 tablet, 3-4 desktop

## Modals / Dialogs

### Rules
- Use shadcn/ui `Dialog` component
- Max width: 480px (small), 640px (medium), 800px (large)
- Title + description in header
- Close button (X) in top-right
- Actions (Save/Cancel) in footer
- Backdrop click to dismiss (unless form has unsaved changes)

## Toast Notifications

### Rules
- Use shadcn/ui `Sonner` (toast library)
- Position: bottom-right
- Auto-dismiss: 4 seconds
- Types: success (green), error (red), info (blue), warning (yellow)
- Show after: create, update, delete, error

## Loading States
- Page: full skeleton layout (shimmer effect)
- Table: skeleton rows (3-5 rows)
- Button: spinner + disabled state
- Form submission: overlay with spinner
- Never show blank screens while loading

## Empty States
- Centered illustration (optional) + heading + description
- Primary CTA button: "Create your first {item}"
- Contextual: "No bookings for today" vs generic "No data"

## Animations
- Page transitions: fade-in (150ms)
- Modal: scale + fade (200ms)
- Sidebar collapse: width transition (200ms)
- Hover effects: 150ms ease
- Use Tailwind `transition-all duration-200` for consistency
