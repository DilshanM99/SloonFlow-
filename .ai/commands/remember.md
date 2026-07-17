# /remember — Update Project Memory

Use this command AFTER completing a feature or significant piece of work.

## Purpose
Update project documentation to reflect completed work, new patterns, and reusable components.

## Instructions

Analyze the work that was just completed, then update the following files:

### 1. Update `progress-tracker.md`
Add a new dated entry:
```markdown
## YYYY-MM-DD

### Completed
- What was built (with file paths)

### In Progress
- What's partially done

### Issues
- Any blockers or technical debt created

### Decisions Made
- Any new decisions (add to decision-log.md too)
```

### 2. Update `build-plan.md`
- Mark completed tasks with `[x]`
- Mark in-progress tasks with `[/]`
- Add any new discovered tasks

### 3. Update `ui-registry.md`
For every NEW UI component created:
```markdown
#### ComponentName
- Path: `apps/web/src/components/{path}/component-name.tsx`
- Used In: [list of pages/components that use it]
- Features: [key features and props]
```

### 4. Update `api-contracts.md` (if API changed)
- Add new endpoints with request/response examples
- Update modified endpoints

### 5. Update `architecture.md` (if structure changed)
- New modules added
- Dependency changes
- Pattern changes

### 6. Update `decision-log.md` (if decisions were made)
Add new entry:
```markdown
## DEC-XXX: [Decision Title]
**Date:** YYYY-MM-DD
**Decision:** [What was decided]
**Alternatives Considered:** [Other options]
**Rationale:** [Why this choice]
**Impact:** [What this affects]
```

## Output

Provide a summary of all documentation updates made:
```
## Memory Update Summary

### Files Updated
- progress-tracker.md: Added entry for [date]
- build-plan.md: Marked [N] tasks complete
- ui-registry.md: Added [N] new components
- decision-log.md: Added DEC-XXX

### New Patterns Recorded
- [Any new patterns worth noting]

### Technical Debt Noted
- [Any shortcuts or debt to track]

### Reusable Components Added
- [Components that can be reused in future features]
```

## Rules
- Be thorough — capture everything that changed
- Record technical debt honestly
- Update ALL affected documentation files
- Use consistent formatting with existing entries
