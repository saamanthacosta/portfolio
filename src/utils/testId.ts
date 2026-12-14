/**
 * Converts a data key (camelCase, PascalCase, or already kebab-case) into the
 * lowercase kebab-case fragment used in `data-testid` values.
 *
 * - `objectEdge` → `object-edge`
 * - `PrimeupTrainee` → `primeup-trainee`
 * - `a-b-testing` → `a-b-testing` (unchanged)
 * - `node.js` → `node-js` (punctuation collapsed)
 * - `C#` → `c` (punctuation collapsed, trimmed)
 * - `''` → `''`
 */
export function toKebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}
