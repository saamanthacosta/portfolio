# Testing conventions

## `data-testid` grammar

Every test id follows:

```
<scope>-<element>[-<key>]
```

- **Lowercase kebab-case ASCII only.**
- **Grammar regex:** `^[a-z][a-z0-9]*(-[a-z0-9]+)+$`
- **No `test-` or `qa-` prefix.** The attribute is already `data-testid`; the value names the UI, not the tooling.
- **Test ids are selectors only.** Never style on `[data-testid]`, and never use a test id as a replacement for a real role, accessible name, `<label>`, or ARIA attribute. Playwright specs should still prefer `getByRole`/`getByLabel` where a semantic selector exists; `getByTestId` covers elements that have no stable accessible identity (sections, layout wrappers, repeated data items).
- **Repeated items always use the data key**, never a loop index, translated label, or display string.

### Scope

`scope` is the section id or the owning component/feature:

`app`, `nav`, `hero`, `about`, `experience`, `skills`, `projects`, `carousel`, `contact`, `footer`, `theme`, `language`.

Shared primitives (`BaseSection`, `BaseCarousel`) receive a `test-id="<scope>"` prop and derive their ids from it: `BaseSection` emits `-section` / `-label` / `-title` / `-subtitle`, and `BaseCarousel` emits `-carousel` / `-carousel-prev` / `-carousel-next` / `-carousel-autoplay` / `-carousel-slide-<id>` / `-carousel-dot-<id>`. The rendered ids always use the caller's scope rather than the primitive's.

### Element

`element` is the semantic role of the node:

`section`, `label`, `title`, `subtitle`, `link`, `cta`, `item`, `option`, `badge`, `stat`, `highlight`, `education`, `carousel`, `slide`, `prev`, `next`, `autoplay`, `dot`, `tech`, `live`, `repo`, `loader`.

The hero owns `hero-badge` (the non-focusable availability pill), `hero-cta` (the primary anchor to `#projects`), `hero-contact-cta` (the outlined anchor to `#contact`), `hero-intro` (the animated sentence), `hero-intro-full` (the full sentence for screen readers) and `hero-scroll-cue` (the anchor to `#projects`). The compound `education` element also carries the degree keys (`about-education-masters`, `about-education-bachelors`), while the card itself is `about-education`.

### Key

`key` is a stable data key — never a loop index, never a translated label, never a display string:

| Source | Example | test id |
| --- | --- | --- |
| `item.id` (camelCase → kebab) | `objectEdge`, `primeupTrainee`, `primeupIntern` | `experience-item-object-edge`, `experience-item-primeup-trainee`, `experience-item-primeup-intern` |
| `stat.key` | `years`, `technologies`, `portuguese`, `english`, `location` | `about-stat-years`, `about-stat-technologies`, … |
| highlight key | `a11y`, `i18n`, `components`, `performance` | `about-highlight-a11y`, … |
| skill category / key | `frontend`, `dotnet-core`, `a-b-testing`, `react-testing-library` | `skills-category-frontend`, `skills-badge-backend-dotnet-core`, `skills-badge-testing-a-b-testing` |
| `link.key` | `email`, `linkedin`, `github` | `contact-link-email`, … |
| nav item key | `about`, `experience`, `skills`, `projects`, `contact` | `nav-link-about`, `nav-mobile-link-about` |
| option value | `light`, `dark`, `system` | `theme-option-light`, … |
| locale code (lowercased) | `en`, `pt-BR` | `language-option-en`, `language-option-pt-br` |
| experience item suffix | period / company / role / description / current / tech | `experience-item-dosable-period`, `experience-item-object-edge-company`, … |
| project `item.id` | `roadmap` | `projects-item-roadmap`, `projects-carousel-slide-roadmap`, `projects-carousel-dot-roadmap` |
| project item suffix | name / description / tech / live / repo | `projects-item-roadmap-name`, `projects-item-roadmap-description`, `projects-item-roadmap-tech`, `projects-item-roadmap-live`, `projects-item-roadmap-repo` |
| carousel control suffix | prev / next / autoplay | `projects-carousel-prev`, `projects-carousel-next`, `projects-carousel-autoplay` |

