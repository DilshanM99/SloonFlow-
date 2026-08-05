# UI Registry

## Components

### Status: Built

#### DataTable
- Path: `apps/web/src/components/ui/data-table.tsx`
- Used In: [Employees list page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/employees/index.tsx)
- Features: Flexible column auto-allocation, shimmer skeleton cells during loading states, pagination control buttons, and sorting indicators.

#### ConfirmDialog
- Path: `apps/web/src/components/ui/confirm-dialog.tsx`
- Used In: [Employees list page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/employees/index.tsx) (deactivation dialog), [Roles page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/roles/index.tsx) (deletion dialog & block alert dialog)
- Features: Glassmorphism design elements (`border-border`), rounded pill actions, configurable colors (`confirmVariant: 'danger' | 'primary'`), and toggleable Cancel trigger (`showCancel?: boolean`).

#### PageHeader
- Path: `apps/web/src/components/ui/page-header.tsx`
- Used In: [Employees list page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/employees/index.tsx), [Roles page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/roles/index.tsx)
- Features: Standardized titles, sub-headers descriptions, and slots for action nodes.

#### Modal
- Path: `apps/web/src/components/ui/modal.tsx`
- Used In: [Employees list page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/employees/index.tsx) (profile quick view), [Roles page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/roles/index.tsx) (permissions quick view)
- Features: Panel corners matching design system (`rounded-[var(--panel-radius)]`), dismissals on outside backdrop clicks, and optional `headerProfile` node mappings for premium card style headers.

#### Drawer
- Path: `apps/web/src/components/ui/drawer.tsx`
- Used In: [Employees list page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/employees/index.tsx) (creation form), [Roles page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/roles/index.tsx) (role creator form)
- Features: Frosted backdrop glass, slide-over translation animations, and flexible sizing constraints.

#### Tooltip
- Path: `apps/web/src/components/ui/tooltip.tsx`
- Used In: DataTable row actions, Role card View and Edit action triggers
- Features: Dynamic coordinates checks (`getBoundingClientRect()`) wrapping items near screen boundary margins (80px), and clean conditional DOM element mounting.

#### CategoryForm
- Path: `apps/web/src/components/forms/category-form.tsx`
- Used In: [Services page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/services/index.tsx) (create/edit category drawer)
- Features: react-hook-form + Zod validation, category name, description, and sort order controls.

#### ServiceForm
- Path: `apps/web/src/components/forms/service-form.tsx`
- Used In: [Services page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/services/index.tsx) (create/edit service drawer)
- Features: Automatic decimal-to-cents price conversion, category selector, optional promotional rate field, duration and buffer time inputs, and active status toggle.

#### StylistOverrideForm
- Path: `apps/web/src/components/forms/stylist-override-form.tsx`
- Used In: [Services page](file:///c:/Projects/SloonFlow/apps/web/src/routes/dashboard/services/index.tsx) (stylist assignment modal)
- Features: Active employee selector, custom price and duration overrides table, inline edit/remove handlers.

---

## Planned Components

### Layout Components

#### DashboardLayout
- Path: `apps/web/src/layouts/dashboard-layout.tsx`
- Used In: All dashboard pages
- Features: Collapsible sidebar, top header, breadcrumbs, theme provider

#### PublicBookingLayout
- Path: `apps/web/src/layouts/booking-layout.tsx`
- Used In: Public booking pages
- Features: Company branding, dynamic primary color, minimal header

#### EmbedLayout
- Path: `apps/web/src/layouts/embed-layout.tsx`
- Used In: Embeddable widget
- Features: Frameless, minimal, brand-colored

### Dashboard Components

#### Sidebar
- Path: `apps/web/src/components/dashboard/sidebar.tsx`
- Used In: DashboardLayout
- Features: Collapsible, navigation links, active state, user avatar

#### HeaderBar
- Path: `apps/web/src/components/dashboard/header-bar.tsx`
- Used In: DashboardLayout
- Features: Branch selector, notification bell, user menu

#### NotificationBell
- Path: `apps/web/src/components/dashboard/notification-bell.tsx`
- Used In: HeaderBar
- Features: Unread count badge, dropdown list, mark as read

#### StatCard
- Path: `apps/web/src/components/dashboard/stat-card.tsx`
- Used In: Dashboard overview page
- Features: Icon, title, value, trend indicator

### Form Components

#### EmployeeForm
- Path: `apps/web/src/components/forms/employee-form.tsx`
- Used In: Create Employee, Edit Employee
- Features: react-hook-form + Zod, branch selector, role assignment

#### ServiceForm
- Path: `apps/web/src/components/forms/service-form.tsx`
- Used In: Create Service, Edit Service
- Features: Category selector, price (cents), duration, buffer time

#### ShiftGrid
- Path: `apps/web/src/components/forms/shift-grid.tsx`
- Used In: Shift Management page
- Features: Weekly grid view, drag-to-create, click-to-edit

### Booking Components

#### BookingWizard
- Path: `apps/web/src/components/booking/booking-wizard.tsx`
- Used In: Public booking page, Staff booking modal
- Features: Multi-step (service → stylist → time → confirm)

#### TimeSlotPicker
- Path: `apps/web/src/components/booking/time-slot-picker.tsx`
- Used In: BookingWizard
- Features: Available slots, cluster-scored ordering, loading skeletons

#### StylistCard
- Path: `apps/web/src/components/booking/stylist-card.tsx`
- Used In: BookingWizard
- Features: Avatar, name, specialties, "Any Available" option

#### BookingCalendar
- Path: `apps/web/src/components/booking/booking-calendar.tsx`
- Used In: Dashboard bookings page
- Features: Day/week/month view, color-coded by status

### Shared Components (shadcn/ui base)

#### DataTable
- Path: `apps/web/src/components/ui/data-table.tsx`
- Used In: Employees, Services, Bookings, Roles, Shifts
- Features: Sorting, filtering, pagination, column visibility

#### ConfirmDialog
- Path: `apps/web/src/components/ui/confirm-dialog.tsx`
- Used In: All delete/cancel actions
- Features: Destructive action confirmation, customizable title/description

#### EmptyState
- Path: `apps/web/src/components/ui/empty-state.tsx`
- Used In: All list pages when no data
- Features: Icon, heading, description, CTA button

#### PageHeader
- Path: `apps/web/src/components/ui/page-header.tsx`
- Used In: All pages
- Features: Title, description, action buttons (top-right)
