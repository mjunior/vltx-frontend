# Architecture

**Analysis Date:** 2026-03-05

## Pattern Overview

**Overall:** Angular SPA + SSR Node host (single frontend application).

**Key Characteristics:**
- Standalone Angular component bootstrap (`src/main.ts`).
- Optional SSR rendering path through Express (`src/server.ts`).
- Route definitions split between client and server route config files.

## Layers

**Presentation Layer:**
- Purpose: Render UI components and templates.
- Contains: `App` standalone component (`src/app/app.ts`, `src/app/app.html`, `src/app/app.scss`).
- Depends on: Angular core APIs, router outlet.
- Used by: Browser and SSR bootstrap entry points.

**Application Configuration Layer:**
- Purpose: Compose providers and runtime behavior.
- Contains: `src/app/app.config.ts` and `src/app/app.config.server.ts`.
- Depends on: Angular provider APIs and SSR helpers.
- Used by: `src/main.ts` and `src/main.server.ts`.

**Routing Layer:**
- Purpose: Define navigation/rendering behavior.
- Contains: `src/app/app.routes.ts` and `src/app/app.routes.server.ts`.
- Depends on: Angular router + SSR render modes.
- Used by: app config provider composition.

**Server Host Layer:**
- Purpose: Serve static assets and SSR responses.
- Contains: Express host and AngularNodeAppEngine in `src/server.ts`.
- Depends on: `@angular/ssr/node`, Express, Node path APIs.
- Used by: Node runtime command `serve:ssr:marketplace-frontend`.

## Data Flow

**Browser Flow:**
1. Browser loads `src/index.html` and JS bundle.
2. `src/main.ts` bootstraps Angular app with `appConfig`.
3. Router evaluates client routes from `src/app/app.routes.ts`.
4. Components render in `RouterOutlet`.

**SSR Flow:**
1. Node starts Express app in `src/server.ts`.
2. Static assets are served from `dist/.../browser`.
3. Non-static requests are passed to `AngularNodeAppEngine`.
4. Angular renders response using server config and server routes.

**State Management:**
- Local component state via Angular signals (`title` in `App`).
- No global store, backend state, or persistence layer yet.

## Key Abstractions

**Standalone Component:**
- Purpose: UI building block without NgModule.
- Examples: `App` component in `src/app/app.ts`.
- Pattern: `@Component` with `imports` array.

**ApplicationConfig:**
- Purpose: Central provider registration.
- Examples: `appConfig` and merged server `config`.
- Pattern: provider arrays and composition (`mergeApplicationConfig`).

**ServerRoute:**
- Purpose: Define SSR render mode by path.
- Examples: wildcard route in `src/app/app.routes.server.ts`.
- Pattern: route objects with `renderMode`.

## Entry Points

**Client Entry:**
- Location: `src/main.ts`.
- Triggers: Browser app startup.
- Responsibilities: Bootstrap app and catch bootstrap errors.

**Server Entry:**
- Location: `src/server.ts` and `src/main.server.ts`.
- Triggers: Node process execution / Angular SSR pipeline.
- Responsibilities: Host static files and render app on server.

## Error Handling

**Strategy:**
- Minimal default handling from scaffold.
- Bootstrap errors logged to console in browser bootstrap path.
- SSR request handler delegates errors to Express `next`.

## Cross-Cutting Concerns

**Logging:**
- Console-based logging only.

**Validation:**
- Compile-time strict TypeScript and strict Angular template checks.

**Authentication:**
- Not implemented yet.

---
*Architecture analysis: 2026-03-05*
*Update when major patterns change*
