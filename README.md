# Samantha Costa — Portfolio

The personal portfolio of Samantha Costa, a Full Stack Engineer. A single-page site with six
sections, English and Brazilian Portuguese locales, and light and dark themes:

- `hero` — name, typed intro, location, primary call to action and scroll cue
- `projects` — selected work carousel
- `about` — summary, highlights, stats, languages, location and education
- `experience` — career timeline
- `skills` — skills grouped by category
- `contact` — email, LinkedIn, GitHub and the CV download

## Stack

- Vue 3 single-file components with `<script setup>` and TypeScript
- Vite for the dev server and production build
- Tailwind CSS v4 for styling, with the design tokens in `src/assets/styles/base.css`
- `vue-i18n` for the English and pt-BR copy
- anime.js for the scroll-driven journey timeline and card hover animation
- Vitest with `@vue/test-utils`, `axe-core` and Playwright for tests

## Project structure

```
src/App.vue                      # page shell, skip link, section order
src/main.ts                      # app bootstrap
src/components/
  navigation/                    # header, language and theme menus
  hero/                          # hero section, decorative leaves and flowers
  about/                         # summary, highlight cards, stats
  timeline/                      # experience timeline item
  skills/                        # skill categories and badges
  projects/                      # selected projects
  contact/                       # contact links and CV download
  ui/                            # Base* primitives (Button, Card, Carousel, Icon, …)
src/data/experience.ts           # experience, skills and contact records
src/data/projects.ts             # projects rendered by the Projects carousel
src/i18n/en.json                 # English copy
src/i18n/pt-BR.json              # Brazilian Portuguese copy
src/assets/styles/theme.css     # musgo/pink scales + semantic light/dark tokens
src/assets/styles/base.css       # fonts, keyframes, base element styles
src/composables/                 # useTheme, useAnimeHover, useTimelineScrollAnimation, useTypewriter
src/directives/                  # clickOutside
src/utils/                       # testId helpers and experience helpers
public/SamanthaCostaCurriculum.pdf
tests/unit/                      # Vitest component/unit tests
tests/e2e/                       # Playwright end-to-end tests
scripts/check-testids.mjs        # data-testid grammar and coverage checker
scripts/check-tabindex.mjs       # no-tabindex guard
docs/testing.md                  # test conventions and CI gate list
index.html                       # document shell and metadata
.github/workflows/test.yml       # CI: lint, unit, Playwright, then Pages deploy
```

## Editing content

- **Experience, skills and contact** come from `src/data/experience.ts`. Each record `id` is also
  its translation key (`experience.items.<id>`), and `skills` is grouped by category
  (`frontend`, `backend`, `cloud`, `database`, `testing`, `ai`).
- **Projects** come from `src/data/projects.ts`. Adding a record adds a carousel slide; with two or
  more records `BaseCarousel` shows prev/next, dots and an autoplay toggle. Each project `id` is also
  its translation key (`projects.items.<id>`).
- **All copy** lives in `src/i18n/en.json` and `src/i18n/pt-BR.json`. Both files must keep the same
  key set; adding a string means adding it to both locales.
- **The downloadable CV** is `public/SamanthaCostaCurriculum.pdf`, served at
  `/SamanthaCostaCurriculum.pdf`. It is linked from `src/components/contact/ContactSection.vue` and
  asserted by the `contact` end-to-end test, so a rename has to update both.
- **Colors, fonts and keyframes** live in `src/assets/styles/theme.css` (the musgo/pink palette
  scales plus the semantic light/dark tokens: page, surface, surface-muted, text, heading, muted,
  border, link, selection, focus ring, primary, accent, and the alternating section-green /
  section-pink backgrounds checked for WCAG contrast by `npm run test:theme`) and
  `src/assets/styles/base.css` (fonts, keyframes and base element styles); shared visual primitives
  live in `src/components/ui/`.

## Local workflow

Requires Node 22 or newer (the same version CI pins).

```sh
npm install        # install dependencies and the Husky Git hooks (via prepare)
npm run dev        # Vite dev server
npm run typecheck  # vue-tsc --noEmit
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

`npm install` runs the `prepare` script, which installs Husky and points `core.hooksPath` at
`.husky/_`. The committed `.husky/pre-commit` and `.husky/pre-push` hooks are then active for this
clone; a fresh `npm ci` installs them too. Hook scripts live in the repo and are the only Husky files
tracked — `.husky/_/` is generated and ignores itself.

## Testing

One-time local browser setup for the end-to-end suite (binaries live outside the repo and are never committed):

```sh
npx playwright install chromium
```

Run the suites:

```sh
npm run lint                  # static gates: theme tokens + no tabindex + testid coverage
npm run test:unit             # Vitest component/unit tests
npm run test:unit:coverage    # Vitest with V8 coverage (100% per-file thresholds)
npm run test:theme            # semantic token parity + contrast
npm run test:tabindex         # no tabindex in src/**/*.vue or index.html
npm run test:testids          # data-testid grammar + inventory
npm run test:testids:coverage # grammar + e2e feature/testid coverage
npm run test:e2e              # Playwright against the production preview build
npm run test:e2e:ui           # Playwright interactive mode
npm run test                  # typecheck → tabindex → testid coverage → unit coverage → e2e
```

### Git hooks

The Husky hooks run the same gates before code leaves your machine:

- **On commit** (`.husky/pre-commit`): `npm run lint`, then `npm run typecheck`, then
  `npm run test:unit:coverage`.
- **On push** (`.husky/pre-push`): the same three gates plus `npm run test:e2e`.

Both hooks stop at the first failing gate and name it. Playwright needs its browser binary once per
machine (`npx playwright install chromium`); if it is missing the pre-push hook prints that hint.
`git commit --no-verify` and `git push --no-verify` skip the hooks and are meant for emergencies only
— CI runs the same gates regardless.

## CI

`.github/workflows/test.yml` owns both the tests and the deploy. On every push to `main`, every pull request, and manual dispatch, three test jobs run in parallel: `lint` (typecheck, no tabindex, testid coverage), `unit-tests` (unit coverage, uploading the `coverage` artifact), and `playwright` (the E2E suite, uploading the `playwright-report` and `test-results` artifacts). See [docs/testing.md](docs/testing.md) for the test conventions and the full gate list.

Only when all three pass does the pipeline publish: `build` needs all three jobs and runs only on `main` (push or manual dispatch), building with `BASE_PATH=/portfolio/`; `deploy` then publishes `dist/` to GitHub Pages via `actions/deploy-pages@v4` in the `github-pages` environment. Pull requests and manual dispatches on other branches run the tests but never deploy. The repository's Pages source must be set to **GitHub Actions**.
