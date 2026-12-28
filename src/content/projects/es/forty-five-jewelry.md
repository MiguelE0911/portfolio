---
title: Forty Five Jewelry
summary: 'Tienda en línea para una joyería de David, Chiriquí, con un visualizador de anillos en 3D.'
order: 5
year: 2026
cover: owl
tribute: { album: 'Diamond Eyes', artist: 'Deftones' }
languages: ['TypeScript']
stack: ['Next.js', 'Supabase', 'Three.js', 'Vercel']
role: Líder del proyecto
tracks:
  - 'Anillo en 3D con cambio de material en tiempo real'
  - 'Catálogo por categorías y pedidos en línea'
  - 'Reserva atómica de existencias'
  - 'Límite de solicitudes en varias capas'
demo: https://forty-five-jewelry.vercel.app/
---

## Cara A: qué resuelve

Una joyería local necesitaba mostrar sus piezas y recibir pedidos en línea. El visualizador 3D permite ver el anillo desde cualquier ángulo y comparar materiales antes de pedir.

## Cara B: cómo está hecho

La reserva de existencias se ejecuta dentro de la base de datos como una sola operación, de modo que dos personas no pueden comprar a la vez la última pieza. La interfaz usa Next.js y Three.js, y los datos viven en Supabase.
