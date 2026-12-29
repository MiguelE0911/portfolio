---
title: CoreSync
summary: 'Desktop app to manage and monitor a Windows machine over the network, with evidence of every operation.'
order: 3
year: 2026
cover: pulse
tribute: { album: 'Unknown Pleasures', artist: 'Joy Division' }
languages: ['Python']
stack: ['PySide6', 'WinRM', 'SMB', 'SSH', 'pytest']
role: Project lead
tracks:
  - 'Remote monitoring and administration over a local network'
  - 'Backups verified with SHA-256'
  - 'Passwords kept in Windows Credential Manager'
  - 'Works with a standard account, no administrator needed'
  - '185 pytest tests'
repo: https://github.com/MiguelE0911/core-sync
---

## Side A: what it solves

Managing a machine remotely means trusting that each action really finished. CoreSync runs the operation and keeps evidence that can be checked later.

## Side B: how it is built

Commands travel through PSRP over WinRM with encrypted messages, and files through SMB. OpenSSH with SFTP is available as an alternative. The app ships as a single executable that tests itself when it is packaged.
