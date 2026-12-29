---
title: Vuelto
summary: 'App de finanzas personales para Android: cuentas, tarjetas y presupuestos, sin anuncios ni servidores.'
order: 2
year: 2026
cover: currents
tribute: { album: Currents, artist: 'Tame Impala' }
languages: ['Kotlin']
stack: ['Kotlin Multiplatform', 'Jetpack Compose', 'Material 3', 'SQLDelight', 'SQLite']
role: Desarrollo completo
tracks:
  - 'Cuentas, ciclo de tarjetas y presupuestos mensuales'
  - 'Movimientos recurrentes y cuotas que se registran solos'
  - 'Respaldo automático e importación desde .xlsx'
  - 'Acceso con contraseña, huella o rostro'
  - '93 pruebas automatizadas'
repo: https://github.com/MiguelE0911/vuelto
download: https://github.com/MiguelE0911/vuelto/releases/latest/download/vuelto.apk
---

## Cara A: qué resuelve

Saber en qué se va el dinero no debería exigir entregar esos datos a nadie. Vuelto los guarda en el teléfono y empieza vacía: cada persona crea sus propias cuentas y categorías.

## Cara B: cómo está hecho

La lógica vive en un módulo de Kotlin Multiplatform, separado de la interfaz en Jetpack Compose. Los montos se guardan en centavos enteros, sin errores de redondeo. Importar un historial o restaurar un respaldo es todo o nada: si algo falla, no cambia ningún dato.
