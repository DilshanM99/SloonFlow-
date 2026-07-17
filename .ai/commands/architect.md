# /architect — Feature Planning

Use this command BEFORE building any new feature.

## Purpose
Analyze existing architecture, identify affected modules, detect reusable components, and create an implementation plan — BEFORE writing any code.

## Instructions

Read the following files:

1. `.ai/architecture.md` — Module boundaries and dependency rules
2. `.ai/project-overview.md` — Product context and domain challenges
3. `.ai/code-standards.md` — Naming and pattern requirements
4. `.ai/ui-rules.md` — UI component standards
5. `.ai/ui-registry.md` — Existing reusable components
6. `.ai/build-plan.md` — Current phase and task context
7. `.ai/api-contracts.md` — Existing API contracts
8. `.ai/decision-log.md` — Past architectural decisions

Then, for the requested feature:

### Step 1: Analyze Existing Architecture
- Which modules are affected?
- Which existing services/components can be reused?
- Does this feature touch the booking engine, tenant isolation, or auth?

### Step 2: Identify Dependencies
- What API endpoints are needed (new or existing)?
- What Prisma models are affected?
- What Zod schemas need to be created/updated?
- What UI components already exist in the registry?

### Step 3: Detect Reuse Opportunities
- Are there existing components in `ui-registry.md` that match?
- Can existing services be extended instead of creating new ones?
- Is there a pattern from another module that should be followed?

### Step 4: Create Implementation Plan
Generate a structured plan:
```
## Feature: [Name]

### Backend Changes
- [ ] Schema changes (if any)
- [ ] New/modified API endpoints
- [ ] New/modified services
- [ ] Validation schemas

### Frontend Changes
- [ ] New pages/routes
- [ ] New components
- [ ] Store updates (Zustand)
- [ ] Reused components

### Risks
- Data migration needed?
- Breaking changes to existing API?
- Performance implications?
- Tenant isolation impact?

### Estimated Files
List all files that will be created or modified.
```

### Step 5: List Risks
- Architecture violations
- Duplicate implementations
- Missing tenant scoping
- Performance bottlenecks
- Breaking changes

## Rules
- Do NOT write any implementation code
- Only output the analysis and plan
- Flag if the feature conflicts with existing decisions in `decision-log.md`
- Flag if the feature requires changes not covered in the current phase
