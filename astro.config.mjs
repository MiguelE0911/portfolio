import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';

const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const site =
  SITE_URL ||
  (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:4321';

export default defineConfig({
  site,
  trailingSlash: 'always',
  i18n: { defaultLocale: 'es', locales: ['es', 'en'] },
  integrations: [svelte(), sitemap()],
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-bricolage',
      weights: ['200 800'],
      styles: ['normal'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Instrument Sans',
      cssVariable: '--font-instrument',
      weights: ['400 700'],
      styles: ['normal'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // Three.js supera el aviso de 500 kB, pero se descarga aparte. El límite real es `npm run budget`.
    build: { chunkSizeWarningLimit: 900 },
  },
});
