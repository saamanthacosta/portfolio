#!/usr/bin/env node
/**
 * Validate the semantic light/dark tokens in `src/assets/styles/theme.css`.
 *
 * Two gates:
 * 1. Parity — the `:root` (light) and `html.dark` (dark) blocks must declare
 *    exactly the same token names, so switching `html.dark` never drops a
 *    value.
 * 2. Contrast — resolve each `--color-*` utility through the `@theme inline`
 *    mapping to its raw token, then assert WCAG contrast for the pairs the UI
 *    actually uses, in both modes: body text, headings, muted text, links,
 *    selection text and the focus ring.
 *
 * Usage:
 *   node scripts/check-theme-tokens.mjs          # parity + contrast (exit 1 on failure)
 *   node scripts/check-theme-tokens.mjs --list   # inventory only (always exit 0)
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const THEME_CSS = join(ROOT, 'src/assets/styles/theme.css')

const listOnly = new Set(process.argv.slice(2)).has('--list')

/** Pairs the UI actually renders: [foreground, background, minimum ratio]. */
const PAIRS = [
  ['--color-text', '--color-page', 4.5],
  ['--color-text', '--color-surface', 4.5],
  ['--color-text', '--color-surface-raised', 4.5],
  ['--color-text', '--color-surface-muted', 4.5],
  ['--color-heading', '--color-page', 4.5],
  ['--color-heading', '--color-surface', 4.5],
  ['--color-heading', '--color-surface-raised', 4.5],
  ['--color-heading', '--color-surface-muted', 4.5],
  ['--color-muted', '--color-surface', 4.5],
  ['--color-muted', '--color-surface-raised', 4.5],
  ['--color-muted', '--color-surface-muted', 4.5],
  ['--color-link', '--color-page', 4.5],
  ['--color-link', '--color-surface', 4.5],
  ['--color-link-hover', '--color-page', 4.5],
  ['--color-link-hover', '--color-surface', 4.5],
  ['--color-selection-text', '--color-selection', 4.5],
  ['--color-focus-ring', '--color-page', 3],
  ['--color-focus-ring', '--color-surface', 3],
  ['--color-text', '--color-section-green', 4.5],
  ['--color-heading', '--color-section-green', 4.5],
  ['--color-muted', '--color-section-green', 4.5],
  ['--color-primary', '--color-section-green', 4.5],
  ['--color-accent', '--color-section-green', 4.5],
  ['--color-link', '--color-section-green', 4.5],
  ['--color-link-hover', '--color-section-green', 4.5],
  ['--color-focus-ring', '--color-section-green', 3],
  ['--color-text', '--color-section-pink', 4.5],
  ['--color-heading', '--color-section-pink', 4.5],
  ['--color-muted', '--color-section-pink', 4.5],
  ['--color-primary', '--color-section-pink', 4.5],
  ['--color-accent', '--color-section-pink', 4.5],
  ['--color-link', '--color-section-pink', 4.5],
  ['--color-link-hover', '--color-section-pink', 4.5],
  ['--color-focus-ring', '--color-section-pink', 3],
]

const css = readFileSync(THEME_CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** Return the body of the first block matching `pattern`, or null. */
function blockBody(pattern) {
  const match = css.match(pattern)
  return match ? match[1] : null
}

/** Parse `--name: value;` declarations into a Map. */
function declarations(body) {
  const map = new Map()
  if (body === null) return map
  for (const match of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    map.set(match[1], match[2].trim())
  }
  return map
}

const light = declarations(blockBody(/:root\s*\{([^}]*)\}/))
const dark = declarations(blockBody(/html\.dark\s*\{([^}]*)\}/))
const inline = declarations(blockBody(/@theme\s+inline\s*\{([^}]*)\}/))

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i

/** Resolve a token name to its hex value, following `var()` references. */
function resolve(name, tokens, seen = new Set()) {
  if (seen.has(name)) return null
  const next = new Set(seen).add(name)
  const raw = inline.get(name) ?? tokens.get(name)
  if (raw === undefined) return null
  const reference = raw.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i)
  if (reference) return resolve(reference[1], tokens, next)
  return HEX.test(raw) ? raw.toLowerCase() : null
}

/** sRGB channel → linear light. */
function channel(hex, offset) {
  const value = parseInt(hex.slice(offset, offset + 2), 16) / 255
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

/** WCAG relative luminance of a `#rrggbb` color. */
function luminance(hex) {
  const full = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex
  return (
    0.2126 * channel(full, 1) +
    0.7152 * channel(full, 3) +
    0.0722 * channel(full, 5)
  )
}

/** WCAG contrast ratio between two hex colors. */
function contrast(a, b) {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

// ---- Inventory ------------------------------------------------------------

const lines = [
  `Semantic theme tokens (${THEME_CSS.slice(ROOT.length)})`,
  `  light (${light.size})`,
]
for (const [name, value] of light) lines.push(`    ${name}: ${value}`)
lines.push(`  dark (${dark.size})`)
for (const [name, value] of dark) lines.push(`    ${name}: ${value}`)
lines.push(`  @theme inline mappings (${inline.size})`)
console.log(lines.join('\n'))

if (listOnly) process.exit(0)

// ---- Parity ---------------------------------------------------------------

const lightNames = [...light.keys()].sort()
const darkNames = [...dark.keys()].sort()
const missingInDark = lightNames.filter((name) => !dark.has(name))
const missingInLight = darkNames.filter((name) => !light.has(name))

// ---- Contrast -------------------------------------------------------------

const violations = []
const contrastLines = []

for (const mode of ['light', 'dark']) {
  const tokens = mode === 'light' ? light : dark
  contrastLines.push(`Contrast (${mode})`)
  for (const [foreground, background, minimum] of PAIRS) {
    const fg = resolve(foreground, tokens)
    const bg = resolve(background, tokens)
    if (fg === null || bg === null) {
      violations.push(`${mode}: cannot resolve ${foreground} on ${background}`)
      contrastLines.push(`  ${foreground} on ${background}: unresolved`)
      continue
    }
    const ratio = contrast(fg, bg)
    const ok = ratio >= minimum
    contrastLines.push(
      `  ${foreground} on ${background}: ${ratio.toFixed(2)}:1 (min ${minimum}:1) ${ok ? 'ok' : 'FAIL'}`,
    )
    if (!ok) {
      violations.push(
        `${mode}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
      )
    }
  }
  contrastLines.push('')
}

if (missingInDark.length > 0) {
  violations.push(`tokens missing from html.dark: ${missingInDark.join(', ')}`)
}
if (missingInLight.length > 0) {
  violations.push(`tokens missing from :root: ${missingInLight.join(', ')}`)
}

console.log('')
console.log(
  `Token parity: ${missingInDark.length === 0 && missingInLight.length === 0 ? 'ok' : 'FAIL'} (light ${light.size}, dark ${dark.size})`,
)
console.log('')
console.log(contrastLines.join('\n').trimEnd())

if (violations.length > 0) {
  console.error('')
  console.error(`Theme token check failed with ${violations.length} violation(s):`)
  for (const violation of violations) console.error(`  - ${violation}`)
  process.exit(1)
}

process.exit(0)
