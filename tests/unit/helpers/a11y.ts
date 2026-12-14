import axe from 'axe-core'
import { expect } from 'vitest'

export interface A11yOptions {
  /**
   * Keep page-structure rules enabled. Used for full `App.vue` mounts that
   * render the real document landmarks.
   */
  fullPage?: boolean
}

const pageStructureRules = {
  region: { enabled: false },
  'landmark-one-main': { enabled: false },
  'page-has-heading-one': { enabled: false },
  'html-has-lang': { enabled: false },
}

/**
 * Runs axe-core against a mounted component and fails on any violation.
 *
 * Isolated component mounts disable page-structure rules (there is no page)
 * and `color-contrast` (jsdom has no layout); Playwright covers contrast in the
 * E2E suite. Full-page mounts keep the page-structure rules enabled.
 */
export const expectNoA11yViolations = async (
  container: Element,
  { fullPage = false }: A11yOptions = {},
): Promise<void> => {
  if (!container.isConnected) {
    document.body.appendChild(container)
  }

  const rules: Record<string, { enabled: boolean }> = {
    'color-contrast': { enabled: false },
    ...(fullPage ? {} : pageStructureRules),
  }

  const results = await axe.run(container, { rules })
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }))

  expect(violations).toEqual([])
}
