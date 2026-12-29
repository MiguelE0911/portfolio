---
title: SIGBC
summary: 'Sistema de escritorio para la gestión y boletería de un cine, con entradas en PDF y código QR.'
order: 7
year: 2026
cover: stands
tribute: { album: 'The College Dropout', artist: 'Kanye West' }
languages: ['Java']
stack: ['Java 21', 'JavaFX', 'CockroachDB', 'iText', 'ZXing']
role: Líder del proyecto
tracks:
  - 'Módulos para espectador, personal y administración'
  - 'Entradas en PDF con código QR'
  - 'Venta protegida con transacciones ACID'
  - 'Control de concurrencia en la reserva'
repo: https://github.com/MiguelE0911/SIGBC-DS3
---

## Cara A: qué resuelve

Un cine vende las mismas butacas desde varios puntos a la vez. SIGBC reúne la taquilla, la operación diaria y la administración en una sola aplicación.

## Cara B: cómo está hecho

Sigue el patrón MVC sobre Java 21. Cada venta es una transacción SQL con control de concurrencia, para que una butaca no se venda dos veces. Las entradas se generan con iText y ZXing.
