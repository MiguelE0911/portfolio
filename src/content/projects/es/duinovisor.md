---
title: DuinoVisor
summary: 'Control de una placa Arduino desde el escritorio o el celular, pensado para quien nunca ha usado una.'
order: 4
year: 2026
cover: prism
tribute: { album: 'The Dark Side of the Moon', artist: 'Pink Floyd' }
languages: ['Python', 'C++', 'JavaScript']
stack: ['Arduino', 'Tkinter', 'pyserial', 'Web Bluetooth', 'PWA']
role: Visuales interactivas de escritorio y app móvil completa
tracks:
  - 'Detecta la placa y se conecta sola'
  - 'Protoboard interactiva y semáforo 3D que reflejan el Arduino'
  - 'Temperatura y humedad en vivo, con alarmas'
  - 'App móvil por Web Bluetooth que funciona sin conexión'
  - '292 pruebas con pytest y 87 con Node'
repo: https://github.com/MiguelE0911/duino-visor
demo: https://miguele0911.github.io/duino-visor/
---

## Cara A: qué resuelve

Controlar un Arduino suele exigir saber programarlo. DuinoVisor lo reemplaza por controles visuales: encender LEDs, reproducir secuencias o leer un sensor sin escribir código.

## Cara B: cómo está hecho

El firmware en C++ no usa esperas bloqueantes: todo se coordina con millis(). La aplicación está organizada en capas y una prueba automática impide que se salten. Un simulador permite usarla sin la placa.
