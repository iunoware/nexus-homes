<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project overview

Nexus Homes is a premium, cinematic real estate website.

Technology:

- Next.js App Router
- TypeScript
- Tailwind CSS v4

Main pages:

- Home
- About Us
- Properties
- Contact Us

The website will feature high-end visual design, scroll-driven storytelling and carefully crafted interactions.

## Mandatory development rules

These rules apply to every development task.

### Code simplicity

- Always choose the simplest implementation that satisfies the requirements.
- Keep code clean, readable and maintainable.
- Do not overengineer solutions.
- Do not introduce unnecessary abstractions, wrappers, utilities, hooks, providers or design patterns.
- Do not create reusable components prematurely.
- Avoid unnecessary state, effects and context.
- Prefer straightforward React and TypeScript.
- Do not create additional files or components unless required by the approved task.
- Avoid unnecessary comments and boilerplate.
- Do not duplicate logic unnecessarily.

### Dependency restrictions

- Never install, update or remove dependencies without explicit user approval.
- Never modify package.json or package-lock.json without explicit user approval.
- Do not introduce Motion, Framer Motion, React Spring, UI libraries, icon libraries, state management libraries or other third-party packages without approval.
- Prefer native CSS, Tailwind CSS, JavaScript and existing dependencies.
- GSAP, ScrollTrigger and Lenis are planned technologies, but their installation requires separate explicit approval.
- A skill recommending a dependency does not constitute permission to install it.

### Scope restrictions

- Implement only the explicitly requested task.
- Do not implement additional features.
- Do not modify unrelated files.
- Do not perform unsolicited refactoring.
- Do not change approved design decisions.
- Do not change the approved folder structure.
- Do not automatically proceed to the next task.
- Ask for clarification when requirements are unclear.
- If a task requires changes outside the approved scope, explain why and request permission first.

### Next.js conventions

- Follow the existing Next.js App Router conventions.
- Use Server Components by default.
- Use Client Components only when browser APIs, interactivity or animations require them.
- Do not add "use client" unnecessarily.
- Follow the installed Next.js documentation as instructed by the existing AGENTS.md.
- Use the existing TypeScript configuration.
- Do not introduce unnecessary configuration files.

### Styling conventions

- Use Tailwind CSS v4 and native CSS.
- Use centralized design tokens defined in globals.css.
- Do not introduce a Tailwind configuration file unless explicitly required and approved.
- Do not introduce CSS-in-JS libraries.
- Follow approved colour, typography, spacing and motion guidelines.
- Do not introduce arbitrary design values when an appropriate design token already exists.
- Ensure responsive layouts and accessible interactions.
- Avoid generic template-style UI.
- Prefer purposeful visual design over unnecessary decoration.
- Read DESIGN.md before implementing or modifying any frontend UI.
- Treat DESIGN.md as the source of truth for approved visual design decisions.

### Animation conventions

- Use CSS transitions for simple interactions.
- Use CSS animations when sufficient.
- Use approved animation libraries only when the interaction genuinely requires them.
- Do not use GSAP for simple hover effects that CSS can handle.
- Avoid unnecessary animation wrappers and abstraction layers.
- Clean up animations and event listeners appropriately.
- Respect prefers-reduced-motion.
- Prioritize smooth performance, accessibility and usability.

### Approved folder structure

- app/components/ contains homepage-specific components.
- app/about/(components)/ contains About Us page-specific components.
- app/properties/(components)/ contains Properties page-specific components.
- app/contact/(components)/ contains Contact Us page-specific components.
- components/ui/ contains approved globally reusable UI components.
- components/layout/ contains approved shared layout components.
- components/animations/ contains approved shared animation components.
- lib/ contains genuinely required shared utilities.
- public/images/ contains image assets.
- public/videos/ contains video assets.
- public/logos/ contains brand assets.

Do not create these folders or placeholder components until required by an approved implementation task.

### Skill usage

- Use installed skills when explicitly requested or relevant to the approved task.
- Planned design skills include Impeccable, Emil Kowalski and Leonxlnx.
- Skill recommendations must respect the project development rules.
- Do not allow a skill to introduce unnecessary dependencies, components, files or complexity.
- Do not install skills without user approval.

### Development workflow

1. Understand the requested task.
2. Inspect the relevant existing files.
3. Ask for clarification if necessary.
4. Implement only the approved scope.
5. Keep changes minimal.
6. Perform appropriate verification.
7. Report the files changed, implementation summary and verification results.
8. Mention any limitations or unresolved issues.
9. Wait for the next instruction.

- Refer to PLAN.md for project architecture and development progress.
- PLAN.md is a roadmap, not permission to implement pending tasks.
- Update task completion status only after user approval.

The primary principle of this project is:

Sophisticated visual experiences with simple, maintainable code.
