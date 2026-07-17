# /review — Pre-Commit Quality Check

Use this command BEFORE committing code.

## Purpose
Perform a comprehensive quality review of all modified files against project standards.

## Instructions

Review all modified/created files and check against:

### 1. Architecture Compliance (`.ai/architecture.md`)
- [ ] Module boundaries respected (no cross-module imports)
- [ ] Dependency rules followed (feature → shared → core)
- [ ] Tenant scoping applied (all queries use tenant-scoped Prisma)
- [ ] Audit fields present on new models (createdAt, updatedAt, createdBy, updatedBy)
- [ ] Middleware pipeline followed (auth → tenant → audit → permission → controller)

### 2. Coding Standards (`.ai/code-standards.md`)
- [ ] No `any` types
- [ ] Correct naming conventions (files, variables, functions)
- [ ] Thin controllers, fat services
- [ ] Prices stored in cents (integer)
- [ ] Dates stored in UTC
- [ ] Early returns used (no deep nesting)
- [ ] Error handling with typed AppError
- [ ] Zod validation in middleware (not controller/service)

### 3. Duplicate Detection
- [ ] No duplicate services or utilities
- [ ] No reimplementation of existing components (check `ui-registry.md`)
- [ ] No duplicate API endpoints or routes
- [ ] Shared logic extracted to `@sloon/types` or `@sloon/ui`

### 4. Security
- [ ] No tenant data leakage (all queries scoped by companyId)
- [ ] No password exposure in API responses
- [ ] JWT validated on all authenticated endpoints
- [ ] Permissions checked on protected endpoints
- [ ] Input validated with Zod schemas
- [ ] SQL injection prevention (no raw string interpolation)

### 5. Performance
- [ ] Database queries use indexes (check schema for @@index)
- [ ] No N+1 query patterns (use Prisma `include` wisely)
- [ ] Large lists paginated
- [ ] No blocking operations in API handlers

### 6. UI Consistency (`.ai/ui-rules.md`)
- [ ] shadcn/ui components used (no custom primitives)
- [ ] Tailwind classes follow design tokens (`.ai/ui-tokens.md`)
- [ ] Loading states implemented (skeleton/spinner)
- [ ] Empty states implemented
- [ ] Error states handled
- [ ] Toast notifications on actions
- [ ] Dark mode classes present (`dark:` variants)
- [ ] Responsive design (mobile-first)

### 7. Accessibility
- [ ] Form labels present
- [ ] Alt text on images
- [ ] Keyboard navigation works
- [ ] Focus management in modals
- [ ] ARIA attributes where needed

## Output
Generate a structured report:
```
## Review Report

### ✅ Passes
- List of checks that pass

### ⚠️ Warnings
- Non-critical issues that should be addressed

### ❌ Failures
- Critical issues that MUST be fixed before commit

### 📝 Suggestions
- Optional improvements for code quality
```

## Rules
- Be strict — flag ALL violations
- Reference specific files and line numbers
- Suggest fixes for each failure
- Do NOT auto-fix; only report
