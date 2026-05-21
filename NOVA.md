# NOVA.md — nova-portfolio-2026

> Auto-generated project constitution. Last updated: 2026-05-21
> Edit this file to customize NOVA's behavior for this project.

## Project Overview

- **Name**: nova-portfolio-2026
- **Type**: fullstack
- **Language**: TypeScript
- **Framework**: Next.js
- **Package Manager**: npm
- **Source Directory**: app/

## Project Structure

```
nova-portfolio-2026/
├── app/
├── lib/
├── public/
├── package.json
├── tsconfig.json
├── next.config.js
```

## Rules

- Always use TypeScript with strict mode enabled
- Use proper types — avoid `any`. Use `unknown` with type guards
- Use Zod for runtime validation at boundaries
- Use App Router (`app/` directory) patterns
- Default to Server Components. Use "use client" only when needed
- Use Server Actions for mutations
- Use `npm` for package management — do not use other package managers
- Use relative imports within the project
- Follow existing code style and conventions
- Handle errors gracefully — never swallow exceptions silently

## Available Scripts

- `npm run dev` — `next dev`
- `npm run build` — `next build`
- `npm run start` — `next start`
- `npm run lint` — `next lint`

## Key Dependencies

`framer-motion`, `next`, `react`, `react-dom`, `sql.js`, `xlsx`, `zod`

## Notes

- This file is auto-maintained by NOVA. Manual edits are preserved.
- NOVA reads this file on startup and on every change (hot-reload).
- Add project-specific instructions below this line.
