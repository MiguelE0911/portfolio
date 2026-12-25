// Mide el JavaScript (gzip) que carga cada tipo de página y falla si supera el límite.
// Cuenta scripts, islas y sus imports estáticos; los import() diferidos van aparte.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, posix } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMITS_KB = { 'index.html': 60, 'proyectos/devmatch/index.html': 60 };
const sizes = new Map();
const kb = (bytes) => (bytes / 1024).toFixed(1);

function load(path) {
  if (!sizes.has(path)) {
    const source = readFileSync(`dist${path}`, 'utf8');
    const imports = [...source.matchAll(/(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+)["']/g)];
    const lazy = [...source.matchAll(/\bimport\(\s*["'`](\.{1,2}\/[^"'`]+)["'`]/g)];
    const resolve = (m) => posix.join(dirname(path), m[1]);
    sizes.set(path, {
      bytes: gzipSync(source).length,
      static: imports.map(resolve),
      lazy: lazy.map(resolve),
      three: source.includes('WebGLRenderer'),
    });
  }
  return sizes.get(path);
}

function closure(roots) {
  const seen = new Set();
  const visit = (path) => {
    if (seen.has(path)) return;
    seen.add(path);
    load(path).static.forEach(visit);
  };
  roots.forEach(visit);
  return seen;
}
const total = (paths) => [...paths].reduce((sum, p) => sum + load(p).bytes, 0);

if (!existsSync('dist/index.html')) {
  console.error('No hay build. Ejecuta antes: npm run build');
  process.exit(1);
}

let failed = false;
for (const [page, limit] of Object.entries(LIMITS_KB)) {
  const html = readFileSync(`dist/${page}`, 'utf8');
  const roots = [...html.matchAll(/(?:src|component-url|renderer-url)="(\/[^"]+\.js)"/g)].map(
    (m) => m[1],
  );
  if (!roots.length) throw new Error(`No se encontraron scripts en ${page}`);
  const initial = closure(roots);
  const bytes = total(initial);
  const hasThree = [...initial].some((p) => load(p).three);
  const ok = bytes <= limit * 1024 && !hasThree;
  failed ||= !ok;
  console.log(
    `${ok ? 'OK   ' : 'FALLA'} ${page}: ${kb(bytes)} KB de ${limit} KB${hasThree ? ' (incluye Three.js)' : ''}`,
  );
  for (const lazy of new Set([...initial].flatMap((p) => load(p).lazy))) {
    const extra = [...closure([lazy])].filter((p) => !initial.has(p));
    console.log(`      diferido ${posix.basename(lazy)}: ${kb(total(extra))} KB`);
  }
}
process.exit(failed ? 1 : 0);
