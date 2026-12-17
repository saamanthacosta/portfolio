#!/usr/bin/env node
/**
 * Validate every `data-testid` in `src/**\/*.vue` and `index.html` against the
 * grammar in `docs/testing.md`.
 *
 *   ^[a-z][a-z0-9]*(-[a-z0-9]+)+$
 *
 * - Static `data-testid="…"` values must match the grammar and be unique.
 * - Dynamic `:data-testid` / `v-bind:data-testid` bindings must contain a
 *   template literal (`` `prefix-${expr}-suffix` ``): each `${…}` is replaced
 *   with `x` and the result is checked against the grammar. Plain strings,
 *   concatenation, and bare variables fail.
 *
 * With `--require-coverage`, also scan `tests/e2e/**\/*.ts` for `getByTestId(...)`
 * and prove every static id and dynamic pattern is exercised:
 * - Spec arguments must be a quoted string literal (exact id) or a template
 *   literal (each `${…}` becomes a `*` wildcard).
 * - Every source static id must appear as an exact spec literal.
 * - Every source dynamic pattern must be matched by at least one spec pattern,
 *   where each `*` matches one or more `[a-z0-9-]` characters.
 * - Every spec id must match a source static id or dynamic pattern.
 *
 * Usage:
 *   node scripts/check-testids.mjs                  # validate + print inventory (exit 1 on violations)
 *   node scripts/check-testids.mjs --list           # print inventory only (exit 0)
 *   node scripts/check-testids.mjs --require-coverage # validate + prove e2e coverage
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC_DIR = join(ROOT, 'src')
const INDEX_HTML = join(ROOT, 'index.html')
const GRAMMAR = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/

const args = new Set(process.argv.slice(2))
const listOnly = args.has('--list')
const requireCoverage = args.has('--require-coverage')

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

/** Extract every template literal from a Vue expression, tracking spans. */
function extractTemplateLiterals(expr) {
  const literals = []
  let i = 0
  while (i < expr.length) {
    if (expr[i] !== '`') {
      i += 1
      continue
    }
    const start = i
    let body = ''
    i += 1
    while (i < expr.length) {
      const ch = expr[i]
      if (ch === '\\') {
        body += expr.slice(i, i + 2)
        i += 2
        continue
      }
      if (ch === '`') {
        i += 1
        break
      }
      if (ch === '$' && expr[i + 1] === '{') {
        let depth = 1
        let j = i + 2
        while (j < expr.length && depth > 0) {
          if (expr[j] === '{') depth += 1
          else if (expr[j] === '}') depth -= 1
          j += 1
        }
        body += expr.slice(i, j)
        i = j
        continue
      }
      body += ch
      i += 1
    }
    literals.push({ start, end: i, body })
  }
  return literals
}

/**
 * Replace every `${…}` interpolation in a template literal body with `marker`
 * (balanced braces so nested object literals survive).
 */
function replaceInterpolations(body, marker) {
  let result = ''
  let i = 0
  while (i < body.length) {
    if (body[i] === '$' && body[i + 1] === '{') {
      let depth = 1
      let j = i + 2
      while (j < body.length && depth > 0) {
        if (body[j] === '{') depth += 1
        else if (body[j] === '}') depth -= 1
        j += 1
      }
      result += marker
      i = j
      continue
    }
    result += body[i]
    i += 1
  }
  return result
}

/** Resolve the source line for a character offset. */
function lineOf(content, index) {
  return content.slice(0, index).split('\n').length
}

