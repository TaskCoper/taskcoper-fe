/**
 * Deterministic verification for the promotion popup `href` gate (this repo has no test runner).
 *
 *   node scripts/verify-promotion-href.mjs
 *
 * Runs the real `isSafeHref` and the real save-time schema (`promotionPopupFormSchema`) under a TS transpile, so the
 * checks fail when the behavior changes, not when the text does. The corpus mirrors the storefront's
 * (`features/promotions/href.ts` in hoatheomua-fe), which re-checks the same value on render. Each negative control
 * edits the source in memory and must flip the check it names.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const nativeRequire = createRequire(resolve(root, 'package.json'))
const ts = nativeRequire('typescript')
const CONFIGS = 'src/tenants/hoa-theo-mua/features/configs'
const PALETTE = `${CONFIGS}/promotion-popup-palette.ts`
const VALIDATIONS = `${CONFIGS}/validations.ts`

const createLoader = (mutate) => {
  const cache = new Map()
  const resolveFile = (base) => {
    for (const extension of ['.ts', '.tsx', '/index.ts'])
      try {
        readFileSync(base + extension)
        return base + extension
      } catch {}
    throw new Error(`cannot resolve ${relative(root, base)}`)
  }
  const load = (file) => {
    const path = /\.tsx?$/.test(file) ? resolve(root, file) : resolveFile(resolve(root, file))
    if (cache.has(path)) return cache.get(path).exports
    const loaded = { exports: {} }
    cache.set(path, loaded)
    let text = readFileSync(path, 'utf8')
    for (const [anchor, replacement] of mutate[relative(root, path)] ?? []) {
      assert.equal(text.split(anchor).length, 2, `mutation anchor must occur exactly once: ${anchor}`)
      text = text.replace(anchor, replacement)
    }
    const source = ts.transpileModule(text, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
    }).outputText
    const req = (name) => {
      if (name.startsWith('@/')) return load(`src/${name.slice(2)}`)
      if (name.startsWith('.')) return load(relative(root, resolve(dirname(path), name)))
      return nativeRequire(name)
    }
    vm.runInThisContext(`(function(require,module,exports){${source}\n})`, { filename: path })(
      req,
      loaded,
      loaded.exports
    )
    return loaded.exports
  }
  return load
}

const origin = 'https://cms-site.example.invalid'
const host = 'evil.example.invalid'
const leavesSite = (path) => new URL(path, `${origin}/x`).origin !== origin

const REJECTED = [
  `//${host}`,
  `\\\\${host}`,
  `/\\${host}`,
  `\\/${host}`,
  'javascript:alert(1)',
  'JaVaScRiPt:alert(1)',
  ' javascript:alert(1)',
  'java\tscript:alert(1)',
  'data:text/html,x',
  'vbscript:x',
  `\t//${host}`
]
// Internal-looking href with a tab / newline after the first slash: the URL parser drops it and reads `//host`.
const INJECTED = [`/\t/${host}`, `/\n/${host}`, `/\r/${host}`, `/\t\t/${host}`, `/\t\n/${host}`]
const ACCEPTED = [
  '',
  '/',
  '/products',
  '/delivery?x=1#a',
  '/a//b',
  `/%2F%2F${host}`,
  `/..//${host}`,
  'https://shop.example.invalid/x'
]

const t = (key) => key
const itemWith = (href) => ({
  id: 'p1',
  image: 'https://img.example.invalid/a.png',
  href,
  openInNewTab: false,
  alt: { vi: 'Ten', en: '' },
  startDate: null,
  endDate: null,
  enabled: true,
  pages: []
})
const parse = (load, href) => {
  const { POPUP_FREQUENCIES } = load(`${CONFIGS}/types`)
  const { promotionPopupFormSchema } = load(VALIDATIONS)
  return promotionPopupFormSchema(t).safeParse({
    section: { enabled: true, frequency: POPUP_FREQUENCIES[0], pages: [] },
    items: [itemWith(href)]
  })
}
const rejectedAtHref = (result) =>
  !result.success &&
  result.error.issues.some((issue) => issue.path.join('.') === 'items.0.href' && issue.message.includes('hrefInvalid'))

const checks = [
  {
    id: 'CMS-HREF.1',
    title: 'the gate rejects protocol-relative, backslash and script-scheme hrefs',
    run: (load) => {
      const { isSafeHref } = load(PALETTE)
      const accepted = REJECTED.filter((href) => isSafeHref(href))
      assert.ok(accepted.length === 0, `accepted: ${accepted.map((href) => JSON.stringify(href)).join(', ')}`)
    }
  },
  {
    id: 'CMS-HREF.2',
    title: 'the gate rejects an internal-looking href with a tab / CR / LF after the first slash',
    run: (load) => {
      const { isSafeHref } = load(PALETTE)
      const accepted = INJECTED.filter((href) => isSafeHref(href))
      assert.ok(
        accepted.length === 0,
        `${accepted.length}/${INJECTED.length} accepted, they resolve to //${host}: ${accepted.map((href) => JSON.stringify(href)).join(', ')}`
      )
    }
  },
  {
    id: 'CMS-HREF.3',
    title: 'legitimate hrefs stay accepted (empty = no link, internal paths, odd same-origin paths, http/https)',
    run: (load) => {
      const { isSafeHref } = load(PALETTE)
      const refused = ACCEPTED.filter((href) => !isSafeHref(href))
      assert.ok(refused.length === 0, `refused: ${refused.map((href) => JSON.stringify(href)).join(', ')}`)
    }
  },
  {
    id: 'CMS-HREF.4',
    title: 'saving a promotion with an injected href fails validation at items.0.href',
    run: (load) => {
      const notRejected = INJECTED.filter((href) => !rejectedAtHref(parse(load, href)))
      assert.ok(
        notRejected.length === 0,
        `saved without error: ${notRejected.map((href) => JSON.stringify(href)).join(', ')}`
      )
    }
  },
  {
    id: 'CMS-HREF.5',
    title:
      'saving a promotion with a legitimate href still succeeds, and every internal path the schema accepts stays on the site',
    run: (load) => {
      for (const href of ['', '/delivery', '/b2b?x=1#a', 'https://shop.example.invalid/x'])
        assert.equal(parse(load, href).success, true, JSON.stringify(href))
      const leaking = [...REJECTED, ...INJECTED, ...ACCEPTED].filter(
        (href) => parse(load, href).success && href.trim().startsWith('/') && leavesSite(href.trim())
      )
      assert.ok(
        leaking.length === 0,
        `accepted but leaves the site: ${leaking.map((href) => JSON.stringify(href)).join(', ')}`
      )
    }
  },
  {
    id: 'CMS-HREF.6',
    title: 'detector control: a naive gate (starts with "/") leaks and is flagged, the real gate is not',
    run: (load) => {
      const naive = (href) => href.trim().startsWith('/')
      assert.ok(
        [...REJECTED, ...INJECTED].filter(
          (href) => naive(href) && href.trim().startsWith('/') && leavesSite(href.trim())
        ).length >= 5
      )
      const { isSafeHref } = load(PALETTE)
      assert.equal(
        [...REJECTED, ...INJECTED].filter(
          (href) => isSafeHref(href) && href.trim().startsWith('/') && leavesSite(href.trim())
        ).length,
        0
      )
    }
  }
]

const TAB_GUARD = '  if (/[\\t\\n\\r]/.test(value)) return false\n'
const mutations = [
  {
    id: 'M1',
    file: PALETTE,
    anchor: TAB_GUARD,
    replace: '',
    flips: ['CMS-HREF.2', 'CMS-HREF.4', 'CMS-HREF.5', 'CMS-HREF.6'],
    note: 'regression: tab/CR/LF guard removed'
  },
  {
    id: 'M2',
    file: PALETTE,
    anchor: 'if (/^[/\\\\]{2}/.test(value)) return false',
    replace: '',
    flips: ['CMS-HREF.1'],
    note: 'protocol-relative guard removed'
  },
  {
    id: 'M3',
    file: PALETTE,
    anchor: "['http:', 'https:']",
    replace: "['http:', 'https:', 'javascript:']",
    flips: ['CMS-HREF.1'],
    note: 'javascript: allowed'
  },
  {
    id: 'M4',
    file: VALIDATIONS,
    anchor: 'if (!isSafeHref(item.href)) {',
    replace: 'if (false) {',
    flips: ['CMS-HREF.4'],
    note: 'save-time check disabled'
  },
  {
    id: 'M5',
    file: PALETTE,
    anchor: "return ['http:', 'https:'].includes(new URL(value).protocol)",
    replace: 'return false',
    flips: ['CMS-HREF.3', 'CMS-HREF.5'],
    note: 'absolute http(s) refused'
  }
]

const run = (mutate) =>
  checks.map((check) => {
    try {
      check.run(createLoader(mutate))
      return { check, ok: true }
    } catch (error) {
      return { check, ok: false, error }
    }
  })

let failed = 0
const baseline = run({})
for (const { check, ok, error } of baseline) {
  if (!ok) failed += 1
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${check.id}  ${check.title}`)
  if (!ok) console.log(`      ${String(error.message).split('\n')[0]}`)
}

const covered = new Set()
let undetected = 0
for (const mutation of mutations) {
  const changed = run({ [mutation.file]: [[mutation.anchor, mutation.replace]] })
    .filter(({ ok }, i) => ok !== baseline[i].ok)
    .map(({ check }) => check.id)
  mutation.flips.forEach((id) => covered.add(id))
  const missing = mutation.flips.filter((id) => !changed.includes(id))
  if (missing.length) {
    undetected += 1
    console.log(
      `MUTATION NOT DETECTED ${mutation.id}: expected ${missing.join(',')} to change, changed=[${changed.join(',')}] (${mutation.note})`
    )
  }
}
const vacuous = checks.filter(({ id }) => !covered.has(id)).map(({ id }) => id)
console.log(
  `\n${checks.length} checks, ${checks.length - failed} pass; ${mutations.length - undetected}/${mutations.length} negative-control mutations detected`
)
if (vacuous.length) console.log(`checks no mutation can flip: ${vacuous.join(', ')}`)
if (failed || undetected || vacuous.length) process.exit(1)
