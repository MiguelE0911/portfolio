---
title: DevMatch
summary: 'Web platform that matches developers with software projects and supports the team as it forms.'
order: 1
year: 2026
cover: handshake
tribute: { album: 'Wish You Were Here', artist: 'Pink Floyd' }
languages: ['Python']
stack: ['Django', 'PostgreSQL', 'Tailwind CSS', 'OAuth 2.0', 'GitHub Actions']
role: Integrator and infrastructure lead
tracks:
  - 'Matches project creators with collaborators'
  - 'Sign-in with OAuth 2.0 and PKCE'
  - 'Audit log and soft deletes'
  - '2,161 automated tests in continuous integration'
---

## Side A: what it solves

People with an idea need a team, and people who want to contribute need to know where they fit. DevMatch brings both together and supports the process from open role to collaboration.

## Side B: how it is built

It is a modular monolith in Django with explicit service layers and state machines. Critical rules also live in PostgreSQL as triggers, so a bug in the application cannot corrupt the data. Every change goes through GitHub Actions before it is merged.
