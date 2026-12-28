/** Mota de polvo. Las posiciones van de 0 a 1 dentro del contenedor. */
export interface Mote {
  char: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

const CHARS = '..::*+·';
const MAX_MOTES = 90;

/** Levanta polvo a lo largo del borde superior `edge`. `speed` son discos por segundo. */
export function raiseDust(motes: Mote[], edge: number, speed: number, random = Math.random) {
  const amount = Math.min(22 + Math.round(Math.abs(speed) * 3), 40, MAX_MOTES - motes.length);
  for (let i = 0; i < amount; i++) {
    motes.push({
      char: CHARS[Math.floor(random() * CHARS.length)]!,
      x: 0.2 + random() * 0.6,
      y: edge + random() * 0.05,
      vx: (random() - 0.5) * 0.35,
      vy: -0.12 - random() * 0.4,
      age: 0,
      life: 0.7 + random() * 0.9,
    });
  }
}

/** Avanza las motas y devuelve las que siguen vivas. */
export function stepDust(motes: Mote[], delta: number): Mote[] {
  for (const mote of motes) {
    mote.age += delta;
    mote.vy += 0.5 * delta;
    mote.vx *= Math.exp(-1.2 * delta);
    mote.x += mote.vx * delta;
    mote.y += mote.vy * delta;
  }
  return motes.filter((mote) => mote.age < mote.life);
}
