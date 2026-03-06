# Coding Conventions

**Analysis Date:** 2026-03-05

## Naming Patterns

**Files:**
- Angular CLI defaults with lowercase names and dotted suffixes (`app.config.ts`, `app.routes.ts`).
- Unit test files use `*.spec.ts` suffix (`src/app/app.spec.ts`).
- Styles use `.scss` extension.

**Functions:**
- camelCase for function/constant names (`bootstrapApplication`, `provideRouter`).
- Async handlers use promises with `.then/.catch` in bootstrap/server scaffolding.
- Route/server handlers currently anonymous callbacks in `src/server.ts`.

**Variables:**
- camelCase (`appConfig`, `serverConfig`, `browserDistFolder`).
- Constants declared with `const` by default.
- No underscore private prefix pattern observed.

**Types:**
- PascalCase types and classes (`ApplicationConfig`, `ServerRoute`, `App`).
- Angular decorators + exported class pattern for components.

## Code Style

**Formatting:**
- Prettier config in `package.json` with `printWidth: 100` and `singleQuote: true`.
- Semicolons are present throughout scaffold.
- 2-space indentation in most files.

**Linting:**
- No dedicated lint script configured yet.
- Type strictness enforced via `tsconfig.json` and Angular compiler strict options.

## Import Organization

**Order:**
1. Angular/external packages.
2. Local relative imports.
3. Type imports are mixed inline (no strict separate block yet).

**Grouping:**
- Single blank line commonly separates external and local imports.
- Alphabetical order is not strictly enforced in scaffold.

**Path Aliases:**
- No custom TS path aliases configured.
- Relative imports (`./app/app.config`) are used.

## Error Handling

**Patterns:**
- Bootstrap catches and logs startup errors in `src/main.ts`.
- SSR request chain passes errors to Express middleware via `.catch(next)`.
- No custom error classes yet.

## Logging

**Framework:**
- Console logging only (`console.log`, `console.error`).

**Patterns:**
- Startup message in SSR server boot path.
- No structured logs or log levels implemented.

## Comments

**When to Comment:**
- Scaffold includes explanatory block comments in `src/server.ts`.
- Comments are descriptive around SSR behavior and optional API extension points.

**JSDoc/TSDoc:**
- Not used for app APIs yet.

**TODO Comments:**
- No TODO convention found in current files.

## Function Design

**Size:**
- Small bootstrap/config functions.
- SSR file uses short middleware callbacks.

**Parameters:**
- Narrow signatures and strong type imports.

**Return Values:**
- Explicit return from bootstrap function in `main.server.ts`.

## Module Design

**Exports:**
- Named exports preferred (`appConfig`, `config`, `routes`, `serverRoutes`).
- Component class exported directly.

**Barrel Files:**
- No barrel (`index.ts`) pattern in use yet.

---
*Convention analysis: 2026-03-05*
*Update when patterns change*
