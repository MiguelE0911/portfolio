---
title: DevMatch
summary: 'Plataforma web que conecta a desarrolladores con proyectos de software y acompaña la formación del equipo.'
order: 1
year: 2026
cover: handshake
tribute: { album: 'Wish You Were Here', artist: 'Pink Floyd' }
languages: ['Python']
stack: ['Django', 'PostgreSQL', 'Tailwind CSS', 'OAuth 2.0', 'GitHub Actions']
role: Integrador y líder de infraestructura
tracks:
  - 'Conexión entre creadores de proyectos y colaboradores'
  - 'Inicio de sesión con OAuth 2.0 y PKCE'
  - 'Registro de auditoría y borrado lógico'
  - '2,161 pruebas automatizadas en integración continua'
---

## Cara A: qué resuelve

Quien tiene una idea necesita equipo, y quien quiere colaborar necesita saber dónde encaja. DevMatch reúne a ambos y acompaña el proceso desde la vacante hasta la colaboración.

## Cara B: cómo está hecho

Es un monolito modular en Django con capas de servicio explícitas y máquinas de estado. Las reglas críticas también viven en PostgreSQL, mediante triggers, para que un error en la aplicación no pueda corromper los datos. Cada cambio pasa por GitHub Actions antes de integrarse.
