import { describe, expect, it } from 'vitest'
import sr from './locales/sr'
import { defaultNS } from './index'

// Static check: every literal key passed to t() exists in the Serbian bundle
// (the parity test in i18n.test.ts then guarantees English has it too).
// A missing key renders as the raw key text in the UI, e.g. "stats.client".
//
// Namespace resolution per call: an explicit "ns:key" prefix must exist in that
// namespace. Otherwise the key must exist in one of the namespaces the file
// loads with useTranslation('ns' | ['ns', ...]) or in the default namespace
// (t is sometimes passed down as a prop, so call position isn't reliable).
// Skipped: dynamic keys (template literals, variables) and files that pick
// their namespace at runtime (useTranslation(someVariable)).

const bundles = sr as unknown as Record<string, Record<string, unknown>>

// Every source file's text (Vite raw import; works in Vitest without Node APIs).
const SOURCES = import.meta.glob(
  ['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}', '!/src/generated/**'],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>

function has(ns: string, key: string): boolean {
  let node: unknown = bundles[ns]
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return false
    node = (node as Record<string, unknown>)[part]
  }
  // i18next plurals: "x" resolves via "x_one"/"x_other"
  if (node === undefined) {
    const parent = key.split('.').slice(0, -1)
    const leaf = key.split('.').at(-1)!
    let p: unknown = bundles[ns]
    for (const part of parent) p = (p as Record<string, unknown>)?.[part]
    return Boolean(
      p && typeof p === 'object' && `${leaf}_other` in (p as object)
    )
  }
  return typeof node === 'string'
}

const USE_T = /useTranslation\(\s*([^)]*)\)/g
// t('key'), t("key"), i18n.t('key') — not followed by a template expression
const T_CALL = /(?<![\w$])(?:i18n\.)?t\(\s*(['"])([^'"`$]+?)\1/g

function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
}

function missingKeys(): string[] {
  const missing: string[] = []
  for (const [file, text] of Object.entries(SOURCES)) {
    const code = stripComments(text)
    const args = [...code.matchAll(USE_T)].map((m) => m[1].trim())
    const dynamicNs = args.some((a) => a !== '' && !/^\[?\s*['"]/.test(a))
    const fileNs = new Set([
      defaultNS,
      ...args.flatMap((a) =>
        [...a.matchAll(/['"]([\w-]+)['"]/g)].map((m) => m[1])
      ),
    ])
    for (const m of code.matchAll(T_CALL)) {
      const raw = m[2]
      const where = `${file.replace('/src/', '')}: ${raw}`
      if (raw.includes(':')) {
        const [ns, key] = raw.split(':') as [string, string]
        if (ns in bundles && !has(ns, key)) missing.push(where)
        continue
      }
      if (dynamicNs) continue
      if (![...fileNs].some((ns) => ns in bundles && has(ns, raw))) {
        missing.push(where)
      }
    }
  }
  return [...new Set(missing)].sort()
}

describe('translation keys used in code', () => {
  it('all exist in the locale bundles', () => {
    expect(missingKeys()).toEqual([])
  })
})
