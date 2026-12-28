import { setCrackleRate } from '@/lib/crackle';
import { createSpin } from '@/lib/spin';
import type { VisualModule } from '@/lib/visuals/types';
import { activeDisc, playing } from '@/stores/player';

const CRUISE = (100 / 3 / 60) * Math.PI * 2; // 33⅓ rpm

/** Gira el SVG estático del disco. Se detiene si está puesto en el tocadiscos y en pausa. */
export const mount: VisualModule['mount'] = ({ host, quality }) => {
  const stage = host.closest<HTMLElement>('[data-record]')!;
  const platter = stage.querySelector<SVGElement>('[data-spin]')!;
  const slug = stage.dataset['record'];
  const cruise = () => (activeDisc.get() === slug && !playing.get() ? 0 : CRUISE);

  const spin = createSpin({
    target: host,
    cruise: cruise(),
    fps: quality === 'full' ? 60 : 30,
    onChange(angle, velocity) {
      platter.style.transform = `rotate(${angle.toFixed(3)}rad)`;
      setCrackleRate(velocity / CRUISE);
    },
  });
  const update = () => spin.setCruise(cruise());
  const stops = [activeDisc.listen(update), playing.listen(update)];

  return {
    pause() {
      spin.pause();
      setCrackleRate(1);
    },
    resume: spin.resume,
    destroy() {
      stops.forEach((stop) => stop());
      spin.destroy();
      setCrackleRate(1);
    },
  };
};
