// Comprueba que la CSP de vercel.json autorice exactamente los scripts en línea del build.
// `npm run csp -- --write` la actualiza. Sin --write, falla si está desfasada: así un
// despliegue nunca sale con scripts bloqueados ni con permisos que ya no hacen falta.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { format } from 'prettier';

const DATA_TYPES = /type="(application\/(ld\+)?json|speculationrules)"/;
const hashes = new Set();
for (const file of readdirSync('dist', { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(`dist/${file}`, 'utf8');
  if (/<[a-z][^>]*\son[a-z]+=/i.test(html))
    throw new Error(`Evento en línea en ${file}: la CSP lo bloquea`);
  for (const [, attributes, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attributes) || DATA_TYPES.test(attributes)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  }
}
if (!hashes.size) throw new Error('No se encontraron scripts en línea: ¿falta el build?');

const policy = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].sort().join(' ')}`,
  // Svelte, Threlte y las transiciones aplican estilos en línea.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const header = config.headers[0].headers.find((h) => h.key === 'Content-Security-Policy');
if (header.value === policy) {
  console.log(`OK    CSP al día (${hashes.size} scripts en línea)`);
} else if (process.argv.includes('--write')) {
  header.value = policy;
  writeFileSync(
    'vercel.json',
    await format(JSON.stringify(config), { parser: 'json', printWidth: 100 }),
  );
  console.log(`CSP actualizada (${hashes.size} scripts en línea)`);
} else {
  console.error('FALLA La CSP no coincide con el build. Ejecuta: npm run csp -- --write');
  process.exit(1);
}
