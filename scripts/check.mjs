// Ejecuta en paralelo las comprobaciones que no dependen entre sí.
import { spawn, spawnSync } from 'node:child_process';

const tasks = ['lint', 'format:check', 'types:astro', 'types:svelte', 'test:unit'];

// En un clon limpio faltan los tipos de `astro:content`, que svelte-check necesita.
const sync = spawnSync('npx astro sync', { shell: true, encoding: 'utf8' });
if (sync.status !== 0) {
  console.log(`FALLA astro sync\n${sync.stdout}${sync.stderr}`);
  process.exit(1);
}

const results = await Promise.all(
  tasks.map(
    (task) =>
      new Promise((resolve) => {
        const start = Date.now();
        const child = spawn(`npm run --silent ${task}`, { shell: true });
        let output = '';
        child.stdout.on('data', (d) => (output += d));
        child.stderr.on('data', (d) => (output += d));
        child.on('close', (code) => {
          console.log(
            `${code === 0 ? 'OK   ' : 'FALLA'} ${task} (${((Date.now() - start) / 1000).toFixed(1)} s)`,
          );
          if (code !== 0) console.log(output);
          resolve(code);
        });
      }),
  ),
);
process.exit(results.some((code) => code !== 0) ? 1 : 0);
