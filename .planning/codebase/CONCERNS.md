# Codebase Concerns

**Analysis Date:** 2026-03-05

## Tech Debt

**Project baseline is scaffold-only:**
- Issue: Generated starter template (`src/app/app.html`) is still present and not domain-specific.
- Why: Fresh Angular CLI bootstrap.
- Impact: Team may build features on top of placeholder markup and styles.
- Fix approach: Replace scaffold landing page with marketplace shell/layout in first phase.

**No shared domain structure yet:**
- Issue: All app logic is currently root-level files in `src/app/`.
- Why: Initial generated state.
- Impact: Rapid feature growth can lead to tangled folder organization.
- Fix approach: Establish feature-based folder layout before adding many components.

## Known Bugs

**Spec likely misaligned with future template changes:**
- Symptoms: `app.spec.ts` expects `Hello, marketplace-frontend` heading text.
- Trigger: Any rewrite of `src/app/app.html` without updating test.
- Workaround: Update expected text or assert on stable selector.
- Root cause: Starter assertion tightly coupled to generated template copy.

## Security Considerations

**No authentication/authorization boundary yet:**
- Risk: Future admin/seller/buyer features could be shipped without enforced role guards.
- Current mitigation: None in scaffold.
- Recommendations: Define route guards and server-side authorization strategy early.

**Potential exposure in future Express API additions:**
- Risk: `src/server.ts` comments suggest adding `/api/*` endpoints without existing auth middleware.
- Current mitigation: No API routes currently exposed.
- Recommendations: Introduce validation/auth middleware before first API endpoint.

## Performance Bottlenecks

**SSR render mode set to prerender wildcard:**
- Problem: `src/app/app.routes.server.ts` sets `RenderMode.Prerender` for all routes.
- Measurement: Not measured yet.
- Cause: Generated default config.
- Improvement path: Revisit render mode per route when dynamic marketplace pages exist.

## Fragile Areas

**Bootstrap/config split across multiple files:**
- Why fragile: Browser/server app configs are separate and can drift.
- Common failures: Provider configured only on one side causing SSR/client mismatch.
- Safe modification: Update both `app.config.ts` and `app.config.server.ts` together.
- Test coverage: No SSR parity tests currently.

## Scaling Limits

**No backend/data layer yet:**
- Current capacity: Frontend static shell only.
- Limit: Cannot support real marketplace operations (stock, wallet, orders) without backend.
- Symptoms at limit: Core user flows blocked immediately.
- Scaling path: Introduce backend services and persistent storage before marketplace rollout.

## Dependencies at Risk

**Express 5 adoption risk:**
- Risk: Some ecosystem middleware/docs still centered on Express 4 patterns.
- Impact: Integration examples may need adaptation.
- Migration plan: Validate middleware compatibility before adding plugins.

## Missing Critical Features

**Core marketplace capabilities absent:**
- Problem: No auth, catalog, cart, checkout, wallet, or dashboards implemented.
- Current workaround: None.
- Blocks: All business flows.
- Implementation complexity: High (multi-phase delivery).

## Test Coverage Gaps

**Only root component smoke tests exist:**
- What's not tested: Routing, SSR behavior, state flows, commerce logic.
- Risk: Regressions likely as features are introduced.
- Priority: High.
- Difficulty to test: Medium (requires test strategy expansion beyond scaffold).

---
*Concerns audit: 2026-03-05*
*Update as issues are fixed or new ones discovered*
