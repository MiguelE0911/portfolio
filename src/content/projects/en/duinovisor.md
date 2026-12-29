---
title: DuinoVisor
summary: 'Control an Arduino board from a desktop or a phone, designed for people who have never used one.'
order: 4
year: 2026
cover: prism
tribute: { album: 'The Dark Side of the Moon', artist: 'Pink Floyd' }
languages: ['Python', 'C++', 'JavaScript']
stack: ['Arduino', 'Tkinter', 'pyserial', 'Web Bluetooth', 'PWA']
role: Interactive desktop visuals and the entire mobile app
tracks:
  - 'Detects the board and connects by itself'
  - 'Interactive breadboard and 3D traffic light that mirror the Arduino'
  - 'Live temperature and humidity, with alarms'
  - 'Mobile app over Web Bluetooth that works offline'
  - '292 pytest and 87 Node tests'
repo: https://github.com/MiguelE0911/duino-visor
demo: https://miguele0911.github.io/duino-visor/
---

## Side A: what it solves

Controlling an Arduino usually means knowing how to program it. DuinoVisor replaces that with visual controls: turn on LEDs, play sequences or read a sensor without writing code.

## Side B: how it is built

The C++ firmware never blocks while waiting: everything is coordinated with millis(). The app is organized in layers, and an automated test stops anyone from bypassing them. A simulator makes it usable without the board.