/** Documented scope: first kebab segment, or the owning component for shared primitives. */
function scopeOf(idOrPattern, file) {
  const first = idOrPattern.split('-')[0]
  if (/^[a-z][a-z0-9]*$/.test(first) && first !== 'x') return first
  const base = file.split('/').pop() ?? file
  return base
    .replace(/\.vue$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

const attrPattern = /((?::|v-bind:)?)data-testid\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const staticValues = new Map()
const dynamicPatterns = new Set()
const entries = []
const violations = []

for (const file of [...collectVueFiles(SRC_DIR), INDEX_HTML]) {
  const rel = relative(ROOT, file)
  const content = readFileSync(file, 'utf8')
  const fileScope = scopeOf('', rel) // fallback scope from component name

  for (const match of content.matchAll(attrPattern)) {
    const prefix = match[1] ?? ''
    const value = (match[2] ?? match[3] ?? '').trim()
    const line = lineOf(content, match.index ?? 0)
    const isDynamic = prefix !== ''
    const location = `${rel}:${line}`

    if (!isDynamic) {
      staticValues.set(value, (staticValues.get(value) ?? 0) + 1)
      entries.push({
        id: value,
        pattern: value,
        dynamic: false,
        scope: scopeOf(value, fileScope),
        location,
      })
      if (!GRAMMAR.test(value)) {
        violations.push(`${location}: malformed static testid "${value}"`)
      }
      continue
    }

    const literals = extractTemplateLiterals(value)
    if (literals.length === 0) {
      violations.push(
        `${location}: dynamic testid binding must be a template literal, got ${JSON.stringify(value)}`,
      )
      entries.push({
        id: value,
        pattern: value,
        dynamic: true,
        scope: fileScope,
        location,
      })
      continue
    }

    // Strip the template literals and reject concatenation / quoted strings around them.
    let remainder = ''
    let cursor = 0
    for (const literal of literals) {
      remainder += value.slice(cursor, literal.start)
      cursor = literal.end
    }
    remainder += value.slice(cursor)
    if (remainder.includes('+')) {
      violations.push(`${location}: dynamic testid binding uses string concatenation (${value})`)
    }
    if (/['"]/.test(remainder)) {
      violations.push(`${location}: dynamic testid binding uses a quoted string outside a template literal (${value})`)
    }

    for (const literal of literals) {
      const withX = replaceInterpolations(literal.body, 'x')
      const withStar = replaceInterpolations(literal.body, '*')
      dynamicPatterns.add(withStar)
      entries.push({
        id: withStar,
        pattern: withStar,
        dynamic: true,
        scope: scopeOf(withStar, fileScope),
        location,
      })
      if (!GRAMMAR.test(withX)) {
        violations.push(
          `${location}: malformed dynamic testid pattern "${withStar}" (resolves as "${withX}")`,
        )
      }
    }
  }
}

for (const [value, count] of staticValues) {
  if (count > 1) {
    violations.push(`duplicate static testid "${value}" (${count} occurrences)`)
  }
}

// ---- Inventory ------------------------------------------------------------

const byScope = new Map()
for (const entry of entries) {
  if (!byScope.has(entry.scope)) byScope.set(entry.scope, new Map())
  const key = entry.pattern
  if (!byScope.get(entry.scope).has(key)) {
    byScope.get(entry.scope).set(key, { dynamic: entry.dynamic, count: 0 })
  }
  byScope.get(entry.scope).get(key).count += 1
}

const scopes = [...byScope.keys()].sort((a, b) => a.localeCompare(b))
const lines = []
lines.push(`Testid inventory (${entries.length} bindings across ${scopes.length} scopes)`)
lines.push('')
for (const scope of scopes) {
  const items = [...byScope.get(scope).entries()].sort(([a], [b]) => a.localeCompare(b))
  lines.push(`${scope} (${items.length})`)
  for (const [pattern, meta] of items) {
    lines.push(`  ${pattern}${meta.dynamic ? ' [dynamic]' : ''}`)
  }
  lines.push('')
}
const inventory = lines.join('\n').trimEnd()

// ---- E2E coverage ---------------------------------------------------------

const E2E_DIR = join(ROOT, 'tests', 'e2e')

/** Recursively collect every `.ts` file under `dir`. */
function collectTsFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full))
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      files.push(full)
    }
  }
  return files.sort()
}

function skipWhitespace(content, index) {
  let i = index
  while (i < content.length && /\s/.test(content[i])) i += 1
  return i
}

/** Read a template literal starting at the opening backtick, replacing `${…}` with `*`. */
function readTemplateLiteral(content, start) {
  let i = start + 1
  let body = ''
  while (i < content.length) {
    const ch = content[i]
    if (ch === '\\') {
      body += content.slice(i, i + 2)
      i += 2
      continue
    }
    if (ch === '`') {
      return { pattern: body, end: i + 1 }
    }
    if (ch === '$' && content[i + 1] === '{') {
      let depth = 1
      let j = i + 2
      let inString = null
      while (j < content.length && depth > 0) {
        const c = content[j]
        if (inString) {
          if (c === '\\') {
            j += 2
            continue
          }
          if (c === inString) inString = null
        } else if (c === "'" || c === '"' || c === '`') {
          inString = c
        } else if (c === '{') {
          depth += 1
        } else if (c === '}') {
          depth -= 1
        }
        j += 1
      }
      body += '*'
      i = j
      continue
    }
    body += ch
    i += 1
  }
  return { pattern: body, end: i, unterminated: true }
}

/** Read a quoted string literal starting at the opening quote. */
function readQuotedLiteral(content, start) {
  const quote = content[start]
  let i = start + 1
  let value = ''
  while (i < content.length) {
    const ch = content[i]
    if (ch === '\\') {
      value += content[i + 1] ?? ''
      i += 2
      continue
    }
    if (ch === quote) {
      return { pattern: value, end: i + 1 }
    }
    value += ch
    i += 1
  }
  return { pattern: value, end: i, unterminated: true }
}

