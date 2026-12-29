---
title: CoreSync
summary: 'Aplicación de escritorio para administrar y monitorear un equipo Windows por red, con evidencia de cada operación.'
order: 3
year: 2026
cover: pulse
tribute: { album: 'Unknown Pleasures', artist: 'Joy Division' }
languages: ['Python']
stack: ['PySide6', 'WinRM', 'SMB', 'SSH', 'pytest']
role: Líder del proyecto
tracks:
  - 'Monitoreo y administración remota por red local'
  - 'Respaldos verificados con SHA-256'
  - 'Contraseñas en el Administrador de credenciales de Windows'
  - 'Funciona con una cuenta estándar, sin ser administrador'
  - '185 pruebas con pytest'
repo: https://github.com/MiguelE0911/core-sync
---

## Cara A: qué resuelve

Administrar un equipo a distancia exige confiar en que cada acción se completó. CoreSync ejecuta la operación y conserva una evidencia que se puede comprobar después.

## Cara B: cómo está hecho

Los comandos viajan por PSRP sobre WinRM con mensajes cifrados, y los archivos por SMB. OpenSSH con SFTP queda como alternativa. La aplicación se distribuye como un único ejecutable, que se prueba a sí mismo al empaquetarse.
