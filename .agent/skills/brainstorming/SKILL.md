---
name: brainstorming-features
description: Guides the agent through collaborative design and ideation before any implementation. Use this skill whenever the user wants to plan a feature, explore an idea, create something new, or discuss requirements before writing code. Activates on keywords like "plan", "brainstorm", "design", "let's build", or "I want to add".
---

# Brainstorming

Help turn ideas into fully formed designs and specs through natural collaborative dialogue.

Start by understanding the current project context, then ask questions **one at a time** to refine the idea. Once you understand what you're building, present the design and get user approval.

> **HARD GATE:** Do NOT write any code, scaffold any project, or invoke any implementation action until you have presented a design and the user has explicitly approved it. This applies to EVERY request, no matter how simple.

## When to Use This Skill
- User wants to build a new feature or component
- User says "let's plan", "I want to add", "brainstorm", "design", or "help me think through"
- Before writing any code for a non-trivial change
- When requirements are unclear or not yet defined

## Workflow Checklist

Run these steps **in order**. Do not skip steps.

- [ ] **1. Explore project context** — check files, docs, recent commits, existing patterns
- [ ] **2. Ask clarifying questions** — one at a time; understand purpose, constraints, success criteria
- [ ] **3. Propose 2-3 approaches** — with trade-offs and your recommendation
- [ ] **4. Present design in sections** — get user approval after each section
- [ ] **5. Write design doc** — save to `docs/specs/YYYY-MM-DD-<topic>-design.md`
- [ ] **6. Spec self-review** — scan for placeholders, contradictions, ambiguity (fix inline)
- [ ] **7. User reviews written spec** — wait for approval before proceeding
- [ ] **8. Transition to planning** — invoke the `planning-tasks` skill

## Instructions

### Asking Questions
- Ask **one question at a time** — never a list of questions
- Prefer **multiple choice** questions when possible
- Focus on: purpose, constraints, success criteria, scale
- If the request spans multiple independent subsystems, flag it and help decompose before going deeper

### Proposing Approaches
- Always propose **2-3 distinct options** with trade-offs
- Lead with your recommended option and explain why
- Apply YAGNI ruthlessly — remove features that aren't needed yet

### Presenting the Design
- Scale section length to complexity (a few sentences for simple, up to ~300 words for nuanced)
- Cover: architecture, components, data flow, error handling, testing strategy
- Ask after each section: "Does this look right so far?"
- Be ready to revise any section if it doesn't make sense

### Writing the Spec
- Save to `docs/specs/YYYY-MM-DD-<topic>-design.md`
- After writing, perform a self-review:
  1. **Placeholder scan** — any TBD, TODO, vague requirements? Fix them.
  2. **Consistency check** — do any sections contradict each other?
  3. **Scope check** — is this focused enough for a single plan?
  4. **Ambiguity check** — can any requirement be read two ways? Pick one and make it explicit.

### After Spec Approval
Transition to the `planning-tasks` skill. Do NOT jump to implementation directly.

## Key Principles
- One question at a time
- Multiple choice preferred
- YAGNI ruthlessly
- Explore alternatives before settling
- Incremental validation — present and approve section by section
- Work in the existing codebase's style and patterns

## Resources
- Source methodology: [obra/superpowers brainstorming skill](https://github.com/obra/superpowers/tree/main/skills/brainstorming)