`toKebabCase` in `src/utils/testId.ts` converts camelCase/PascalCase data keys (e.g. `primeupTrainee` → `primeup-trainee`) and leaves existing kebab-case keys unchanged.

## Examples

### Static

```html
<a href="#main-content" data-testid="app-skip-link">…</a>
<main id="main-content" data-testid="app-main">…</main>
<span data-testid="hero-intro">…</span>
```

### Dynamic (template literal required)

Dynamic bindings must be a template literal so the checker can derive the prefix and validate the grammar after replacing each `${…}` with `x`:

```html
<a v-for="item in navItems" :data-testid="`nav-link-${item.key}`">…</a>
<div v-for="stat in stats" :data-testid="`about-stat-${stat.key}`">…</div>
<BaseBadge :data-testid="`skills-badge-${category}-${label}`">…</BaseBadge>
<BaseCard :data-testid="`projects-item-${item.id}`">…</BaseCard>
<BaseButton :data-testid="`projects-item-${item.id}-live`">…</BaseButton>
```

`BaseCarousel` derives its own ids from the caller's `test-id`, so the `roadmap` slide renders `projects-carousel-slide-roadmap` and `projects-carousel-dot-roadmap`:

```html
<BaseCarousel :items="projects" :label="t('projects.title')" test-id="projects">
  <template #default="{ item }">
    <BaseCard :data-testid="`projects-item-${item.id}`">…</BaseCard>
  </template>
</BaseCarousel>
```

A plain string, string concatenation, or a bare variable fails `scripts/check-testids.mjs`.

### Lowercased locale

`Locale` is `'en' | 'pt-BR'`; the raw value is not kebab-case, so lowercase it:

```html
<button :data-testid="`language-option-${option.value.toLowerCase()}`">…</button>
```

Renders `language-option-en` and `language-option-pt-br` (never `language-option-pt-BR`).

### Conditional ids

Parts that only render in some states keep their id on the conditional node, so the id is absent when the node is absent:

- `experience-item-<id>-current` — only when the role has `isCurrent: true` (`dosable` is current today).
- `experience-item-<id>-description` — only when the role has a description (all five records today).
- `experience-item-<id>-tech` — only when `tech.length > 0` (`dosable` has `tech: []`, so it is absent).
- `nav-mobile`, `nav-mobile-link-<key>` — only while the mobile menu is open.
- `theme-menu` / `theme-option-<value>`, `language-menu` / `language-option-<locale>` — only while the dropdown is open.
- `about-education-masters` / `about-education-bachelors` — always rendered inside the education card.
- `projects-carousel-prev` / `projects-carousel-next` / `projects-carousel-autoplay` / `projects-carousel-dot-<id>` — only when the carousel has more than one slide. With the single `roadmap` project these controls are absent (and covered by `toHaveCount(0)` assertions in `tests/e2e/smoke.spec.ts`), while the slide still renders inside the region.
- `projects-item-<id>-*` — one card per project record; adding a record to `src/data/projects.ts` renders another slide and card.
- `projects-empty-state` — only when `src/data/projects.ts` exports an empty `projects` array; the E2E suite asserts it is absent with `toHaveCount(0)` and the unit suite covers the fallback with a mocked empty list.
- `app-loader` — lives only in `index.html` before mount (`aria-hidden="true"`), fades for 300ms after the app mounts, and is removed by `dismissAppLoader`; the 5s inline failsafe also removes it when the app script never runs. Covered by `tests/e2e/loader.spec.ts`.

### Derived section ids

`BaseSection` takes a `test-id` prop (not a forwarded attr, because the component uses `inheritAttrs: false`):

```html
<BaseSection id="about" test-id="about" …>
```

renders `data-testid="about-section"` on the `<section>` plus `about-label` / `about-title` / `about-subtitle` only for the header parts that are passed. Sections that pass no title/subtitle never emit those ids.

## Checker: `scripts/check-testids.mjs`

Zero-dependency Node ESM script. It scans `src/**/*.vue` and `index.html` and:

