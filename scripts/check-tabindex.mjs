#!/usr/bin/env node
/**
 * Guard against reintroducing `tabindex` in templates.
 *
 * The app is keyboard-accessible through native elements only. The skip link
 * points at `#main-content` and relies on the browser's fragment navigation
 * (sequential focus navigation starting point), so no container needs
 * `tabindex="-1"`. Menu options are native <button>s, so no roving
 * `tabindex` is needed either.
 *
 * Scans `src/**\/*.vue` and `index.html` for any `tabindex` occurrence
 * (static `tabindex="…"`, `:tabindex`, `v-bind:tabindex`, case-insensitive)
 * and prints `file:line: <trimmed source line>` for every match.
 *
 * Usage:
 *   node scripts/check-tabindex.mjs          # inventory + fail on any match
 *   node scripts/check-tabindex.mjs --list   # inventory only (always exit 0)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC_DIR = join(ROOT, 'src')
const INDEX_HTML = join(ROOT, 'index.html')
const TABINDEX = /\btabindex\b/gi

const listOnly = new Set(process.argv.slice(2)).has('--list')

/** Recursively collect every `.vue` file under `dir`. */
function collectVueFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectVueFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.vue')) {
      files.push(full)
    }
  }
  return files.sort()
}

/** Resolve the source line for a character offset. */
function lineOf(content, index) {
  return content.slice(0, index).split('\n').length
}

const files = collectVueFiles(SRC_DIR)
if (existsSync(INDEX_HTML)) files.push(INDEX_HTML)

const matches = []
for (const file of files) {
  const rel = relative(ROOT, file)
  const content = readFileSync(file, 'utf8')
  const sourceLines = content.split('\n')
  for (const match of content.matchAll(TABINDEX)) {
    const line = lineOf(content, match.index ?? 0)
    matches.push({
      location: `${rel}:${line}`,
      sourceLine: (sourceLines[line - 1] ?? '').trim(),
    })
  }
}

const lines = [`Tabindex inventory (${matches.length} matches)`]
for (const match of matches) {
  lines.push(`  ${match.location}: ${match.sourceLine}`)
}
console.log(lines.join('\n'))

if (!listOnly && matches.length > 0) {
  console.error(
    `\nTabindex check failed: remove every tabindex attribute (${matches.length} match(es)).`,
  )
  process.exit(1)
}
process.exit(0)
