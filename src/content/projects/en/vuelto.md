---
title: Vuelto
summary: 'Personal finance app for Android: accounts, credit cards and budgets, with no ads or servers.'
order: 2
year: 2026
cover: currents
tribute: { album: Currents, artist: 'Tame Impala' }
languages: ['Kotlin']
stack: ['Kotlin Multiplatform', 'Jetpack Compose', 'Material 3', 'SQLDelight', 'SQLite']
role: Sole developer
tracks:
  - 'Accounts, credit card cycles and monthly budgets'
  - 'Recurring transactions and installments that record themselves'
  - 'Automatic backups and .xlsx import'
  - 'Access with password, fingerprint or face'
  - '93 automated tests'
repo: https://github.com/MiguelE0911/vuelto
download: https://github.com/MiguelE0911/vuelto/releases/latest/download/vuelto.apk
---

## Side A: what it solves

Knowing where your money goes should not require handing that data to anyone. Vuelto keeps it on the phone and starts empty: each person creates their own accounts and categories.

## Side B: how it is built

The logic lives in a Kotlin Multiplatform module, separate from the Jetpack Compose interface. Amounts are stored as whole cents, with no rounding errors. Importing a history or restoring a backup is all or nothing: if anything fails, no data changes.
