# /recover — Context Recovery

Use this command when the AI agent has lost context or is confused about project state.

## Purpose
Restore full project context by reading documentation and analyzing current codebase state.

## Instructions

Read the following files in order:

1. `.ai/architecture.md` — System structure
2. `.ai/project-overview.md` — Product context
3. `.ai/progress-tracker.md` — Latest progress entries
4. `.ai/build-plan.md` — Master task list with completion status
5. `.ai/decision-log.md` — Past decisions that must be respected

Then analyze the current codebase:

1. Check which packages/apps exist in the monorepo
2. Check the Prisma schema for current models
3. Check `apps/api/src/modules/` for implemented backend modules
4. Check `apps/web/src/app/` for implemented frontend pages
5. Check test coverage

## Output

Generate a recovery report:

```
## Recovery Report

### Current State
- Phase: [current phase from build-plan]
- Sprint: [current sprint]
- Status: [overall status]

### Completed Work
- List of completed features/modules with file paths

### In Progress
- List of partially completed features

### Pending Work
- Next tasks from build-plan.md

### Blockers
- Any identified blockers or issues

### Key Decisions to Remember
- Critical decisions from decision-log.md

### Recommended Next Task
- The single most important next step
- Why this task should be prioritized
```

## Rules
- Read actual file system, not just documentation
- Flag discrepancies between docs and actual code
- Prioritize getting the agent back on track quickly
- Do NOT create any code