1. Collects static `data-testid="…"` values, checks each against the grammar, and fails on duplicates.
2. Collects dynamic `:data-testid` / `v-bind:data-testid` bindings, requires a template literal, replaces each `${…}` with `x`, and validates the result against the grammar.
3. Prints a grouped inventory (static ids and dynamic patterns) sorted by scope.

```sh
npm run test:testids                  # validate + inventory; exit 1 on any violation
node scripts/check-testids.mjs --list # inventory only; always exits 0
```

Dynamic patterns are printed with `${…}` replaced by `*` (e.g. `about-stat-*`). A non-template dynamic binding, a malformed id, or a duplicate static id makes the default run exit 1.

### Feature coverage: `--require-coverage`

`npm run test:testids:coverage` runs the same validation and then scans every `tests/e2e/**/*.ts` file for `getByTestId(...)` calls:

- A spec argument must be a quoted string literal (exact id) or a template literal. Each `${…}` in a template becomes a `*` wildcard; a variable, concatenation, or extra expression is a violation.
- **Every source static id must appear as an exact spec literal.** A loop that passes a variable (`getByTestId(id)`) does not count; inline the literal or build a list of locators.
- **Every source dynamic pattern must be matched by at least one spec id/pattern**, where each `*` matches one or more `[a-z0-9-]` characters. A spec pattern is matched after replacing its own `*` with `x`, so `experience-item-${item.id}-tech` covers `experience-item-*-tech`.
- **Every spec id must be known** — it must equal a source static id or match a source dynamic pattern.

This keeps the checker honest about `BaseSection`'s `*-section` / `*-label` / `*-title` / `*-subtitle` patterns, `skills-badge-*-*`, and the conditional `experience-item-*` suffixes, even for nodes that are absent in some states.

## No `tabindex`

`src/**/*.vue` and `index.html` must not use `tabindex` — not as a static attribute, not as `:tabindex` / `v-bind:tabindex`. Every interactive control is a native `<a href>`, `<button>`, or `<input>`, so it is focusable without help.

The skip link does not need a focusable container: it points at `#main-content`, and activating it makes the browser move the sequential focus navigation starting point to `<main>`. The next `Tab` therefore lands on the first real control inside main (`hero-cta`), then advances to `hero-contact-cta` and `hero-scroll-cue`, without `<main>` carrying `tabindex="-1"`.

The dropdown menus also rely on native buttons: all language/theme options are tabbable, `Tab` moves through them, and the existing focusout handlers close the menu when focus leaves. Do not reintroduce roving `tabindex` (`0`/`-1`).

`scripts/check-tabindex.mjs` is a zero-dependency Node ESM guard:

```sh
npm run test:tabindex                  # inventory + exit 1 on any match
node scripts/check-tabindex.mjs --list # inventory only; always exits 0
```

It prints `file:line: <source line>` for every match and is part of `npm run test` and CI.

## Theme tokens

`src/assets/styles/theme.css` is the single owner of the musgo/pink palette scales and of the semantic
light/dark tokens. The raw custom properties live on `:root` (light) and `html.dark` (dark) with
identical names, and an `@theme inline` block maps them to `--color-*` utilities (`--color-text`,
`--color-heading`, `--color-muted`, `--color-page`, `--color-surface*`, `--color-border`,
`--color-link*`, `--color-selection*`, `--color-focus-ring`, `--color-primary`, `--color-accent`,
`--color-section-green`, `--color-section-pink`). The section tokens drive the alternating
green/pink backgrounds (`bg-section-green` for Hero/About/Skills/Footer, `bg-section-pink` for
Projects/Experience/Contact).
Because the utilities reference the raw variables, toggling the `dark` class switches them at
runtime; no color values live in JavaScript.

`scripts/check-theme-tokens.mjs` is a zero-dependency Node ESM guard with two gates:

- **Parity** — `:root` and `html.dark` must declare exactly the same token names, so switching
  themes never drops a value.
