# Technology Stack

**Analysis Date:** 2026-03-05

## Languages

**Primary:**
- TypeScript 5.9.x - Application source code in `src/**/*.ts`.
- HTML - Angular templates in `src/**/*.html`.
- SCSS - Global and component styles in `src/**/*.scss`.

**Secondary:**
- JavaScript (generated/transitive) - Tooling runtime via Node.js and Angular CLI.
- JSON - Project configuration in `package.json`, `angular.json`, and `tsconfig*.json`.

## Runtime

**Environment:**
- Node.js 20+ expected by dependency set (`@types/node` 20.x and modern Angular builder).
- Browser runtime for client app + Node runtime for SSR server.

**Package Manager:**
- npm - lockfile present at `package-lock.json`.

## Frameworks

**Core:**
- Angular 20 (`@angular/core`, `@angular/router`) - Frontend framework.
- Angular SSR (`@angular/ssr`) - Server-side rendering pipeline.
- Express 5 - Node HTTP server wrapper for SSR in `src/server.ts`.

**Testing:**
- Jasmine (`jasmine-core`) - Assertion/spec style.
- Karma (`karma`, `karma-chrome-launcher`) - Browser-based test runner.

**Build/Dev:**
- Angular CLI 20 (`@angular/cli`) - Scaffolding and command runner.
- Angular build system (`@angular/build`) - Build/serve/test executors.
- TypeScript (`typescript` ~5.9.2) - Compilation and type-checking.

## Key Dependencies

**Critical:**
- `@angular/core` ^20.3.0 - Component model, DI, signals, runtime.
- `@angular/router` ^20.3.0 - Route registration and navigation.
- `@angular/platform-server` ^20.3.0 - Server-side rendering primitives.
- `@angular/ssr` ^20.3.13 - SSR node integration and route rendering modes.
- `rxjs` ~7.8.0 - Reactive primitives used by Angular ecosystem.

**Infrastructure:**
- `express` ^5.1.0 - Custom Node server entry for SSR.
- `zone.js` ~0.15.0 - Angular async context tracking.

## Configuration

**Environment:**
- No `.env`-based app config in current scaffold.
- Runtime port is read from `PORT` in `src/server.ts`, default `4000`.

**Build:**
- `angular.json` configures browser and server builds with SSR output mode.
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json` configure TS strictness and targets.

## Platform Requirements

**Development:**
- macOS/Linux/Windows supported with Node.js and npm installed.
- Chrome (or compatible launcher) needed for Karma browser tests.

**Production:**
- Node.js runtime capable of running generated server bundle.
- Build artifact served via `node dist/marketplace-frontend/server/server.mjs`.

---
*Stack analysis: 2026-03-05*
*Update after major dependency changes*
