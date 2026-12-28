---
title: Forty Five Jewelry
summary: 'Online store for a jewelry business in David, Chiriquí, with a 3D ring viewer.'
order: 5
year: 2026
cover: owl
tribute: { album: 'Diamond Eyes', artist: 'Deftones' }
languages: ['TypeScript']
stack: ['Next.js', 'Supabase', 'Three.js', 'Vercel']
role: Project lead
tracks:
  - '3D ring with real-time material changes'
  - 'Catalog by category and online orders'
  - 'Atomic stock reservation'
  - 'Rate limiting in several layers'
demo: https://forty-five-jewelry.vercel.app/
---

## Side A: what it solves

A local jewelry business needed to show its pieces and take orders online. The 3D viewer lets customers see the ring from any angle and compare materials before ordering.

## Side B: how it is built

Stock is reserved inside the database as a single operation, so two people cannot buy the last piece at the same time. The interface uses Next.js and Three.js, and the data lives in Supabase.
