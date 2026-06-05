---
name: planning-tasks
description: Creates detailed, bite-sized implementation plans from a validated spec or design document. Use this skill whenever the user has an approved design and is ready to plan the work, or says "write a plan", "create tasks", "break this down", or "plan the implementation". Always run after brainstorming-features, before writing any code.
---

# Planning Tasks

Write comprehensive implementation plans that assume the implementer has **zero context** about the codebase and may have questionable taste. Document everything: which files to touch, exact code, test commands, and expected output. DRY. YAGNI. TDD. Frequent commits.

## When to Use This Skill
- A spec or design document has been approved
- User says "write a plan", "break this into tasks", "plan the implementation"
- After the `brainstorming-features` skill completes
- Before writing any production code

## Workflow Checklist

- [ ] **1. Announce** — "I'm using the planning-tasks skill to create the implementation plan."
- [ ] **2. Scope check** — if spec covers multiple independent subsystems, suggest breaking into separate plans
- [ ] **3. Map file structure** — list every file to create/modify and its responsibility
- [ ] **4. Write bite-sized tasks** — 2-5 minutes per step, TDD order
- [ ] **5. Self-review the plan** — spec coverage, placeholder scan, type consistency
- [ ] **6. Save the plan** — to `docs/plans/YYYY-MM-DD-<feature-name>.md`
- [ ] **7. Offer execution choice** — subagent-driven or inline execution

## Instructions

### File Structure (Do First)
Before writing tasks, map all files:
- Which files are **created** (with full path)
- Which files are **modified** (with line range if possible)
- Which files are **test files**

Each file must have one clear responsibility. Prefer smaller, focused files. Files that change together live together.

### Task Granularity
Every task is **one atomic action (2-5 minutes)**. Example breakdown:

```
- [ ] Write the failing test
- [ ] Run it to confirm it fails (show expected error)
- [ ] Write minimal implementation code
- [ ] Run tests to confirm they pass
- [ ] Commit
```

Never combine these into one step.

### Plan Document Format
Every plan MUST start with this header:

```markdown
# [Feature Name] Implementation Plan

> **For agentic workers:** Implement this plan task-by-task using the executing-plans or subagent workflow.

**Goal:** [One sentence]
**Architecture:** [2-3 sentences]
**Tech Stack:** [Key technologies]

---
```

### Task Block Format
````markdown
### Task N: [Component Name]

**Files:**
- Create: `exact/path/to/file.ts`
- Modify: `exact/path/to/existing.ts`
- Test: `tests/exact/path/to/test.ts`

- [ ] **Step 1: Write the failing test**
```typescript
test('specific behavior', () => {
  const result = myFunction(input)
  expect(result).toEqual(expected)
})
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npm test -- tests/path/test.ts`
Expected: FAIL with "myFunction is not defined"

- [ ] **Step 3: Write minimal implementation**
```typescript
export function myFunction(input: string): string {
  return expected
}
```

- [ ] **Step 4: Verify tests pass**
Run: `npm test -- tests/path/test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add tests/path/test.ts src/path/file.ts
git commit -m "feat: add specific feature"
```
````

### No Placeholders Rule
Never write these — they are **plan failures**:
- "TBD", "TODO", "implement later", "handle edge cases"
- "Add appropriate error handling" (without showing the code)
- "Write tests for the above" (without showing the test code)
- "Similar to Task N" (repeat the code — tasks may be read out of order)

### Self-Review (Run Before Saving)
1. **Spec coverage** — can every requirement be traced to a task?
2. **Placeholder scan** — any TBD/TODO/vague steps? Fix inline.
3. **Type consistency** — do function names, types, method signatures match across tasks?

Fix issues inline. No need to re-review after fixing.

### After Saving
Offer the user a choice:

> "Plan saved to `docs/plans/<filename>.md`. Two execution options:
> 1. **Subagent-Driven** — fresh agent per task, reviewed between tasks (recommended)
> 2. **Inline** — execute tasks in this session with checkpoints
>
> Which approach?"

## Key Principles
- Exact file paths always
- Complete code in every step — no partial snippets
- Exact commands with expected output
- DRY, YAGNI, TDD, frequent commits
- One atomic action per step

## Resources
- Source methodology: [obra/superpowers writing-plans skill](https://github.com/obra/superpowers/tree/main/skills/writing-plans)
