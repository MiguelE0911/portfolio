---
title: Kobra
summary: 'Sistema de cuentas por cobrar para escritorio: clientes, facturas a crédito, pagos y antigüedad de saldos.'
order: 5
year: 2026
cover: coil
tribute: { album: Metallica, artist: Metallica }
languages: ['C#']
stack: ['.NET 10', 'WinForms', 'ADO.NET', 'SQL Server']
role: Líder del proyecto
tracks:
  - 'Límite de crédito comprobado antes de facturar'
  - 'Pagos totales o parciales aplicados a cada factura'
  - 'Antigüedad de saldos en cinco tramos'
  - 'Cálculo automático del ITBMS'
  - 'Se puede operar por completo con el teclado'
repo: https://github.com/MiguelE0911/kobra
---

## Cara A: qué resuelve

Vender a crédito obliga a saber quién debe, cuánto y desde cuándo. Kobra lo muestra al abrirse y rechaza las facturas que superan el límite del cliente.

## Cara B: cómo está hecho

Tiene cuatro capas: interfaz, negocio, datos y entidades. El saldo siempre se calcula a partir de los pagos registrados, y las facturas y los pagos se anulan con un motivo en lugar de borrarse, así que el historial queda completo.
