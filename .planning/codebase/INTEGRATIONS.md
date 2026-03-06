# External Integrations

**Analysis Date:** 2026-03-05

## APIs & External Services

**Payment Processing:**
- None currently.
  - Marketplace payment/wallet integration not implemented yet.

**Email/SMS:**
- None currently.
  - No notification provider configured.

**External APIs:**
- None currently.
  - Project is initial scaffold with no outbound API calls.

## Data Storage

**Databases:**
- None currently.
  - No backend/database client present in dependencies.

**File Storage:**
- None currently.
  - Static assets served locally from `public/`.

**Caching:**
- None currently.

## Authentication & Identity

**Auth Provider:**
- None currently.
  - No auth SDK, token handling, or guards configured.

**OAuth Integrations:**
- None currently.

## Monitoring & Observability

**Error Tracking:**
- None currently.
  - Errors are logged with `console.error` in `src/main.ts` bootstrap catch.

**Analytics:**
- None currently.

**Logs:**
- Node process logs to stdout from `src/server.ts`.

## CI/CD & Deployment

**Hosting:**
- Not configured yet.
  - SSR script available: `serve:ssr:marketplace-frontend`.

**CI Pipeline:**
- Not configured yet.
  - No `.github/workflows/` present.

## Environment Configuration

**Development:**
- Only optional runtime variable observed: `PORT` for SSR server.
- No secret manager setup in repository.

**Staging:**
- Not defined.

**Production:**
- Not defined.

## Webhooks & Callbacks

**Incoming:**
- None currently.

**Outgoing:**
- None currently.

---
*Integration audit: 2026-03-05*
*Update when adding/removing external services*
