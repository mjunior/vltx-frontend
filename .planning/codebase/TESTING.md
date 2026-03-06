# Testing Patterns

**Analysis Date:** 2026-03-05

## Test Framework

**Runner:**
- Karma via Angular builder (`@angular/build:karma`).
- Jasmine as spec/assertion framework.

**Assertion Library:**
- Jasmine built-in `expect` matchers.

**Run Commands:**
```bash
npm test                              # Run tests via ng test
npm test -- --watch                  # Watch mode (Angular/Karma)
npm test -- --browsers=ChromeHeadless # Run in headless chrome
```

## Test File Organization

**Location:**
- Test files colocated with source (`src/app/app.spec.ts`).

**Naming:**
- `*.spec.ts` naming convention.

**Structure:**
```
src/
  app/
    app.ts
    app.spec.ts
```

## Test Structure

**Suite Organization:**
- `describe` for component group.
- `beforeEach` async setup with `TestBed.configureTestingModule`.
- Individual `it` blocks per behavior.

**Patterns:**
- Setup in `beforeEach` and component creation in each test.
- Assertions check component creation and rendered template text.

## Mocking

**Framework:**
- No mocking utilities in current test.
- Current tests rely on direct component rendering.

**What to Mock (future guidance):**
- HTTP calls and external integrations when services are introduced.
- Time or random behavior for deterministic tests.

**What NOT to Mock:**
- Pure presentation/component rendering for simple components.

## Fixtures and Factories

**Test Data:**
- No fixture/factory pattern established yet.

**Location:**
- N/A in current scaffold.

## Coverage

**Requirements:**
- No explicit coverage threshold configured.

**Configuration:**
- `karma-coverage` dependency is present, but no custom threshold config file in repo.

**View Coverage:**
```bash
npm test -- --code-coverage
```

## Test Types

**Unit Tests:**
- Present (component-level test for root app component).

**Integration Tests:**
- Not present yet.

**E2E Tests:**
- Not present yet in this scaffold.

## Common Patterns

**Async Testing:**
- Uses async `beforeEach` with `compileComponents()`.

**Error Testing:**
- No explicit error-path test currently.

**Snapshot Testing:**
- Not used.

---
*Testing analysis: 2026-03-05*
*Update when test patterns change*
