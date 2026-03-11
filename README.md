# MarketplaceFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.3.13.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Security Notes

- Client-side route guards are UX controls and must not be treated as backend authorization.
- This app configures security headers in SSR with `helmet` and starts CSP in `report-only` mode.
- Production builds use `sourceMap: false`.

## Block Source Maps in Edge/Proxy

Even with production source maps disabled, enforce a deny rule at CDN/reverse proxy:

```nginx
location ~* \.map$ {
  return 404;
}
```

Cloudflare example (WAF custom rule):
- Expression: `http.request.uri.path matches ".*\\.map$"`
- Action: `Block`

## CI Security Gate

Run production dependency audit in CI:

```bash
npm ci
npm audit --omit=dev
```
