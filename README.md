# Portafolio de Miguel Aparicio

Portafolio bilingüe de desarrollo de software. Cada proyecto se presenta como un disco: portada generativa, cara A (qué resuelve), cara B (cómo está hecho) y un tocadiscos que sigue girando mientras navegas.

## Tecnologías

Astro, Svelte, Tailwind CSS, TypeScript y Threlte (Three.js). Pruebas con Vitest, Playwright y axe.

## Puesta en marcha

Requiere Node.js 22.23.4 o superior.

```bash
npm install
npm run dev
```

## Comprobaciones

| Comando            | Qué hace                                              |
| ------------------ | ----------------------------------------------------- |
| `npm run check`    | Lint, formato, tipos y pruebas unitarias, en paralelo |
| `npm run build`    | Compila el sitio en `dist/`                           |
| `npm run test:e2e` | Pruebas en móvil y escritorio (requiere un build)     |
| `npm run budget`   | Límite de JavaScript por página (requiere un build)   |
| `npm run shots`    | Capturas para revisión visual (requiere un build)     |

La primera vez, instala el navegador de pruebas con `npx playwright install chromium`.

## Ramas

| Rama      | Uso                                 | Despliegue   |
| --------- | ----------------------------------- | ------------ |
| `main`    | Versión publicada. Solo por PR      | Producción   |
| `develop` | Trabajo diario                      | Ninguno      |
| `feat/*`  | Cambios grandes, con PR a `develop` | Ninguno      |
| `preview` | Copia de otra rama para probarla    | Vista previa |

Para probar `develop` en un celular: `git push --force origin develop:preview`.

## Despliegue

El sitio es estático. Define `SITE_URL` con el dominio público; en Vercel se detecta automáticamente.
