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

`app`, `nav`, `hero`, `about`, `experience`, `skills`, `projects`, `contact`, `footer`, `theme`, `language`.

Shared primitives (`BaseSection`) receive a `test-id="<scope>"` prop and derive `-section` / `-label` / `-title` / `-subtitle` from it, so the rendered ids always use the section's scope rather than the primitive's.

### Element

`element` is the semantic role of the node:

`section`, `label`, `title`, `subtitle`, `link`, `cta`, `item`, `option`, `badge`, `stat`, `highlight`, `education`.

The compound `education` element also carries the degree keys (`about-education-masters`, `about-education-bachelors`), while the card itself is `about-education`.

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

`toKebabCase` in `src/utils/testId.ts` converts camelCase/PascalCase data keys (e.g. `primeupTrainee` → `primeup-trainee`) and leaves existing kebab-case keys unchanged.

## Examples

### Static

```html
<a href="#main-content" data-testid="app-skip-link">…</a>
<main id="main-content" data-testid="app-main">…</main>
<span data-testid="hero-tag">…</span>
```

### Dynamic (template literal required)

Dynamic bindings must be a template literal so the checker can derive the prefix and validate the grammar after replacing each `${…}` with `x`:

```html
<a v-for="item in navItems" :data-testid="`nav-link-${item.key}`">…</a>
<div v-for="stat in stats" :data-testid="`about-stat-${stat.key}`">…</div>
<BaseBadge :data-testid="`skills-badge-${category}-${label}`">…</BaseBadge>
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

- `experience-item-<id>-current` — only when the role has `isCurrent: true` (no role is current today).
- `experience-item-<id>-description` — only when the role has a description (all five records today).
- `experience-item-<id>-tech` — only when `tech.length > 0` (`dosable` has `tech: []`, so it is absent).
- `nav-mobile`, `nav-mobile-link-<key>` — only while the mobile menu is open.
- `theme-menu` / `theme-option-<value>`, `language-menu` / `language-option-<locale>` — only while the dropdown is open.
- `about-education-masters` / `about-education-bachelors` — always rendered inside the education card.

### Derived section ids

`BaseSection` takes a `test-id` prop (not a forwarded attr, because the component uses `inheritAttrs: false`):

```html
<BaseSection id="about" test-id="about" …>
```

renders `data-testid="about-section"` on the `<section>` plus `about-label` / `about-title` / `about-subtitle` only for the header parts that are passed. Sections that pass no title/subtitle never emit those ids.

## Checker: `scripts/check-testids.mjs`

Zero-dependency Node ESM script. It scans `src/**/*.vue` and:

1. Collects static `data-testid="…"` values, checks each against the grammar, and fails on duplicates.
2. Collects dynamic `:data-testid` / `v-bind:data-testid` bindings, requires a template literal, replaces each `${…}` with `x`, and validates the result against the grammar.
3. Prints a grouped inventory (static ids and dynamic patterns) sorted by scope.

```sh
npm run test:testids                  # validate + inventory; exit 1 on any violation
node scripts/check-testids.mjs --list # inventory only; always exits 0
```

Dynamic patterns are printed with `${…}` replaced by `*` (e.g. `about-stat-*`). A non-template dynamic binding, a malformed id, or a duplicate static id makes the default run exit 1.

## Running the suites

```sh
npm run test:unit            # Vitest component/unit tests
npm run test:unit:coverage   # Vitest with V8 coverage
npm run test:testids         # data-testid grammar + inventory
npm run test:e2e             # Playwright against the production preview build
npm run test:e2e:ui          # Playwright interactive mode
```

E2E tests run against the built preview (`npm run build && npm run preview`) on `http://127.0.0.1:4173`.
