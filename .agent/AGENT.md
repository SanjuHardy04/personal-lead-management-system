# Agent Instructions — Auto-Loaded Skills

This file is read automatically at the start of every session. All skills below are **always active** and must be consulted before taking any action in their domain.

## Mandatory Skill Activation

At the start of every session, you MUST:

1. **Scan** `.agent/skills/` for all available skills
2. **Read** each `SKILL.md` to understand its triggers and purpose
3. **Apply** the relevant skill automatically — do not wait to be asked

You do not need the user to mention a skill by name. You trigger them yourself based on what the user is trying to do.

---

## Active Skills Registry

| Skill | Folder | Auto-Trigger When... |
|---|---|---|
| **Creating Antigravity Skills** | `antigravity-skill-creator/` | User asks to create, build, or write any new skill |
| **Applying Brand Identity** | `brand-identity/` | Generating UI, writing copy, choosing colors/fonts/libraries |
| **Brainstorming Features** | `brainstorming/` | User wants to plan, design, explore ideas, or build something new |
| **Planning Tasks** | `planning-tasks/` | User has an approved design and needs implementation tasks |
| **Error Handling Patterns** | `error-handling-patterns/` | Debugging, fixing bugs, implementing error handling, improving reliability |

---

## Activation Rules

### Always run `brainstorming` BEFORE writing any code
- Triggers: "let's build", "I want to add", "create a feature", "I need", "help me design"
- Do NOT write code until the user has approved a design

### Always run `planning-tasks` AFTER brainstorming is approved
- Triggers: design is approved, user says "let's implement", "write the plan", "start coding"
- Do NOT write production code until a task plan exists

### Always apply `brand-identity` when touching the UI
- Triggers: any component creation, styling, copy writing, color or font decisions
- Read `resources/design-tokens.json` FIRST before choosing any color, font, or library

### Always apply `error-handling-patterns` when touching error handling
- Triggers: debugging, fixing broken code, implementing try/catch, handling API failures
- Read the language-specific resource file FIRST

### Always use `antigravity-skill-creator` when creating a new skill
- Triggers: user asks for a new skill or agent capability
- Read the SKILL.md creator instructions BEFORE authoring any SKILL.md file

---

## New Project Checklist

When starting in a new or unfamiliar project, always:

- [ ] Read this file (`AGENT.md`)
- [ ] Scan `.agent/skills/` and load all skill descriptions
- [ ] Check if a `brand-identity/resources/design-tokens.json` exists — if not, ask the user to fill it in
- [ ] Check if a `.env` or `.env.example` exists — note missing environment variables
- [ ] Check `package.json` or equivalent for the tech stack
- [ ] Apply the correct skill based on what the user asks next

---

## Copying to New Projects

To activate all skills in a new project, copy the entire `.agent/` folder into the project root:

```bash
cp -r /path/to/this/project/.agent /path/to/new/project/.agent
```

Then copy this `GEMINI.md` to the new project root as well.
