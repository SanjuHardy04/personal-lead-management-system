---
name: creating-antigravity-skills
description: Guides the agent in creating high-quality, well-structured Skills for the Antigravity agent environment. Use this skill whenever the user asks to create, build, generate, or write a new skill, agent skill, or .agent/skills directory. References this skill before authoring any SKILL.md file.
---

# Antigravity Skill Creator

## When to Use This Skill
- User asks to "create a skill", "build a skill", or "write a skill"
- User asks to generate a new `.agent/skills/` entry
- Before authoring any `SKILL.md` file — always read this first

## Skill Folder Structure

Every skill must follow this hierarchy:

```
<skill-name>/
├── SKILL.md          # Required: Main logic and instructions
├── scripts/          # Optional: Helper scripts
├── examples/         # Optional: Reference implementations
└── resources/        # Optional: Templates or assets
```

## YAML Frontmatter Rules

The `SKILL.md` must start with valid YAML frontmatter:

| Field | Rules |
|---|---|
| `name` | Gerund form (e.g. `testing-code`). Max 64 chars. Lowercase, hyphens, numbers only. No "claude" or "anthropic". |
| `description` | Third-person. Include specific trigger keywords. Max 1024 chars. |

**Good example:**
```yaml
---
name: generating-pdf-reports
description: Generates formatted PDF reports from structured data. Use when the user mentions PDF export, report generation, or document output.
---
```

## Writing Principles

- **Be concise**: Assume the agent is smart. Skip basic explanations.
- **Progressive disclosure**: Keep `SKILL.md` under 500 lines. Link to secondary files if needed (one level deep only).
- **Paths**: Always use `/` forward slashes, never `\`.
- **Degrees of freedom**:
  - Bullet points → high-freedom tasks (heuristics, judgment calls)
  - Code blocks → medium-freedom (templates, patterns)
  - Specific bash commands → low-freedom (fragile, exact operations)

## Workflow Checklist for Creating a Skill

- [ ] Identify the skill's purpose and triggers
- [ ] Choose a gerund-form name (e.g. `deploying-apps`, `reviewing-code`)
- [ ] Write the `description` in third person with trigger keywords
- [ ] Write `SKILL.md` body: When to use, Workflow, Instructions, Resources
- [ ] Add `scripts/`, `examples/`, or `resources/` only if needed
- [ ] Keep SKILL.md under 500 lines
- [ ] Verify all paths use forward slashes

## Output Template

When creating a skill, produce output in this format:

```
### [Folder Name]
Path: .agent/skills/[skill-name]/

### SKILL.md
---
name: [gerund-name]
description: [3rd-person description with trigger keywords]
---

# [Skill Title]

## When to Use This Skill
- [Trigger 1]
- [Trigger 2]

## Workflow
[Checklist or step-by-step guide]

## Instructions
[Specific logic, code snippets, or rules]

## Resources
- [Link to scripts/ or resources/ if applicable]
```

## Error Handling

- If a script is included in `scripts/`, instruct the agent to run it with `--help` if behavior is unclear.
- Validate config files or prerequisites **before** making changes (Plan → Validate → Execute pattern).
- Scripts should be self-contained "black boxes" with clear inputs/outputs.

## Resources
- See the [Antigravity Skills documentation](../README.md) if available in the project.