/**
 * Find every `getByTestId(...)` call and parse its argument. Only a single
 * quoted string literal or a single template literal is accepted.
 */
function extractGetByTestIdCalls(content, rel) {
  const calls = []
  const needle = 'getByTestId'
  let searchFrom = 0
  while (searchFrom < content.length) {
    const at = content.indexOf(needle, searchFrom)
    if (at === -1) break
    searchFrom = at + needle.length

    let i = skipWhitespace(content, searchFrom)
    if (content[i] !== '(') continue
    const openParen = i
    i = skipWhitespace(content, i + 1)
    const line = lineOf(content, at)
    const location = `${rel}:${line}`

    const first = content[i]
    let parsed = null
    if (first === "'" || first === '"' || first === '`') {
      parsed = first === '`' ? readTemplateLiteral(content, i) : readQuotedLiteral(content, i)
    }

    if (!parsed) {
      violations.push(
        `${location}: getByTestId argument must be a quoted string literal or template literal`,
      )
      continue
    }

    let after = skipWhitespace(content, parsed.end)
    if (parsed.unterminated) {
      violations.push(`${location}: unterminated getByTestId string literal`)
      continue
    }
    if (content[after] !== ')') {
      violations.push(
        `${location}: getByTestId argument must be a single literal (no concatenation or extra expressions)`,
      )
      continue
    }

    const pattern = parsed.pattern
    calls.push({
      pattern,
      normalized: pattern.replace(/\*/g, 'x'),
      literal: !pattern.includes('*'),
      location,
      openParen,
    })
    searchFrom = after + 1
  }
  return calls
}

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const dynamicRegexFor = (pattern) =>
  new RegExp(`^${pattern.split('*').map(escapeRegex).join('[a-z0-9-]+')}$`)

let coverageReport = null

if (requireCoverage && !listOnly) {
  const specCalls = []
  if (existsSync(E2E_DIR)) {
    for (const file of collectTsFiles(E2E_DIR)) {
      const rel = relative(ROOT, file)
      const content = readFileSync(file, 'utf8')
      specCalls.push(...extractGetByTestIdCalls(content, rel))
    }
  }

  const coveredStatic = new Set()
  const coveredDynamic = new Set()
  const unknownIds = []

  for (const call of specCalls) {
    const matchesStatic = call.literal && staticValues.has(call.pattern)
    if (matchesStatic) coveredStatic.add(call.pattern)

    let matchesDynamic = false
    for (const pattern of dynamicPatterns) {
      if (dynamicRegexFor(pattern).test(call.normalized)) {
        coveredDynamic.add(pattern)
        matchesDynamic = true
      }
    }

    if (!matchesStatic && !matchesDynamic) {
      unknownIds.push(`${call.location}: unknown spec testid "${call.pattern}"`)
    }
  }

  const missingStatic = [...staticValues.keys()].filter((id) => !coveredStatic.has(id)).sort()
  const missingDynamic = [...dynamicPatterns].filter((p) => !coveredDynamic.has(p)).sort()

  coverageReport = {
    specCount: specCalls.length,
    coveredStatic,
    coveredDynamic,
    unknownIds,
    missingStatic,
    missingDynamic,
  }

  for (const message of unknownIds) violations.push(message)
}

if (!listOnly && violations.length > 0) {
  console.error(`Testid check failed with ${violations.length} violation(s):`)
  for (const violation of violations) console.error(`  - ${violation}`)
  console.error('')
}

console.log(inventory)

if (coverageReport) {
  const lines = []
  lines.push('')
  lines.push(`E2E testid coverage (${coverageReport.specCount} getByTestId calls)`)
  lines.push(
    `  static ids covered: ${coverageReport.coveredStatic.size}/${staticValues.size}`,
  )
  lines.push(
    `  dynamic patterns covered: ${coverageReport.coveredDynamic.size}/${dynamicPatterns.size}`,
  )
  if (coverageReport.missingStatic.length > 0) {
    lines.push(`  missing static ids: ${coverageReport.missingStatic.join(', ')}`)
  }
  if (coverageReport.missingDynamic.length > 0) {
    lines.push(`  missing dynamic patterns: ${coverageReport.missingDynamic.join(', ')}`)
  }
  if (coverageReport.unknownIds.length > 0) {
    lines.push(`  unknown spec ids: ${coverageReport.unknownIds.length}`)
  }
  console.log(lines.join('\n'))
}

if (!listOnly && violations.length > 0) {
  process.exit(1)
}
if (
  coverageReport &&
  (coverageReport.missingStatic.length > 0 ||
    coverageReport.missingDynamic.length > 0 ||
    coverageReport.unknownIds.length > 0)
) {
  process.exit(1)
}
process.exit(0)
