// Renders the site's React components in Node for tests: bundles an entry
// with esbuild (it comes with Vite — no new dependency) and imports it.
// CSS and images become empty modules; React stays the project's own.
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

// A localStorage for components that read it; `.broken = true` makes it throw.
export function fakeStorage() {
  const map = new Map()
  const s = {
    map,
    broken: false,
    getItem: (k) => { if (s.broken) throw new Error('blocked'); return map.has(k) ? map.get(k) : null },
    setItem: (k, v) => { if (s.broken) throw new Error('blocked'); map.set(k, String(v)) },
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  }
  return s
}

// `entry` is JSX source; its imports are relative to the project root.
export async function bundle(entry) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'siloona-ui-'))
  const out = path.join(dir, 'ui.mjs')
  await build({
    stdin: { contents: entry, resolveDir: ROOT, loader: 'jsx' },
    bundle: true, format: 'esm', platform: 'node', outfile: out, jsx: 'automatic', logLevel: 'silent',
    loader: { '.js': 'jsx', '.css': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty', '.jpeg': 'empty', '.svg': 'empty', '.mp3': 'empty', '.woff2': 'empty' },
    define: { 'import.meta.env': '{}' },
    // the router's CommonJS build requires React: give the ESM bundle a require()
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    external: ['react', 'react-dom', 'react-dom/server', '@supabase/supabase-js'],
  })
  // the externals resolve from the project's node_modules
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'), 'junction')
  return import(pathToFileURL(out).href)
}