- **Contrast** — resolves each `--color-*` utility through `@theme inline` to its raw token and
  asserts the pairs the UI actually renders in both modes: body text, headings and muted text on the
  page/surface backgrounds, links and link hovers on page/surface at 4.5:1, selection text on the
  selection background at 4.5:1, and the focus ring on page/surface at 3:1. It also checks text,
  headings, muted text, primary, accent, link and link-hover on `--color-section-green` and
  `--color-section-pink` at 4.5:1 (focus ring at 3:1), and text, headings and muted text on
  `--color-surface-muted` at 4.5:1. Every pair is printed with its ratio.

```sh
npm run test:theme                       # parity + contrast; exit 1 on any miss
node scripts/check-theme-tokens.mjs --list # inventory only; always exits 0
```

The gate runs first in `npm run lint` and in the CI `lint` job. A token deleted from one block, or a
text token darkened below its threshold, fails with the offending pair and ratio.

## E2E feature coverage

Each user-facing flow has a dedicated Playwright spec. Run the whole suite with `npm run test:e2e` (builds the production preview, then runs both `desktop-chromium` 1440×900 and `mobile-chromium` 390×844).

| Flow | Spec | What it proves |
| --- | --- | --- |
| Page shell, metadata, section order, all data-driven ids, no console/page errors, no horizontal overflow, reduced motion | `tests/e2e/smoke.spec.ts` | Title/meta/lang, six sections in order, experience/skills loops, animation on/off |
| Pre-mount app loader: delayed/blocked JS, fade on mount, 5s failsafe, reduced motion, theme palette, axe | `tests/e2e/loader.spec.ts` | `app-loader` visible pre-mount with no focusable nodes, removal after mount and at 5s, light/dark colors, zero violations |
| Skip link, desktop/mobile navigation, mobile menu focus handling, hero CTAs | `tests/e2e/navigation.spec.ts` | First Tab stop, fragment navigation to `hero-cta` (`#projects`) and `hero-contact-cta` (`#contact`), hrefs, `aria-expanded`/`aria-controls`, Escape/click close + focus restore |
| Keyboard-only journey | `tests/e2e/keyboard.spec.ts` | Zero `[tabindex]` at load/with menus open, header tab order, menu Tab traversal, arrow keys, Escape/focusout, `Shift+Tab` reverse, skip link → `hero-cta` → `hero-contact-cta` → `hero-scroll-cue` |
| Language switch and persistence | `tests/e2e/i18n.spec.ts` | English default, pt-BR copy + `<html lang>`, `localStorage`, reload, switch back |
| Theme switch, persistence, keyboard menu, system mode, first paint | `tests/e2e/theme.spec.ts` | `html.dark`, first-paint dark/light styles with JS blocked, trigger labels, `aria-checked`, storage, Arrow/Home/End/Escape, `prefers-color-scheme` changes |
| Contact links, CV download, footer | `tests/e2e/contact.spec.ts` | Exact hrefs, `target`/`rel`, `download` without `target`, footer copy |
| Responsive layout | `tests/e2e/responsive.spec.ts` | 320 / 390 / 820 / 1440 widths, nav breakpoint, hero badge/CTAs/header fit, no clipping in skills or experience |
| WCAG AA in a real browser | `tests/e2e/a11y.spec.ts` | en/pt-BR × light/dark, full axe WCAG A/AA set with `color-contrast` enabled |

Sections are reached with `getByTestId` / `getByRole`; `page.evaluate` is reserved for document-level state (`document.title`, `<html lang>`, `html.dark` / `document.documentElement.classList`, `localStorage`, `scrollWidth`, `document.getAnimations()`).

## Accessibility: two layers

- **Unit axe** (`tests/unit/helpers/a11y.ts`) runs `axe-core` on isolated component mounts in jsdom. Page-structure rules (`region`, `landmark-one-main`, `page-has-heading-one`, `html-has-lang`) are disabled because there is no page, and `color-contrast` is disabled because jsdom has no layout. Full `App.vue` mounts keep the page-structure rules on.
- **E2E axe** (`tests/e2e/a11y.spec.ts`) runs `@axe-core/playwright` in a real browser against the production preview for all four locale/theme combinations. Nothing is disabled: the full WCAG A/AA rule set, including `color-contrast`, must pass. This is the layer that catches real color and layout violations.

