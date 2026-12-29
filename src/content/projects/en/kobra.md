---
title: Kobra
summary: 'Desktop accounts-receivable system: customers, credit invoices, payments and balance aging.'
order: 5
year: 2026
cover: coil
tribute: { album: Metallica, artist: Metallica }
languages: ['C#']
stack: ['.NET 10', 'WinForms', 'ADO.NET', 'SQL Server']
role: Project lead
tracks:
  - 'Credit limit checked before invoicing'
  - 'Full or partial payments applied to each invoice'
  - 'Balance aging in five brackets'
  - 'Automatic ITBMS tax calculation'
  - 'Fully operable from the keyboard'
repo: https://github.com/MiguelE0911/kobra
---

## Side A: what it solves

Selling on credit means knowing who owes what, and since when. Kobra shows it as soon as it opens and rejects invoices that exceed the customer’s limit.

## Side B: how it is built

It has four layers: interface, business, data and entities. Balances are always calculated from recorded payments, and invoices and payments are voided with a reason instead of deleted, so the history stays complete.
