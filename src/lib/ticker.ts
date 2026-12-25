/** Único reloj de animación del sitio. Se detiene solo cuando nadie lo usa. */
export type TickCallback = (deltaSeconds: number, now: number) => void;

interface Subscriber {
  callback: TickCallback;
  interval: number;
  last: number;
}

const subscribers = new Set<Subscriber>();
let frame = 0;

function loop(now: number) {
  frame = requestAnimationFrame(loop);
  for (const sub of subscribers) {
    const elapsed = now - sub.last;
    // Tolerancia de 1 ms: evita perder fotogramas por redondeo.
    if (elapsed < sub.interval - 1) continue;
    sub.last = now;
    // Tras una pausa larga (pestaña oculta) no se salta de golpe.
    sub.callback(Math.min(elapsed, 100) / 1000, now);
  }
}

export function onTick(callback: TickCallback, fps = 60): () => void {
  const sub: Subscriber = {
    callback,
    interval: fps >= 60 ? 0 : 1000 / fps,
    last: performance.now(),
  };
  subscribers.add(sub);
  if (subscribers.size === 1) frame = requestAnimationFrame(loop);
  return () => {
    if (subscribers.delete(sub) && subscribers.size === 0) cancelAnimationFrame(frame);
  };
}