## Running the suites

```sh
npm run lint                 # static gates: theme tokens + no tabindex + testid coverage
npm run test:unit            # Vitest component/unit tests
npm run test:unit:coverage   # Vitest with V8 coverage (100% per-file thresholds)
npm run test:theme           # semantic token parity + contrast
npm run test:tabindex        # no tabindex in src/**/*.vue or index.html
npm run test:testids         # data-testid grammar + inventory
npm run test:testids:coverage # grammar + e2e feature/testid coverage
npm run test:e2e             # Playwright against the production preview build
npm run test:e2e:ui          # Playwright interactive mode
npm run test                 # typecheck → tabindex → testid coverage → unit coverage → e2e
```

E2E tests run against the built preview (`npm run build && npm run preview`) on `http://127.0.0.1:4173`.

### Git hooks

Husky installs two hooks through the `prepare` script (`npm install` / `npm ci` runs it), with
`core.hooksPath` pointing at `.husky/_`. The hooks themselves are committed:

- `.husky/pre-commit` — `npm run lint` (theme tokens → no tabindex → testid coverage) → `npm run typecheck` → `npm run test:unit:coverage`.
- `.husky/pre-push` — the same three gates, then `npm run test:e2e`.

Both run fail-fast and print the name of the failing gate. The Playwright gate needs the browser
binary once per machine (`npx playwright install chromium`); if it is missing, the hook prints that
hint instead of only a stack trace. `git commit --no-verify` and `git push --no-verify` bypass the
hooks and are emergency-only: CI runs the same gates on every push and pull request.

### CI: tests and GitHub Pages deploy

`.github/workflows/test.yml` runs the gates on every push to `main`, every pull request, and manual dispatch. A newer run on the same ref cancels the older one.

Three jobs run in parallel (no `needs:` between them), each on Ubuntu with Node 22 and `npm ci`:

- `lint` (10-minute timeout) runs the static gates as separate steps in order, so the first failure fails the job: `npm run typecheck` → `npm run test:theme` → `npm run test:tabindex` → `npm run test:testids:coverage`. It does not install Playwright browsers and uploads no artifacts.
- `unit-tests` (10-minute timeout) runs `npm run test:unit:coverage`. It does not install Playwright browsers and owns the `coverage` artifact upload.
- `playwright` (15-minute timeout) installs Chromium (`npx playwright install --with-deps chromium`), runs `npm run test:e2e`, and owns the `playwright-report` and `test-results` artifact uploads.

Then, only when all three pass and only on `main` (`push` or `workflow_dispatch`), the pipeline publishes:

- `build` (10-minute timeout) has `needs: [lint, unit-tests, playwright]` and runs `npm run build` with `BASE_PATH=/portfolio/`, then `actions/configure-pages@v5` and `actions/upload-pages-artifact@v3` with `path: dist`. Pull requests and non-`main` dispatches skip it.
- `deploy` (10-minute timeout) has `needs: build` and publishes the artifact with `actions/deploy-pages@v4` to the `github-pages` environment. It uses job-level `pages: write` / `id-token: write` permissions and a job-level `concurrency: { group: pages, cancel-in-progress: false }` so surviving deploys serialize.

Because `build` uses plain `needs` (no `always()`), a failed, cancelled, or skipped test job skips the build and deploy, so a failing Playwright job blocks deploy as surely as a failing unit or lint job. Playwright still builds its own preview in `webServer` (`npm run build && npm run preview`); the `build` job is what produces the Pages artifact.

`coverage/` (from `unit-tests`), `playwright-report/`, and `test-results/` (from `playwright`) are uploaded as artifacts with `if: always()` and 7-day retention, so a failed or threshold-failing run still keeps its diagnostics. A run that produced no artifacts does not fail on the upload step.

GitHub Actions sets `CI=true`, which turns on Playwright's `forbidOnly` (a stray `.only` fails the run) and `retries: 2`, and disables `reuseExistingServer` so the job always builds a fresh preview.
