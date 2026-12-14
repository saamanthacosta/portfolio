# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

## Testing

One-time local browser setup for the end-to-end suite (binaries live outside the repo and are never committed):

```sh
npx playwright install chromium
```

Run the suites:

```sh
npm run test:unit            # Vitest component/unit tests
npm run test:unit:coverage   # Vitest with V8 coverage
npm run test:e2e             # Playwright against the production preview build
npm run test:e2e:ui          # Playwright interactive mode
```
