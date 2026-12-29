---
title: SIGBC
summary: 'Desktop system for cinema management and ticketing, with PDF tickets and QR codes.'
order: 7
year: 2026
cover: stands
tribute: { album: 'The College Dropout', artist: 'Kanye West' }
languages: ['Java']
stack: ['Java 21', 'JavaFX', 'CockroachDB', 'iText', 'ZXing']
role: Project lead
tracks:
  - 'Modules for customers, staff and administration'
  - 'PDF tickets with QR codes'
  - 'Sales protected by ACID transactions'
  - 'Concurrency control when booking'
repo: https://github.com/MiguelE0911/SIGBC-DS3
---

## Side A: what it solves

A cinema sells the same seats from several places at once. SIGBC brings the box office, daily operations and administration into a single application.

## Side B: how it is built

It follows the MVC pattern on Java 21. Each sale is an SQL transaction with concurrency control, so a seat cannot be sold twice. Tickets are generated with iText and ZXing.
